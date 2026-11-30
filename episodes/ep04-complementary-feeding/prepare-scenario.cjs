'use strict';

// Source text, not the plan's pronunciation table, is authoritative for every TTS byte.
// Authoritative dialogue source: scenario/project 4-farsi.txt (colloquial Tehrani voice
// script — the user's stated fluency priority). scenario/project 4.txt remains the
// medical/visual reference but its dialogue is NOT used for TTS.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const source = fs.readFileSync(path.join(root, 'scenario/project 4-farsi.txt'), 'utf8');
const dialogue = [...source.matchAll(/^(مادر|دکتر|پدر): (.+)$/gm)];
assert.equal(dialogue.length, 48, 'expected 48 dialogue blocks in project 4-farsi.txt');

// End card: heading + six bullets after the «نوشته‌ی پایانی» marker.
const endMatch = source.match(/نوشته‌ی پایانی[^\n]*\n([^\n]+)\n- ([^\n]+)\n- ([^\n]+)\n- ([^\n]+)\n- ([^\n]+)\n- ([^\n]+)\n- ([^\n]+)/);
assert.ok(endMatch, 'end-card heading + 6 bullets not found');
const endText = endMatch.slice(1); // [heading, b1..b6]
assert.equal(endText[0], 'شروع غذای کمکی را جدّی بگیریم');
assert.equal(endText.length, 7);

const speakerIds = { 'مادر': 'mother', 'دکتر': 'doctor', 'پدر': 'father' };
const clean = text => text.replace(/[\u064B-\u065F\u0670]/g, '');

// Shot per line (plan §3). Doctor stays −X, family +X; no cross-axis cuts.
const cameras = [
  'wide-establishing', 'medium-doctor', 'close-baby', 'medium-family',
  'medium-doctor', 'medium-family', 'medium-doctor', 'medium-doctor-2',
  'medium-family', 'medium-doctor', 'close-tray', 'medium-family', 'close-doctor', 'close-father',
  'medium-doctor', 'medium-family', 'medium-doctor-2', 'medium-family', 'medium-doctor', 'medium-family', 'medium-doctor-2', 'medium-doctor',
  'medium-family', 'medium-doctor', 'medium-doctor', 'medium-doctor', 'medium-doctor', 'medium-family', 'medium-doctor-2', 'close-father',
  'medium-doctor', 'medium-doctor', 'medium-doctor-2', 'medium-doctor', 'medium-doctor-2',
  'medium-family', 'close-doctor', 'close-doctor', 'close-father', 'medium-doctor-2',
  'medium-family', 'medium-doctor', 'medium-family', 'close-doctor', 'medium-family', 'close-doctor', 'medium-family', 'wide-final',
];
assert.equal(cameras.length, 48);

const actions = [
  'Opening: family already seated, baby sits upright on the mother\'s lap (new sit pose, head steady), father beside them. No walk-in.',
  'Warm greeting; open palm.',
  'Head-and-shoulders of the seated baby on the lap; head steady — the head-hold readiness question.',
  'Father proud; small reach gesture toward the spoon.',
  'Doctor counts readiness signs on fingers (sit / interest / mouth / swallow).',
  'Mother asks about grandma\'s early-start claim.',
  'Key correction — gentle but firm; weight and night-waking are NOT readiness criteria.',
  'Early/late-start risks; emphasize «آهن».',
  'Scene 2 opens; father leans in with the first-food question.',
  'feedingTray flag: the tray pops onto the low feeding table and stays visible to the end.',
  'close-tray; five bowls pop sequentially with textSprite labels (گوشت، تخم‌مرغ، حبوبات و غلات، موز، هویج).',
  'Egg question; the egg bowl pulses.',
  'Allergen intro. MEDICAL SAFETY: peanut is dialogue-only (powder/thinned cream) — never rendered whole.',
  'Father asks about quantity.',
  '«۲–۳ قاشق» beat; doctor holds up two then three fingers.',
  'Milk-first question.',
  'Milk stays the base; not-too-hungry / not-too-full window.',
  'Setup for the 3–5 day rule.',
  'infantCard (calendar 📅 «۳ تا ۵ روز فاصله»).',
  'Refusal question.',
  'No pressure; retry a rejected food up to 10–15 times.',
  'Water in a cup from solids onward; no juice or sugary drinks presented positively.',
  'Scene 3 opens; father gestures online-advice confusion.',
  'methodsCard shows (three columns, none highlighted yet).',
  'Card column 1 highlights: قاشقی (سنتی).',
  'Card column 2 highlights: غذای انگشتی (BLW).',
  'Card column 3 highlights: ترکیبی (recommended). Baby does a happy arm-raise wiggle (self-feeding beat, no props).',
  'Mother confirms the combination method.',
  'Combination recommended; card hides at line end.',
  'Choking worry — treat respectfully, never mock.',
  'Empathy, then the safety rules list.',
  'Rule 1: always upright and seated while eating; the lap baby is the live example.',
  'Rule 2: never leave the child alone while eating.',
  'Rule 3: age-appropriate textures + infantCard (choking ⚠️, hazards as crossed-out card graphics only — no real hazard props).',
  'Safe prep: grapes/cherries quartered lengthwise, nuts only as powder or thinned cream.',
  'Scene 4 opens; grandma\'s honey claim.',
  'forbiddenCard shows «تا یک‌سالگی ممنوع»; honey tile stamps red ✕ (botulism).',
  'Salt, sugar, cow-milk tiles stamp in sync; card note keeps «شیر گاو فقط برای پخت‌وپز» nuance.',
  'Chips/puff/sausage tile stamps.',
  'Tea/coffee/sweet-drinks tile stamps; card hides at line end.',
  'Family-food question.',
  'Family table from about 12 months, still no added salt or sugar.',
  'Breastfeeding duration question.',
  'Breastfeeding to two years and beyond.',
  'Father sums the family contract.',
  'Division of responsibility — the episode\'s key behavioral rule; never force-feed.',
  'Happy closing beat.',
  'Wide shot; growthTimeline strip rises mid-line (the 12–24m stage stays grayed with «قسمت بعد»).',
];

const lines = dialogue.map((match, i) => ({
  id: 'L' + String(i + 1).padStart(2, '0'),
  speaker: speakerIds[match[1]],
  display: clean(match[2]),
  tts: match[2],
  camera: cameras[i],
  action: actions[i],
}));

// --- per-line effect configs (content on lines; plan entries carry booleans) ---
lines[9].feedingTray = { tray: true };
lines[10].feedingTray = { bowls: true, fractions: [0.06, 0.24, 0.42, 0.6, 0.78] };
lines[11].feedingTray = { eggPulse: true };
lines[18].infantCard = { icon: '📅', title: '۳ تا ۵ روز فاصله', text: 'بین معرفی دو غذای جدید' };
lines[23].methodsCard = {
  title: 'سه روش شروع غذای جامد',
  columns: [
    { icon: '🥄', title: 'قاشقی (سنتی)', text: 'غذای له‌شده را والدین با قاشق می‌دهند' },
    { icon: '✋', title: 'غذای انگشتی', text: 'خودِ کودک تکه‌های نرم را برمی‌دارد' },
    { icon: '🥄✋', title: 'ترکیبی', text: 'هم قاشق، هم خودخوری', recommended: true },
  ],
};
lines[24].methodsCard = { highlight: 0 };
lines[25].methodsCard = { highlight: 1 };
lines[26].methodsCard = { highlight: 2, babySelfFeed: true };
lines[27].methodsCard = { heldOpen: true }; // L28 keeps the card up
lines[28].methodsCard = { heldOpen: true }; // L29 — card hides at this line's end
lines[33].infantCard = { icon: '⚠️', title: 'خطر خفگی', text: 'آجیل کامل · انگور درسته · هویج خام · آب‌نبات', crossedOut: true };
lines[36].forbiddenCard = {
  title: 'تا یک‌سالگی ممنوع',
  note: 'شیر گاو فقط برای پخت‌وپز اشکالی ندارد',
  items: [
    { icon: '🍯', text: 'عسل — خطر بوتولیسم' },
    { icon: '🧂', text: 'نمک' },
    { icon: '🍬', text: 'شکر' },
    { icon: '🥛', text: 'شیر گاو به‌جای نوشیدنی اصلی' },
    { icon: '☕', text: 'چای، قهوه و نوشیدنی شیرین' },
    { icon: '🍟', text: 'پفک، چیپس و سوسیس‌کالباس' },
  ],
  fractions: [0.1, 0.3, 0.38, 0.48, 0.62, 0.85],
};
lines[37].forbiddenCard = { heldOpen: true }; // L38 keeps the card up
lines[38].forbiddenCard = { heldOpen: true }; // L39 keeps the card up
lines[39].forbiddenCard = { heldOpen: true }; // L40 — card hides at this line's end
lines[47].growthTimeline = {
  title: 'مسیر تغذیه‌ی دو سال اول',
  stages: [
    { icon: '🍼', title: 'تا پایان ماه ششم', text: 'فقط شیر مادر' },
    { icon: '🥄', title: '۶ تا ۱۲ ماهگی', text: 'شیر مادر + غذای کمکی' },
    { icon: '🍽️', title: '۱۲ تا ۲۴ ماهگی', text: 'سفره‌ی خانواده', grayed: true, badge: 'قسمت بعد' },
  ],
  fractions: [0.45, 0.62, 0.79],
};
lines.push({
  id: 'L49', speaker: 'narrator', display: clean(endText.join(' ')),
  tts: endText.join(' '), camera: 'wide-final',
  action: 'Doctor voice reads the exact source end-card heading and six bullets. Narrator is subtitle-only, not a character rig. Full-frame card over wide-final; bullets appear sequentially and remain through the closing hold.',
  endCard: { title: endText[0], items: endText.slice(1), fractions: [0.07, 0.21, 0.37, 0.52, 0.68, 0.83] },
});

// L11's close-tray teaching shot at 42% through its measured duration.
// timing.json: 103.1s + 14.24s * 0.42 = 109.0808s; 30fps -> frame 3272.
const HOOK_FRAME = 3272;
const flagsOnLines = {
  L10: ['feedingTray'], L11: ['feedingTray'], L12: ['feedingTray'], L19: ['infantCard'], L34: ['infantCard'],
  L24: ['methodsCard'], L25: ['methodsCard'], L26: ['methodsCard'], L27: ['methodsCard'],
  L28: ['methodsCard'], L29: ['methodsCard'],
  L37: ['forbiddenCard'], L38: ['forbiddenCard'], L39: ['forbiddenCard'], L40: ['forbiddenCard'],
  L48: ['growthTimeline'], L49: ['endCard'],
};
const scenario = {
  id: 'ep04-complementary-feeding', title: 'شروع غذای کمکی',
  subtitle: 'از شیر مادر تا سفره‌ی خانواده', language: 'fa',
  location: 'pediatric-visit-room-ep04',
  characters: ['doctor', 'mother', 'father', 'baby'], props: ['feeding-props'],
  speakers: {
    doctor: { label: 'دکتر', character: 'doctor', subtitleColor: 'rgba(21, 74, 138, 0.88)' },
    mother: { label: 'مادر', character: 'mother', subtitleColor: 'rgba(70, 74, 80, 0.88)' },
    father: { label: 'پدر', character: 'father', subtitleColor: 'rgba(166, 73, 12, 0.88)' },
    narrator: { label: 'راوی', character: null, voice: 'doctor', subtitleColor: 'rgba(100, 48, 145, 0.88)' },
  },
  hooks: {
    intro: { duration: 0.5, kicker: 'این قسمت', title: 'شروع غذای کمکی', frame: HOOK_FRAME, frameAt: 0.42 },
    outro: { duration: 1.0, title: 'ادامه دارد', frameAt: 0.42 },
  },
  lines,
  staging: {
    _comment: 'Effect content lives on scenario lines; plan entries activate it. No insert rooms this episode; the narrator end-card bullet reveal runs in timeline.js (gated on the absence of staging.inserts so ep03 keeps its own handler).',
    initial: [
      { char: 'doctor', at: 'doctorSit', sit: true, face: 'doctorFace' },
      { char: 'mother', at: 'motherSit', sit: true, face: 'familyFace' },
      { char: 'father', at: 'childSit', sit: true, face: 'familyFace' },
      { char: 'baby', pose: 'sit', parent: 'mother' },
    ],
    plan: lines.slice(1).map(line => {
      const entry = { id: line.id, shot: line.camera };
      for (const flag of flagsOnLines[line.id] || []) entry[flag] = true;
      return entry;
    }),
    ending: { leadIn: 7.5, camPush: { py: 6, pz: 5, dur: 6.6 }, fadeOut: 0.85 },
  },
  endCard: { title: endText[0], items: endText.slice(1) },
};
fs.writeFileSync(path.join(__dirname, 'scenario.json'), JSON.stringify(scenario, null, 2) + '\n');
console.log('scenario.json: 48 source-verbatim dialogue lines + source-verbatim end-card L49 (narrator)');
