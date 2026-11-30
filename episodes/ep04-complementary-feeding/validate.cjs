'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const json = file => JSON.parse(read(file));
const hash = text => crypto.createHash('sha256').update(text).digest('hex');
const source = read('scenario/project 4-farsi.txt');
const scenario = JSON.parse(fs.readFileSync(path.join(__dirname, 'scenario.json'), 'utf8'));
const cfg = json('config/voices.json').elevenlabs;
const dialogue = [...source.matchAll(/^(مادر|دکتر|پدر): (.+)$/gm)];
const ending = source.match(/نوشته‌ی پایانی[^\n]*\n([^\n]+)\n- ([^\n]+)\n- ([^\n]+)\n- ([^\n]+)\n- ([^\n]+)\n- ([^\n]+)\n- ([^\n]+)/).slice(1);
const speakers = { 'مادر': 'mother', 'دکتر': 'doctor', 'پدر': 'father' };
const clean = text => text.replace(/[\u064B-\u065F\u0670]/g, '');
const plan = read('scenario/ep04-plan.md');
assert.equal(dialogue.length, 48);
assert.equal(scenario.lines.length, 49);
assert.equal(cfg.model_id, 'eleven_v3');
assert.notEqual(cfg.voices.father.voice_id, cfg.voices.doctor.voice_id);
assert.equal(cfg.voices.narrator.voice_id, cfg.voices.doctor.voice_id);
assert.deepEqual(cfg.voices.narrator.settings, cfg.voices.doctor.settings);
assert.equal(scenario.characters.includes('narrator'), false);
assert.equal(scenario.characters.includes('child'), false);
assert.equal(new Set(Object.values(scenario.speakers).map(s => s.subtitleColor)).size, 4);
assert.equal(scenario.location, 'pediatric-visit-room-ep04');
assert.equal(scenario.staging.inserts, undefined);
assert.equal(scenario.hooks.intro.duration, 0.5);
assert.equal(scenario.hooks.outro.duration, 1);
const expectedShots = [
  'wide-establishing', 'medium-doctor', 'close-baby', 'medium-family',
  'medium-doctor', 'medium-family', 'medium-doctor', 'medium-doctor-2',
  'medium-family', 'medium-doctor', 'close-tray', 'medium-family', 'close-doctor', 'close-father',
  'medium-doctor', 'medium-family', 'medium-doctor-2', 'medium-family', 'medium-doctor', 'medium-family', 'medium-doctor-2', 'medium-doctor',
  'medium-family', 'medium-doctor', 'medium-doctor', 'medium-doctor', 'medium-doctor', 'medium-family', 'medium-doctor-2', 'close-father',
  'medium-doctor', 'medium-doctor', 'medium-doctor-2', 'medium-doctor', 'medium-doctor-2',
  'medium-family', 'close-doctor', 'close-doctor', 'close-father', 'medium-doctor-2',
  'medium-family', 'medium-doctor', 'medium-family', 'close-doctor', 'medium-family', 'close-doctor', 'medium-family', 'wide-final',
];
assert.deepEqual(scenario.lines.slice(0, 48).map(l => l.camera), expectedShots);
assert.equal(scenario.lines[48].camera, 'wide-final');
const requiredFlags = {
  L10: ['feedingTray'], L11: ['feedingTray'], L12: ['feedingTray'],
  L19: ['infantCard'], L34: ['infantCard'],
  L24: ['methodsCard'], L25: ['methodsCard'], L26: ['methodsCard'],
  L27: ['methodsCard'], L28: ['methodsCard'], L29: ['methodsCard'],
  L37: ['forbiddenCard'], L38: ['forbiddenCard'], L39: ['forbiddenCard'], L40: ['forbiddenCard'],
  L48: ['growthTimeline'], L49: ['endCard'],
};
assert.equal(scenario.staging.plan.length, 48);
for (const line of scenario.lines.slice(1)) {
  const entry = scenario.staging.plan.find(p => p.id === line.id);
  assert.equal(entry.shot, line.camera);
  for (const flag of requiredFlags[line.id] || []) {
    assert.equal(entry[flag], true);
    assert.equal(typeof line[flag], 'object');
  }
}
// medical-safety / staging contracts
const methods = scenario.lines[23].methodsCard;
assert.equal(methods.columns.length, 3);
assert.equal(methods.columns[2].recommended, true);
for (const i of [24, 25, 26]) assert.equal(typeof scenario.lines[i].methodsCard.highlight, 'number');
const forbidden = scenario.lines[36].forbiddenCard;
assert.equal(forbidden.items.length, 6);
assert.equal(forbidden.fractions.length, 6);
for (const fr of forbidden.fractions) assert.ok(fr > 0 && fr < 1);
const timeline = scenario.lines[47].growthTimeline;
assert.equal(timeline.stages.length, 3);
assert.equal(timeline.stages[2].grayed, true);
assert.equal(timeline.stages[2].badge, 'قسمت بعد');
assert.equal(scenario.lines[9].feedingTray.tray, true);
assert.equal(scenario.lines[10].feedingTray.bowls, true);
assert.equal(scenario.lines[10].feedingTray.fractions.length, 5);
assert.equal(scenario.lines[11].feedingTray.eggPulse, true);
assert.equal(scenario.lines[33].infantCard.crossedOut, true);
assert.equal(scenario.hooks.intro.frame, 3272);
const babyInitial = scenario.staging.initial.find(i => i.char === 'baby');
assert.equal(babyInitial.pose, 'sit');
assert.equal(babyInitial.parent, 'mother');
assert.deepEqual(scenario.endCard, { title: ending[0], items: ending.slice(1) });
assert.equal(scenario.lines[48].endCard.title, ending[0]);
assert.deepEqual(scenario.lines[48].endCard.items, ending.slice(1));
const comparisons = scenario.lines.map((line, i) => {
  const expected = i < 48 ? dialogue[i][2] : ending.join(' ');
  assert.equal(line.id, 'L' + String(i + 1).padStart(2, '0'));
  assert.equal(line.speaker, i < 48 ? speakers[dialogue[i][1]] : 'narrator');
  assert.ok(Buffer.from(line.tts, 'utf8').equals(Buffer.from(expected, 'utf8')), line.id + ' must be source-verbatim UTF-8');
  assert.equal(line.display, clean(expected));
  const planRow = plan.split(/\r?\n/).find(row => row.startsWith('| ' + line.id + ' |'));
  const planTts = planRow ? planRow.split('|')[3].trim() : null; // plan §3 column 4 = tts transcription
  return {
    id: line.id, speaker: line.speaker,
    comparison: i < 48 ? 'Exact dialogue payload after source speaker label; no normalization' : 'Exact heading + six bullet payloads joined with single spaces; structural bullet markers excluded',
    sourceText: expected, scenarioTts: line.tts, equal: true,
    utf8Bytes: Buffer.byteLength(expected), sourceSha256: hash(expected), ttsSha256: hash(line.tts),
    planTableDiffers: planTts === null ? null : planTts !== expected,
  };
});
const report = {
  source: 'scenario/project 4-farsi.txt', sourceSha256: hash(source),
  scenarioSha256: hash(fs.readFileSync(path.join(__dirname, 'scenario.json'))),
  comparisonMethod: 'UTF-8 byte equality; punctuation, diacritics, Arabic/Persian letters and ZWNJ are preserved',
  passed: true, comparedLines: comparisons.length,
  planDialogueDifferences: comparisons.filter(c => c.planTableDiffers).map(c => c.id),
  comparisons,
};
if (process.argv.includes('--artifacts')) {
  const timing = JSON.parse(fs.readFileSync(path.join(__dirname, 'timing.json'), 'utf8'));
  const srt = fs.readFileSync(path.join(__dirname, 'subtitles.srt'), 'utf8');
  const cues = srt.trim().split(/\r?\n\r?\n/).map(block => {
    const [index, range, ...text] = block.split(/\r?\n/);
    const parse = value => {
      const [h, m, s, ms] = value.split(/[:,]/).map(Number);
      return h * 3600 + m * 60 + s + ms / 1000;
    };
    const [start, end] = range.split(' --> ').map(parse);
    return { index: Number(index), start, end, text: text.join(' ') };
  });
  assert.equal(timing.lines.length, 49);
  let previousEnd = 0;
  cues.forEach((cue, i) => {
    assert.equal(cue.index, i + 1);
    assert.ok(cue.start >= previousEnd - 0.011);
    assert.ok(cue.end > cue.start);
    assert.ok(cue.text.length <= 48);
    previousEnd = cue.end;
  });
  const durations = [];
  for (const [i, line] of scenario.lines.entries()) {
    const measured = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(__dirname, 'audio', line.id + '.mp3')], { encoding: 'utf8' }).trim());
    execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(__dirname, 'audio', line.id + '.mp3'), '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000 });
    const t = timing.lines[i];
    assert.equal(t.id, line.id);
    assert.equal(t.speaker, line.speaker);
    assert.equal(t.source, 'measured');
    assert.ok(Number.isFinite(measured) && measured > 0.2);
    assert.ok(Math.abs(t.duration - measured) <= 0.006);
    assert.ok(Math.abs(t.end - t.start - measured) <= 0.011);
    const lineCues = cues.filter(cue => cue.start >= t.start - 0.001 && cue.start < t.end);
    assert.equal(lineCues.map(c => c.text).join(' '), line.display);
    assert.ok(Math.abs(lineCues.at(-1).end - t.end) <= 0.011);
    durations.push({ id: line.id, duration: measured, source: t.source, cues: lineCues.length });
  }
  assert.equal(timing.fps, 30);
  assert.ok(Math.abs(timing.total - timing.lines.at(-1).end - timing.endCard) <= 0.011);
  report.artifacts = { passed: true, audioFiles: 49, timingSources: '49/49 measured with ffprobe', subtitleCues: cues.length, decodeChecks: '49/49 decoded by ffmpeg without errors', totalSeconds: timing.total, durations };
}
fs.writeFileSync(path.join(__dirname, 'validation.json'), JSON.stringify(report, null, 2) + '\n');
console.log('PASS: 49/49 source-verbatim UTF-8 comparisons; speaker/shot/staging/voice contracts valid.');
console.log('Plan table differs from authoritative source on: ' + (report.planDialogueDifferences.join(', ') || '(none)'));
if (report.artifacts) console.log('PASS: 49 ffprobe-measured MP3s; ' + report.artifacts.subtitleCues + ' subtitle cues; total ' + report.artifacts.totalSeconds + 's.');
console.log('Evidence: episodes/ep04-complementary-feeding/validation.json');
