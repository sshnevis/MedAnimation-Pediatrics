import * as THREE from 'three';
import { buildCharacter } from './voxel.js';
import { applyPose } from './characters.js';
import { buildWorld } from './world.js';
import { buildTimeline } from './timeline.js';
import { LineAudio } from './audio.js';
import { marksFromRoom } from './blocking.js';
import { createUI } from './ui.js';
import { loadEpisode, loadJSON, localTiming, showEpisodePicker } from './episode-loader.js';

const qs = new URLSearchParams(location.search);
const RENDER_MODE = qs.get('render') === '1';
const FPS = Number(qs.get('fps') || 30);
// Active episode: episodes/<id>/ holds scenario.json, audio/, timing.json, render output.
// Without ?ep= the start overlay becomes an episode picker instead.
const EP = qs.get('ep');
// QA framing override: ?cam=px,py,pz,tx,ty,tz pins the camera for diagnostic
// stills (applied after the timeline's shot sets, before render, every frame).
const DIAG_CAM = qs.get('cam') ? qs.get('cam').split(',').map(Number) : null;

// Output format: vertical 9:16 (Instagram/TikTok Reels). Change to 16/9 for landscape.
const ASPECT = 9 / 16;

function fitCanvas(renderer, camera) {
  const canvas = document.getElementById('scene');
  let cw, h;
  if (RENDER_MODE) {
    // Exact viewport pixels for Reels capture (1080×1920)
    cw = window.innerWidth;
    h = window.innerHeight;
  } else {
    // portrait: fit the 9:16 frame inside the window, sized by height
    h = Math.min(window.innerHeight, Math.round(window.innerWidth * 16 / 9));
    cw = Math.round(h * ASPECT);
  }
  renderer.setSize(cw, h, false);
  canvas.style.width = cw + 'px';
  canvas.style.height = h + 'px';
  camera.aspect = ASPECT;
  camera.updateProjectionMatrix();
}


async function boot() {
  if (!EP) {
    if (RENDER_MODE) throw new Error('render mode requires ?ep=<episode-id>');
    await showEpisodePicker();
    return;
  }
  const episode = await loadEpisode(EP);
  const { baseUrl: EP_URL, scenario, roomDef, charById, propsDef } = episode;
  document.body.dataset.episode = scenario.id;
  document.title = scenario.title + ' — انیمیشن وکسل';
  document.getElementById('ovTitle').textContent = scenario.title;
  document.getElementById('ovSub').textContent = scenario.subtitle + ' — انیمیشن وکسل';

  try {
    await Promise.all([
      document.fonts.load('700 44px Vazirmatn'),
      document.fonts.load('400 44px Vazirmatn'),
    ]);
  } catch (e) { /* fallback font is fine */ }
  await document.fonts.ready;

  // ---- renderer / scene / camera ----
  const canvas = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#dcecf2');
  // Slightly wider FOV so vertical Reels shots forgive small framing errors
  // near=1 (no geometry ever comes close to the camera) → ~10× better depth
  // precision, which kills the z-fighting flicker on close-but-not-coplanar faces
  const camera = new THREE.PerspectiveCamera(52, ASPECT, 1, 300);
  fitCanvas(renderer, camera);
  window.addEventListener('resize', () => fitCanvas(renderer, camera));

  // Bright, airy clinic look (matches scenario/project 1.png): near-white walls,
  // soft shadows — strong neutral hemisphere + warm sun + shadowless fill.
  scene.add(new THREE.HemisphereLight('#ffffff', '#e8eef0', 1.45));
  scene.add(new THREE.AmbientLight('#ffffff', 0.25));
  const sun = new THREE.DirectionalLight('#fff6e8', 1.7);
  sun.position.set(28, 70, 40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -100;
  sun.shadow.camera.right = 100;
  sun.shadow.camera.top = 100;
  sun.shadow.camera.bottom = -100;
  sun.shadow.camera.near = 5;
  sun.shadow.camera.far = 250;
  sun.shadow.bias = -0.0002;
  // normalBias pushes the shadow sample off thin surfaces (book spines, furniture
  // edges) so self-shadow acne doesn't flicker/crawl as the camera moves
  // (Rule 3: 0.5–0.6 — plain bias alone leaves crawling stripe acne on box faces)
  sun.shadow.normalBias = 0.6;
  scene.add(sun);
  // Shadowless front fill: lifts wall-facing surfaces so they read near-white
  const fill = new THREE.DirectionalLight('#f4f8fb', 0.85);
  fill.position.set(-10, 45, 130);
  scene.add(fill);
  // Cool daylight streaming in through the side window (project 2.png: the
  // curtained light-catching window on the wall behind the doctor). Aimed from
  // the window's side of the room into the desk/family area, no castShadow so
  // it lifts the room without fighting the sun's shadows.
  if (roomDef.window && roomDef.window.side === 'left') {
    const winLight = new THREE.DirectionalLight('#ddf2ff', 0.75);
    winLight.position.set(-120, 60, 10);
    winLight.target.position.set(30, 0, 0);
    winLight.castShadow = false;
    scene.add(winLight, winLight.target);
  }

  // ---- blocking marks (single source of truth for positions) ----
  const marks = marksFromRoom(roomDef);

  // ---- world + characters ----
  const world = buildWorld(scene, roomDef, propsDef, marks);
  const rigs = {};
  for (const id of scenario.characters) {
    const def = charById[id];
    if (!def) throw new Error('scenario.characters references unknown library character: ' + id);
    const rig = { char: buildCharacter(def), anim: { talking: false, walking: false, walkStart: 0, sit: false, wave: null, nod: null } };
    rig.setFacing = (x, z) => {
      const p = rig.char.group.position;
      rig.char.group.rotation.y = Math.atan2(x - p.x, z - p.z);
    };
    rigs[id] = rig;
    scene.add(rig.char.group);
  }

  // start positions from staging.initial (mark names from the room blocking)
  for (const init of (scenario.staging && scenario.staging.initial) || []) {
    const rig = rigs[init.char];
    if (!rig) continue;
    const m = marks[init.at];
    if (m) rig.char.group.position.set(m.x, 0, m.z);
    if (init.face && marks[init.face]) rig.setFacing(marks[init.face].x, marks[init.face].z);
    if (init.sit) rig.anim.sit = true;
    // configured-pose carriers (e.g. baby 'sit'/'held' on its parent) — the pose
    // preset drives attachment; insert-room episodes re-derive this per frame.
    if (init.pose) rig.anim.pose = init.pose;
    if (init.parent && rigs[init.parent]) rig.anim.carrier = rigs[init.parent];
  }

  // ---- timing (measured when audio exists, estimates otherwise) ----
  const timing = (await loadJSON(EP_URL + '/timing.json', false)) || localTiming(scenario);

  // ---- audio ----
  const audio = new LineAudio(timing, RENDER_MODE, EP_URL + '/audio/');

  // ---- end card content ----
  document.getElementById('endTitle').textContent = scenario.endCard.title;
  const ul = document.getElementById('endItems');
  for (const item of scenario.endCard.items) {
    const li = document.createElement('li');
    li.textContent = item;
    ul.appendChild(li);
  }
  document.getElementById('endNote').textContent = scenario.endCard.note || '';

  // ---- UI ----
  const ui = createUI(charById, scenario);

  const overlay = document.getElementById('startOverlay');
  const btnPlay = document.getElementById('btnPlay');
  const timeLabel = document.getElementById('timeLabel');
  const audioState = document.getElementById('audioState');

  const cam = { pos: { px: 8, py: 36, pz: 145 }, target: { tx: 6, ty: 12, tz: -18 } };
  const tl = gsap.timeline({ paused: true });
  buildTimeline({ tl, scenario, timing, rigs, world, cam, ui, audio, marks, roomDef });

  function start() {
    overlay.style.display = 'none';
    audio.stopAll();
    tl.pause(0);
    tl.play(0);
    btnPlay.textContent = '⏸';
  }
  document.getElementById('btnStart').addEventListener('click', start);
  btnPlay.addEventListener('click', () => {
    if (tl.isActive()) { tl.pause(); audio.setPlaying(false); btnPlay.textContent = '▶'; }
    else { tl.play(); audio.setPlaying(true); btnPlay.textContent = '⏸'; }
  });
  document.getElementById('btnRestart').addEventListener('click', start);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); btnPlay.click(); }
    if (e.code === 'ArrowLeft') { tl.pause(); audio.stopAll(); tl.time(Math.max(0, tl.time() - 1)); }
    if (e.code === 'ArrowRight') { tl.pause(); audio.stopAll(); tl.time(Math.min(timing.total, tl.time() + 1)); }
  });

  if (!RENDER_MODE) {
    audioState.textContent = '';
    // warn quietly when voices are missing
    setTimeout(() => {
      if (!audio.anyFound) {
        audioState.textContent = 'صدایی یافت نشد — حالت بی‌صدا (فایل‌های audio/*.mp3 را بسازید)';
      }
    }, 1500);
  }

  // ---- render loop ----
  function frameApply() {
    const t = tl.time();
    for (const id in rigs) applyPose(rigs[id], t);
    world.apply(t);
    camera.position.set(
      cam.pos.px + Math.sin(t * 0.8) * 0.15,
      cam.pos.py + Math.sin(t * 1.4) * 0.1,
      cam.pos.pz
    );
    camera.lookAt(cam.target.tx, cam.target.ty, cam.target.tz);
    if (DIAG_CAM && DIAG_CAM.length === 6 && DIAG_CAM.every(Number.isFinite)) {
      camera.position.set(DIAG_CAM[0], DIAG_CAM[1], DIAG_CAM[2]);
      camera.lookAt(DIAG_CAM[3], DIAG_CAM[4], DIAG_CAM[5]);
    } else {
      camera.rotation.z += Math.sin(t * 0.6) * 0.005;
    }
    if (!RENDER_MODE) timeLabel.textContent = t.toFixed(1) + 's / ' + timing.total.toFixed(1) + 's';
  }

  function tickOnce() {
    frameApply();
    renderer.render(scene, camera);
  }

  // Seek that correctly applies GSAP call() side-effects (talking, props, sit…).
  // Going backwards resets to 0 first so callbacks re-run in order.
  function seekTo(t) {
    tl.pause();
    const prev = tl.time();
    if (t + 1e-4 < prev) {
      tl.time(0, true);
      tl.time(t, false);
    } else {
      tl.time(t, false);
    }
  }

  if (RENDER_MODE) {
    overlay.style.display = 'none';
    document.getElementById('hud').style.display = 'none';
    // deterministic seek used by tools/render.js
    window.__duration = timing.total;
    window.__fps = FPS;
    window.__seek = (t) => { seekTo(t); tickOnce(); };
    window.__scene = scene; // debug handle for offline diagnostics (z-fight checker)
    window.__roomDef = roomDef; // shot-camera list for the z-fight visibility test
    window.__camera = camera; // debug handle for offline camera framing tools
    window.__renderOnce = () => renderer.render(scene, camera); // same purpose
    tl.pause(0);
    tickOnce();
    window.__ready = true;
  } else {
    renderer.setAnimationLoop(() => { frameApply(); renderer.render(scene, camera); });
    tl.pause(0);
    tickOnce();
    // dev/debug handles (also used by the agent to inspect the timeline)
    window.__tl = tl;
    window.__scene = scene;
    window.__camera = camera;
    window.__seek = (t) => {
      overlay.style.display = 'none';
      seekTo(t);
    };
  }
}

boot().catch((err) => {
  console.error(err);
  const el = document.getElementById('startOverlay');
  if (el) {
    el.innerHTML =
      '<div class="card"><h1>خطا</h1><p style="direction:ltr;text-align:left;white-space:pre-wrap;font-size:13px;color:#ffb4a2">' +
      (err && err.stack ? err.stack : String(err)) +
      '</p></div>';
  }
});
