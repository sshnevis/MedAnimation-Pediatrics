# Implementation Prompt — Episode 4 (paste this into the new task)

Implement Episode 4 of our medical voxel animation series: **«شروع غذای کمکی»** (Starting
Complementary Feeding).

**Read these first, in order, before writing any code:**
1. `scenario/ep04-plan.md` — the approved plan you MUST follow (line breakdown L01–L49 with
   verbatim `tts`, shot mapping, room variant spec, new effect flags, baby `sit` pose,
   medical-safety constraints, runbook, acceptance checklist, §9 default decisions).
2. `scenario/project 4-farsi.txt` — **authoritative dialogue source** (byte-verbatim `tts`;
   colloquial Tehrani register is a hard user requirement).
3. `scenario/project 4.txt` — medical notes + visual suggestions (feeding table, cards,
   growth timeline «قسمت بعد» hook).
4. `scenario/project 4.png` — visual reference (family + low feeding table + tray + sippy cup).
5. `episodes/ep03-baby-sleep/scenario.json` — the scenario.json schema to follow.
6. `README.md`, `QUALITY_RULES.md`, `BUGFIX_RULES.md`, `docs/EPISODE-PLAYBOOK.md`.

**Work items:**
1. **Scenario**: `episodes/ep04-complementary-feeding/scenario.json` per plan §3 — 49 lines
   (L01–L48 dialogue + L49 narrator end-card), verbatim `tts`, clean `display`, hooks,
   `speakers` metadata (ep03 palette), staging plan with the §6 flags, endCard = the source's
   «نوشته‌ی پایانی» (6 bullets verbatim).
2. **Characters**: add `poses.sit` to `library/characters/baby.json`; extend
   `src/js/characters.js` (carrier-attachment generalization + `sit` limb branch +
   `applyLapSupport`). ep03 poses must remain behaviorally identical.
3. **Room**: `library/room/pediatric-visit-room-ep04.json` (= ep03 variant + `feedingTable`
   furniture with sippy cup + `feeding` mark + 3 new shots: `close-baby`, `close-tray`,
   `close-father`). Add the `feedingTable` case in `src/js/world.js` (Rule 24 clearances).
4. **Props**: `library/props/feeding-props.json` (tray + 5 labeled bowls) + guarded builder in
   `world.js` (`world.props.feedingGroup`, bowl groups with textSprite labels).
5. **Engine (minimal, episode-agnostic)**: timeline flags `feedingTray`, `methodsCard`,
   `forbiddenCard`, `growthTimeline`, `endCard` reveal (gated on `!staging.inserts`), and the
   `main.js` subtitle-color fix (`scenario.speakers` before character fallback). New card DOM
   (`#methodsCard`, `#forbiddenCard`, `#growthTimeline`) in `src/index.html` + CSS.
   No changes to `audio.js` or render tooling.
6. **Medical safety**: plan §6 constraints are hard rules.
7. **Run the pipeline** (exact order in plan §8): TTS (eleven_v3, series voices) → timing →
   subtitles → ep04 `validate.cjs --artifacts` → preview loop vs `project 4.png` → z-fight gate
   (ep04 + ep01/02/03) → render → hook cards → assemble.
8. **Sound design**: ep04-local `build-sound.cjs` modeled on ep03's; clinic murmur bed,
   whooshes on scene/card cuts, foley pops, UI tones; measured mean+peak levels in
   `sound-report.json`; TTS dominant.
9. **Quality loop (mandatory)**: iterate `preview-shots` stills against `project 4.png`
   (feeding table/tray/sippy cup, baby lap pose, card readability) before rendering. Close-ups
   need ~35–40 units camera distance (playbook lesson). Apply BUGFIX_RULES/QUALITY_RULES.
10. **Docs**: playbook lessons + README episode list.

**Deliverable**: `episodes/ep04-complementary-feeding/render/final.mp4` (1080×1920, 9:16, 30
FPS, hook intro/outro, 4 subtitle colors) plus `scenario.json`, `audio/L01…L49.mp3`,
`timing.json`, `subtitles.srt`, validation/sound evidence. Report the plan §10 checklist as
done/not-done with evidence.
