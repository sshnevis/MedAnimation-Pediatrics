'use strict';

// Build measured, catalog-derived sound layers for Episode 4. No TTS/API calls.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');

const ROOT = path.resolve(__dirname, '../..');
const EP = path.basename(__dirname);
const OUT = path.join(__dirname, 'audio/sfx');
const REL = file => path.relative(ROOT, file).split(path.sep).join('/');
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const round = value => Number(value.toFixed(6));
const calls = [];

function run(exe, args) {
  calls.push({ executable: exe, args });
  const result = spawnSync(exe, args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 180000 });
  if (result.error || result.status !== 0) throw new Error(exe + ' failed: ' + (result.error || result.stderr));
  return (result.stdout || '') + (result.stderr || '');
}
function measure(file, filters = '') {
  const log = run('ffmpeg', ['-hide_banner', '-nostdin', '-i', REL(file), '-af', [filters, 'volumedetect'].filter(Boolean).join(','), '-f', 'null', '-']);
  const mean = /mean_volume: ([\d.-]+) dB/.exec(log);
  const peak = /max_volume: ([\d.-]+) dB/.exec(log);
  assert(mean && peak, 'Missing loudness data: ' + REL(file));
  return { meanDbfs: Number(mean[1]), peakDbfs: Number(peak[1]) };
}
function probe(file) {
  return JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=sample_rate,channels', '-of', 'json', REL(file)]));
}
function encode(source, dest, filter, duration) {
  const args = ['-y', '-hide_banner', '-loglevel', 'error', '-nostdin', '-i', REL(source), '-af', filter,
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le', '-threads', '1'];
  if (duration) args.push('-t', String(duration));
  run('ffmpeg', args.concat(REL(dest)));
}
function buildAsset(key, source, filename, filter, target, metric, mixGain = 1, duration) {
  const file = path.join(OUT, filename);
  encode(source, file, filter, duration);
  const before = measure(file);
  const field = metric === 'mean' ? 'meanDbfs' : 'peakDbfs';
  const correction = target - 20 * Math.log10(mixGain) - before[field];
  encode(source, file, filter + ',volume=' + correction + 'dB', duration);
  const levels = measure(file);
  const mixed = measure(file, 'volume=' + mixGain);
  assert(Math.abs(mixed[field] - target) <= 0.3, key + ' level target mismatch');
  assert(mixed.peakDbfs <= -6, key + ' peak too high');
  return { file: REL(file), source: REL(source), sourceSha256: hash(source), sha256: hash(file), filter: filter + ',volume=' + correction + 'dB',
    mixGain, target: { metric: metric + ' dBFS', value: target }, beforeNormalization: before, fileLevels: levels,
    actualMixLevels: mixed, probe: probe(file) };
}

const timing = JSON.parse(fs.readFileSync(path.join(__dirname, 'timing.json'), 'utf8'));
const scenario = JSON.parse(fs.readFileSync(path.join(__dirname, 'scenario.json'), 'utf8'));
assert.equal(timing.lines.length, 49);
assert.equal(scenario.lines.length, 49);
assert(timing.lines.every(line => line.source === 'measured'));
fs.mkdirSync(OUT, { recursive: true });

const pack = path.join(ROOT, 'tools/Sound pack SFX');
const whooshPack = path.join(pack, 'GoBird Masterclass SFX Pack/GoBird Masterclass SFX Pack');
const sources = {
  murmur: path.join(pack, 'Background noise sounds/freesound_community-conversation-25675.mp3'),
  whoosh: path.join(whooshPack, 'DSGNWhsh_Short Whip, Short Whoosh 3_Ocular Sounds_Quick Whips_The Complete Whooshes Collection.wav'),
  paper: path.join(whooshPack, 'Paper Foley Paper Rattle.wav'),
  ui: path.join(pack, 'Ui Sound Effects/Ui Click Digital 03.wav'),
};
for (const file of Object.values(sources)) assert(fs.existsSync(file), 'Catalog source missing: ' + REL(file));
const sourceEvidence = Object.fromEntries(Object.entries(sources).map(([key, file]) => [key,
  { file: REL(file), sha256: hash(file), levels: measure(file), probe: probe(file) }]));

// Source-conditioned clinic ambience follows the approved ep02/ep03 provenance and gain.
const assets = {
  clinic: buildAsset('clinic', sources.murmur, 'clinic-murmur.wav',
    'highpass=f=90,volume=32dB,alimiter=limit=0.0625:attack=5:release=100:level=false', -27, 'mean', 1.4),
  whoosh: buildAsset('whoosh', sources.whoosh, 'transition-whoosh.wav',
    'atrim=0:0.34,asetpts=PTS-STARTPTS,highpass=f=180,lowpass=f=6500,afade=t=in:d=0.008,afade=t=out:st=0.25:d=0.09', -16, 'peak', 1, 0.34),
  trayPop: buildAsset('trayPop', sources.paper, 'tray-pop.wav',
    'atrim=start=0.1:end=0.7,asetpts=PTS-STARTPTS,highpass=f=150,lowpass=f=2200,afade=t=in:d=0.025,afade=t=out:st=0.45:d=0.15', -25, 'peak', 1, 0.6),
  ui: buildAsset('ui', sources.ui, 'card-click.wav',
    'atrim=0:0.2,asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st=0.13:d=0.07', -12, 'peak', 1, 0.2),
  stamp: buildAsset('stamp', sources.ui, 'forbidden-stamp.wav',
    'atrim=0:0.16,asetpts=PTS-STARTPTS,lowpass=f=4500,afade=t=in:d=0.004,afade=t=out:st=0.10:d=0.06', -14, 'peak', 1, 0.16),
};

const lines = Object.fromEntries(timing.lines.map(line => [line.id, line]));
const hits = [];
const addHit = (id, fraction, asset, purpose, category = 'UI') => {
  const line = lines[id];
  const at = round(line.start + line.duration * fraction);
  assert(at >= 0 && at < timing.total, 'Cue outside timeline: ' + id);
  hits.push({ at, file: assets[asset].file, gain: 1, line: id, fraction, purpose, category });
};
// Scene transitions: first food (L09), method comparison (L23), restrictions (L36), family meal (L41).
for (const id of ['L09', 'L23', 'L36', 'L41']) addHit(id, 0.02, 'whoosh', 'scene transition', 'whoosh');
// Full-frame safety/teaching cards and end-card/timeline reveals.
for (const [id, asset, purpose] of [
  ['L19', 'ui', 'new-food spacing card'], ['L24', 'ui', 'feeding-methods card'],
  ['L34', 'ui', 'choking-risk card'], ['L37', 'ui', 'forbidden-food card'],
  ['L48', 'ui', 'growth timeline'], ['L49', 'ui', 'narrated end card'],
]) addHit(id, 0.32, asset, purpose);
// Tray appears once; bowls pop in on the measured fractions from the episode contract.
addHit('L10', 0.05, 'trayPop', 'feeding tray appears', 'foley');
for (const fraction of [0.06, 0.24, 0.42, 0.6, 0.78]) addHit('L11', fraction, 'trayPop', 'labeled food bowl appears', 'foley');
// The red prohibitions and end-card bullets are deliberate UI signals, not dramatic impacts.
for (const fraction of [0.1, 0.3, 0.38, 0.48, 0.62, 0.85]) addHit('L37', fraction, 'stamp', 'forbidden item crossed out', 'UI');
for (const fraction of [0.07, 0.21, 0.37, 0.52, 0.68, 0.83]) addHit('L49', fraction, 'ui', 'end-card bullet', 'UI');
hits.sort((a, b) => a.at - b.at);

const beds = [{ file: assets.clinic.file, gain: 1.4, loop: true, start: 0, end: timing.total, fadeIn: 1, fadeOut: 1, room: 'clinic' }];
const spec = {
  _comment: 'Catalog-derived ep04 sound design. All cue times use measured main-timeline seconds and exclude the 0.5s intro hook. TTS stays at unity. See sound-report.json for source hashes and measured levels.',
  beds, hits,
};
fs.writeFileSync(path.join(__dirname, 'sound.json'), JSON.stringify(spec, null, 2) + '\n');

const report = {
  episode: scenario.id, status: 'built; audio-only QA report follows', mainTimelineDurationSeconds: timing.total,
  toolchain: { node: process.version, ffmpeg: run('ffmpeg', ['-version']).split(/\r?\n/)[0] },
  inputs: { scenarioSha256: hash(path.join(__dirname, 'scenario.json')), timingSha256: hash(path.join(__dirname, 'timing.json')) },
  counts: { catalogSources: Object.keys(sources).length, derivedAssets: Object.keys(assets).length, beds: beds.length, hits: hits.length,
    sceneWhooshes: hits.filter(h => h.category === 'whoosh').length, foley: hits.filter(h => h.category === 'foley').length,
    cardAndBulletUI: hits.filter(h => h.category === 'UI').length },
  levelPolicy: { clinic: 'conditioned catalog conversation murmur, -27 dBFS mean at assembler gain 1.4',
    whoosh: '-16 dBFS peak', trayFoley: '-25 dBFS peak', UI: '-12 dBFS peak, crossed-out stamp -14 dBFS peak',
    speechPriority: 'TTS remains at unity; ambience is quiet and accents are brief. Perceptual dominance still requires listening.' },
  sources: sourceEvidence, assets, cues: hits,
  safety: { noMusic: true, noImpacts: true, noForbiddenFoodProps: true, noTTSNetworkCalls: true },
  QA: { sourceAndDerivedLevelsMeasured: true, fullMixDecode: 'PENDING: built by validation/assembly workflow', perceptualReview: 'PENDING: coordinator listening' },
  reproduce: ['tools\\node24.cmd episodes\\' + EP + '\\build-sound.cjs', 'tools\\node24.cmd tools\\assemble.js --ep ' + EP],
  commands: calls,
};
fs.writeFileSync(path.join(__dirname, 'sound-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ status: report.status, counts: report.counts, outputs: Object.values(assets).map(a => a.file) }, null, 2));
