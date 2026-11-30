// Episode discovery and data loading. The renderer and timeline stay episode-agnostic.

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function showEpisodePicker() {
  const overlay = document.getElementById('startOverlay');
  const card = overlay.querySelector('.card');
  let episodes = [];
  let error = '';

  try {
    const response = await fetch('/api/episodes');
    if (!response.ok) throw new Error('HTTP ' + response.status);
    episodes = await response.json();
  } catch (err) {
    error = 'دریافت فهرست قسمت‌ها ممکن نشد — سرور را با Run.bat یا tools/serve.js اجرا کنید.';
  }

  const items = episodes.map((episode) =>
    '<li><a href="index.html?ep=' + encodeURIComponent(episode.id) + '">' +
    '<span class="ep-title">' + escapeHtml(episode.title) + '</span>' +
    (episode.subtitle ? '<span class="ep-sub">' + escapeHtml(episode.subtitle) + '</span>' : '') +
    '</a></li>'
  ).join('');

  card.innerHTML =
    '<h1>انتخاب قسمت</h1>' +
    (items
      ? '<ul class="ep-list">' + items + '</ul>'
      : '<p>' + (error || 'هیچ قسمتی یافت نشد — یک پوشه در episodes/ بسازید.') + '</p>') +
    '<a class="ep-mv-link" href="model-view.html">🧊 3D Model View — مشاهده و دیباگ مدل‌ها</a>';
  overlay.style.display = 'flex';
}

export async function loadJSON(url, required = true) {
  const response = await fetch(url);
  if (!response.ok) {
    if (required) throw new Error('Cannot load ' + url);
    return null;
  }
  return response.json();
}

function estimateDuration(text) {
  const clean = text.replace(/[\u064B-\u0652\u0670]/g, '');
  return Math.min(40, Math.max(2.2, Math.round(((clean.length / 14) + 0.9) * 10) / 10));
}

export function localTiming(scenario) {
  let time = 1.4;
  const gap = 0.45;
  const lines = scenario.lines.map((line) => {
    const duration = estimateDuration(line.tts);
    const row = {
      id: line.id,
      speaker: line.speaker,
      start: +time.toFixed(2),
      end: +(time + duration).toFixed(2),
      duration,
      source: 'estimated',
    };
    time += duration + gap + (line.settleAfter || 0);
    return row;
  });
  return { fps: 30, total: +(time - gap + 7.5).toFixed(2), lines };
}

function mergeProps(packs) {
  const result = {};
  for (const pack of packs) {
    for (const [key, value] of Object.entries(pack)) {
      if (Array.isArray(value) && Array.isArray(result[key])) result[key] = result[key].concat(value);
      else if (
        value && typeof value === 'object' && !Array.isArray(value) &&
        result[key] && typeof result[key] === 'object' && !Array.isArray(result[key])
      ) Object.assign(result[key], value);
      else result[key] = value;
    }
  }
  return result;
}

export async function loadEpisode(id) {
  const baseUrl = '../episodes/' + id;
  const scenario = await loadJSON(baseUrl + '/scenario.json');
  const [roomDef, ...charDefs] = await Promise.all([
    loadJSON('../library/room/' + scenario.location + '.json'),
    ...scenario.characters.map((characterId) => loadJSON('../library/characters/' + characterId + '.json')),
  ]);
  const propPacks = await Promise.all(
    (scenario.props || ['explainer-props']).map((propId) => loadJSON('../library/props/' + propId + '.json'))
  );

  return {
    baseUrl,
    scenario,
    roomDef,
    charById: Object.fromEntries(charDefs.map((definition) => [definition.id, definition])),
    propsDef: mergeProps(propPacks),
  };
}
