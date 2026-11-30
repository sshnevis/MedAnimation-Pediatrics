# Episode 4 Plan — «شروع غذای کمکی» (Starting Complementary Feeding)

> Planning document produced before implementation. The implementation must follow this
> document. Sources of truth (priority order):
> - `scenario/project 4-farsi.txt` — **authoritative dialogue/TTS source** (colloquial Tehrani
>   voice script; the user explicitly requires fluent modern spoken Tehrani Persian).
> - `scenario/project 4.txt` — master scenario: medical notes (§ checks), visual suggestions
>   (پیشنهادهای تصویری), scene-4 stage directions (forbidden card, growth timeline), sources.
> - `scenario/project 4.png` — visual reference: same cast around a **low feeding table** with
>   a tray of puree bowls + blue sippy cup; doctor holds a spoon of puree.
> - Existing engine: `src/js/*`, `library/*`, `episodes/ep03-baby-sleep/scenario.json` (schema reference).

---

## 1. Episode identity

| Field | Value |
|---|---|
| id | `ep04-complementary-feeding` |
| title | شروع غذای کمکی |
| subtitle | از شیر مادر تا سفره‌ی خانواده |
| location | `pediatric-visit-room-ep04` (NEW variant room = ep03 variant + low feeding table + sippy cup; do NOT edit ep01/ep02/ep03 rooms) |
| characters | `doctor`, `mother`, `father`, `baby` — same family as ep03; the baby is now **six months old and sits upright** (on the mother's lap, head steady). The ep01/ep02 `child` does NOT appear |
| props | `feeding-props` (NEW pack: rimmed feeding tray + 5 labeled food bowls — meat puree, egg, farineh, banana, carrot — plus data for a spoon) |
| aspect / resolution | 9:16, 1080×1920, 30 FPS (same as ep01–ep03) |
| target duration | ~200–240 s (49 lines; driven by real TTS durations — never cut/accelerate source text) |
| continuity | Sixth-month visit of the ep03 family; ep05 hook = grayed «۱۲ تا ۲۴ ماهگی» segment of the growth timeline |

## 2. Voice / TTS — Tehrani fluency requirement (user priority)

- Model: **`eleven_v3`** (Persian-capable; playbook lesson — NOT `eleven_multilingual_v2`).
- Voices: **unchanged series cast** — doctor George `JBFqnCBsd6RMkjVDRZzb`, mother Sarah
  `EXAVITQu4vr4xnSDxMaL`, father Adam `pNInz6obpgDQGcFmaJgB`, narrator = doctor voice
  (`config/voices.json` already has all four; no new voices needed).
- `tts` text = **verbatim from `scenario/project 4-farsi.txt`** (byte-for-byte, all diacritics,
  ZWNJ, punctuation). The colloquial register («می‌خوایم», «چِشماش», «شِش‌ماهه») is what produces
  the fluent modern Tehrani delivery — do NOT normalize to formal Persian, do NOT re-diacritize.
- `display` = the same sentences with diacritics stripped (ZWNJ kept).
- Key: `F:\Animation\api.txt` line 2 → `ELEVENLABS_API_KEY`. Output `episodes/ep04-complementary-feeding/audio/L01.mp3 … L49.mp3`.
- `config/voices.json` `model_id` is already `eleven_v3` — run the generator without `--model`.

## 3. Line breakdown (L01…L48 dialogue + L49 end-card narration)

Rules:
- Scene boundaries from the farsi source (صحنه اول…چهارم).
- Each bold speaker block in the source = one line. Consecutive doctor blocks stay separate lines.
- L49 follows ep03's D2 decision: narrator (doctor voice, subtitle-only rig) reads the exact
  «نوشته‌ی پایانی» heading + bullets; it is a real dialogue line so timing/subtitles stay data-driven.

| id | spk | tts (verbatim from `project 4-farsi.txt`) | shot | staging notes |
|---|---|---|---|---|
| L01 | mother | سَلام آقای دُکتر! پِسَرِ ما شِش‌ماهه شده! دیگه وقتی ما غذا می‌خوریم، چِشماش فقط دنبالِ قاشق و چنگاله! می‌خوایم غذای کُمکی رو شروع کنیم. | `wide-establishing` | Opening: family already seated, **baby sits upright on mother's lap** (new `sit` pose), father beside them; no walk-in |
| L02 | doctor | سَلام! چه عالی! ولی قبل از شروع، باید ببینیم کوچولومون آمادگیِ غذا خوردن رو داره یا نه. | `medium-doctor` | Warm greeting; open palm |
| L03 | doctor | می‌تونه با کُمَکِ شما صاف بشینه و سَرش رو خوب نگه داره؟ | `close-baby` | NEW shot: head-and-shoulders of the seated baby on the lap, head steady (head-hold question) |
| L04 | father | بَله دُکتر! حتی وقتی غذا می‌خوریم، دستش رو دراز می‌کنه که قاشق رو بگیره! | `medium-family` | Father proud; reach gesture |
| L05 | doctor | خیلی خوبه! وقتی کودک به غذا علاقه نشون می‌ده، اشیا رو به سمت دهنش می‌بره، با کُمَک می‌تونه صاف بشینه و غذا رو به‌جای بیرون دادن با زبون، قورت می‌ده، یعنی از نظر تکاملی نشونه‌های آمادگی رو داره. | `medium-doctor` | Doctor counts readiness signs on fingers (sit/interest/mouth/swallow) |
| L06 | mother | پس می‌تونستیم از چهارماهگی شروع کنیم؟ آخه مامان‌بزرگ می‌گه بچه درشت شده و شب‌ها گرسنه می‌شه! | `medium-family` | Mother asks about grandma's claim |
| L07 | doctor | نَه عزیزم! درشت بودن یا بیدار شدن شبانه، دلیل شروع غذای کمکی نیست. توصیه‌ی اصلی اینه که تا پایان شِش‌ماهگی، شیر مادر به‌تنهایی تغذیه‌ی کودک باشه و از حدود شِش‌ماهگی، غذای کمکی رو در کنار شیر شروع کنیم. | `medium-doctor` | Key correction — gentle but firm; weight/night-waking are NOT criteria |
| L08 | doctor | شروع زودهنگام یا دیرهنگامِ غذای کمکی می‌تونه مشکل‌ساز باشه؛ چون کودک از این سن به بعد به انرژی و مواد مغذی بیشتری، مخصوصاً آهن، نیاز داره. | `medium-doctor-2` | Early/late-start risk; emphasize «آهن» |
| L09 | father | خب دُکتر! بالاخره اولین غذا چی بدیم؟ فرنی؟ حریره؟ میوه؟ | `medium-family` | Scene 2 opens; father leans in |
| L10 | doctor | انتخاب‌های مختلفی داریم؛ ولی یه نکته خیلی مهمه: از همون اول باید به فکر آهنِ بدن کودک باشیم. | `medium-doctor` | `feedingTray` pops on the low table (flag on, stays visible to the end) |
| L11 | doctor | گوشتِ کاملاً پخته و له‌شده، تخم‌مرغِ کاملاً پخته، حبوباتِ خوب‌پخته و له‌شده، غلات غنی‌شده با آهن، در کنار میوه‌ها و سبزیجاتِ نرم، انتخاب‌های خوبی هستن. | `close-tray` | NEW shot: feeding-table close-up; 5 bowls pop sequentially at fractions `[0.06, 0.24, 0.42, 0.60, 0.78]` with textSprite labels (گوشت / تخم‌مرغ / حبوبات و غلات / موز / هویج) |
| L12 | mother | یعنی تخم‌مرغ هم از همون اول می‌تونم بدم؟ | `medium-family` | Egg question; egg bowl pulses |
| L13 | doctor | بَله! تخم‌مرغِ کاملاً پخته رو می‌تونید از شروع غذای کمکی معرفی کنید. مواد غذایی حساسیت‌زا مثل تخم‌مرغ و بادام‌زمینی هم نباید بی‌دلیل به تأخیر بیفتن. البته بادام‌زمینی باید به شکل پودر یا کره‌ی کاملاً رقیق‌شده و ایمن باشه؛ نه به شکل دونه‌ی کامل. | `close-doctor` | Allergen intro. **Medical safety: peanut must never be drawn whole** — no peanut prop, dialogue only |
| L14 | father | مقدارش چقدر باشه؟ | `close-father` | NEW shot (reuse ep03-style framing): father asks about quantity |
| L15 | doctor | اول با دو تا سه قاشق غذاخوری شروع کنید. کم‌کم، با توجه به اشتهای کودک، مقدار و تعداد وعده‌ها رو بیشتر کنید. در شش تا هشت‌ماهگی معمولاً دو تا سه وعده‌ی غذای کمکی در روز داریم. | `medium-doctor` | «۲–۳ قاشق» beat; doctor holds up 2 then 3 fingers |
| L16 | mother | پس اول شیر بدم، بعد غذا؟ | `medium-family` | Milk-first question |
| L17 | doctor | شیر مادر همچنان باید به‌صورت مکرر و بر اساس تقاضای کودک ادامه پیدا کنه. می‌تونید غذا رو زمانی بدید که نه خیلی گرسنه باشه و نه خیلی سیر؛ مهم اینه که شیر مادر حذف نشه و غذای کمکی هم به‌اندازه‌ی کافی جدی گرفته بشه. | `medium-doctor-2` | Milk stays the base; not-too-hungry/not-too-full window |
| L18 | mother | یعنی هر روز یه غذای جدید بدم؟ | `medium-family` | Setup for the 3–5 day rule |
| L19 | doctor | بهتره غذاهای تک‌ماده‌ای رو یکی‌یکی معرفی کنید و بین غذاهای جدید سه تا پنج روز فاصله بذارید تا اگه واکنشی اتفاق افتاد، راحت‌تر متوجه بشیم مربوط به کدوم غذا بوده. | `medium-doctor` | **`infantCard`** (calendar): icon `📅`, title «۳ تا ۵ روز فاصله», text «بین دو غذای جدید» |
| L20 | mother | اگه یه غذایی رو دوست نداشت چی؟ | `medium-family` | Refusal question |
| L21 | doctor | اصلاً اصرار نکنید! چند روز بعد دوباره امتحانش کنید. گاهی کودک برای پذیرفتن یه غذای جدید به ده تا پانزده بار تجربه نیاز داره. | `medium-doctor-2` | No pressure; retry 10–15 times |
| L22 | doctor | یه نکته‌ی دیگه هم یادتون باشه؛ از زمانی که غذای کمکی شروع می‌شه، می‌تونید آب سالم یا آب جوشیده‌سردشده رو هم در مقدار کم و با فنجون بهش بدید. آبمیوه و نوشیدنی شیرین لازم نداره. | `medium-doctor` | Water-in-cup note; **no juice/sugary drink props presented positively** |
| L23 | father | دُکتر! توی فضای مجازی هر کسی یه چیزی می‌گه! یکی می‌گه فقط با قاشق غذا بده، یکی می‌گه از همون اول خودش باید غذا بخوره! | `medium-family` | Scene 3 opens; confused father gesture |
| L24 | doctor | ببینید، سه روش کلی داریم. | `medium-doctor` | **`methodsCard`** shows (3 columns, none highlighted yet) |
| L25 | doctor | روش اول، روش سنتیه؛ یعنی غذا رو له می‌کنیم و با قاشق به کودک می‌دیم. | `medium-doctor` | Card column 1 highlights «🥄 قاشقی (سنتی)» |
| L26 | doctor | روش دوم، تغذیه‌ی هدایت‌شده توسط کودکه؛ یعنی غذاهای انگشتیِ نرم و ایمن در اختیارش می‌ذاریم تا خودش غذا خوردن رو تجربه کنه. | `medium-doctor` | Card column 2 highlights «✋ غذای انگشتی (BLW)» |
| L27 | doctor | روش سوم هم روش ترکیبیه؛ یعنی هم از قاشق استفاده می‌کنیم و هم به کودک فرصت می‌دیم خودش غذا رو با دست برداره و بخوره. | `medium-doctor` | Card column 3 highlights «🥄✋ ترکیبی» (recommended badge); baby on lap does a happy arm-raise wiggle (self-feeding beat) |
| L28 | mother | پس روش ترکیبی بهتره؟ | `medium-family` | Mother confirms |
| L29 | doctor | برای خیلی از خانواده‌ها روش ترکیبی انتخاب کاربردی‌ایه؛ چون هم می‌تونیم غذای مغذی و غنی از آهن به کودک بدیم، هم فرصت تمرینِ استقلال و مهارت غذا خوردن رو براش فراهم کنیم. | `medium-doctor-2` | Combination recommended; card hides at line end |
| L30 | father | فقط من از خفگی خیلی می‌ترسم! می‌ترسم غذا توی گلوش بپره! | `close-father` | Choking worry — treat respectfully, never mock |
| L31 | doctor | نگرانی‌تون قابل درکه. فقط چند تا قانون مهم رو همیشه رعایت کنید: | `medium-doctor` | Empathy, then the rules list |
| L32 | doctor | اول اینکه کودک باید موقع غذا خوردن صاف و نشسته باشه؛ نه خوابیده، نه در حال راه رفتن و بازی. | `medium-doctor` | Rule 1: always upright+seated (baby on lap sits upright as the live example) |
| L33 | doctor | دوم اینکه هیچ‌وقت موقع غذا خوردن تنهاش نذارید. | `medium-doctor-2` | Rule 2: never leave alone |
| L34 | doctor | سوم اینکه غذا باید متناسب با سن و مهارت جویدنش آماده بشه. آجیل کامل، انگور و گیلاس درسته، هویج خام، تکه‌های سفت سیب، کشمش و آب‌نبات می‌تونن باعث خفگی بشن. | `medium-doctor` | Rule 3 + **`infantCard`** (choking): icon `⚠️`, title «خطر خفگی», text «آجیل کامل · انگور درسته · هویج خام · آب‌نبات». Hazards are card graphics only — never real props |
| L35 | doctor | انگور و گیلاس باید از طول به چهار قسمت تقسیم بشن و آجیل هم فقط به شکل پودر نرم یا کره‌ی کاملاً رقیق‌شده و مخلوط با غذا استفاده بشه. | `medium-doctor-2` | Safe-prep rule (quarters / powder) |
| L36 | mother | دُکتر! مامانم می‌گه یه ذره عسل بریزم توی فرنی که هم خوشمزه بشه، هم قوی‌تر بشه! | `medium-family` | Scene 4 opens; grandma's honey claim |
| L37 | doctor | نه، اصلاً! عسل تا قبل از یک‌سالگی ممنوعه؛ چون ممکنه باعث بیماری خطرناکی به اسم بوتولیسم نوزادی بشه. | `close-doctor` | **`forbiddenCard`** shows «تا یک‌سالگی ممنوع» + honey 🍯 tile stamps red ✕ |
| L38 | doctor | نمک و شکر اضافه هم به غذای کودک نزنید. شیر گاو هم تا قبل از یک‌سالگی نباید نوشیدنی اصلیش باشه؛ البته مقدار کمی از اون می‌تونه داخل غذا و برای پخت‌وپز استفاده بشه. | `close-doctor` | Salt 🧂, sugar 🍬, cow-milk bottle 🥛 tiles stamp in sync with the dialogue |
| L39 | father | پس چیپس و پفک و سوسیس و کالباس هم فعلاً تعطیل؟ | `close-father` | Chips/puff/sausage 🍟 tile stamps |
| L40 | doctor | دقیقاً! چای، قهوه، نوشیدنی‌های شیرین، چیپس و پفک و غذاهای فرآوری‌شده هم جایی توی برنامه‌ی غذایی کودک ندارن. | `medium-doctor-2` | Tea/coffee ☕ tile stamps; card hides at line end |
| L41 | mother | پس از یک‌سالگی می‌تونه غذای خودمون رو بخوره؟ | `medium-family` | Family-food question |
| L42 | doctor | بَله! از حدود یک‌سالگی به‌تدریج به غذای خانواده ملحق می‌شه؛ البته غذای سالم، نرم و متناسب با توانایی جویدنش، بدون نمک و شکر اضافه. | `medium-doctor` | Family table from ~12m, still no salt/sugar |
| L43 | mother | شیر مادر رو تا کی ادامه بدم؟ | `medium-family` | Breastfeeding duration question |
| L44 | doctor | شیردهی رو تا دو سالگی و حتی بیشتر ادامه بدید. غذای کمکی به‌تدریج اهمیت بیشتری پیدا می‌کنه، ولی شیر مادر همچنان ارزش غذایی و ایمنی خودش رو داره. | `close-doctor` | Breastfeeding to 2y+ |
| L45 | father | پس قرارمون این شد: شروع غذا از شِش‌ماهگی، آهن کافی، غذاهای جدید یکی‌یکی و بدون عسل و نمک! | `medium-family` | Father sums the contract |
| L46 | doctor | آفرین! و یادتون نره: شما تصمیم می‌گیرید چه غذایی، چه زمانی و کجا به کودک داده بشه؛ ولی اینکه چقدر بخوره، تا حد زیادی به اشتهای خودش بستگی داره. هیچ‌وقت مجبورش نکنید! | `close-doctor` | Division of responsibility — the episode's key behavioral rule |
| L47 | mother | پس از امروز قراره یه ماجراجویی خوشمزه رو شروع کنیم! | `medium-family` | Happy closing beat |
| L48 | doctor | دقیقاً! مهم‌ترین چیز اینه که غذا خوردن برای کوچولومون تبدیل به یه تجربه‌ی لذت‌بخش و سالم بشه. | `wide-final` | Wide shot; **`growthTimeline`** strip rises at fraction ~0.45 (see §6.5) |
| L49 | narrator | شروع غذای کمکی را جدّی بگیریم: شروع غذای کمکی از حدود شش‌ماهگی. غذاهای نرم و غنی از آهن در کنار شیر مادر. معرفی تدریجی غذاهای جدید و توجه به واکنش کودک. بدون عسل، نمک و شکر اضافه. پیشگیری از خفگی و نظارت همیشگی هنگام غذا خوردن. ادامه‌ی شیردهی تا دو سالگی و بیشتر. | `wide-final` | `endCard` over the wide shot; 6 bullets revealed at fractions `[0.07, 0.21, 0.37, 0.52, 0.68, 0.83]`; strip hidden when L49 starts; purple narrator subtitle |

Verbatim rule: `tts` above is a transcription convenience — `scenario.json` must copy the
source blocks byte-for-byte. A `validate.cjs` (ep04-local, modeled on ep03's) re-checks every
line against `project 4-farsi.txt` and writes `validation.json`.

## 4. Shot system (3-camera grammar, axis unchanged)

Doctor stays on the −X side, family on the +X side; never cut across the axis.

Reused from `pediatric-visit-room-ep03.json` unchanged: `wide-establishing`, `medium-doctor`,
`medium-family`, `medium-family-close`, `family-two-shot`, `close-mother`, `close-doctor`,
`insert-medicine`. Derived defaults from `blocking.js` give `medium-doctor-2` etc.
NEW room-JSON shots (ep04 variant only):

| shot | framing |
|---|---|
| `close-baby` | Head-and-shoulders of the seated baby on the mother's lap, camera on the doctor's side of the axis (faces visible — ep02 lesson) |
| `close-tray` | Feeding-table close-up: tray + 5 bowls fill the lower ⅔, family soft in background |
| `close-father` | Head-and-shoulders of father from the doctor's side (ep03 geometry, adapted to the ep04 chair mark) |

## 5. Room variant: `library/room/pediatric-visit-room-ep04.json`

Copy of `pediatric-visit-room-ep03.json` (father chair at (24,−8), extended rug) plus:

- **`feedingTable`** (NEW furniture type in `world.js`): low light-wood table per
  `project 4.png` — top ≈ 34×10×16 at height ~9, four short legs, placed on the rug between
  the family and the desk at ≈ (4, 5); a **blue sippy cup** (body + lid + spout + side handle)
  sits on the tabletop as permanent decor. Keep ≥0.35 clearance on every same-facing face pair
  (Rule 24); table height/pos must not block `medium-doctor` / `medium-family` sightlines.
- **Blocking**: add `feeding: [4, 5]` mark (tray anchor). All ep03 marks stay identical.
- **Shots**: ep03's catalog + the 3 new shots above.

## 6. New visual/timeline effect flags (episode-agnostic, in `src/js/timeline.js` + `main.js` + `src/index.html` + CSS)

1. **`feedingTray`** (L10): pops the hidden tray group at mark `feeding` onto the feeding table
   (rise + `back.out` pop, desk-prop lesson: modest scale); 5 bowl groups pop at the L11
   fractions (§3) with textSprite labels; tray stays visible to the end (it is the consult's
   subject, as in the PNG). Guarded like `medicineGroup` — episodes without the prop pack skip it.
2. **`methodsCard`** (L24→L29): NEW full-frame card kind `methods` — three columns
   (🥄 قاشقی سنتی / ✋ غذای انگشتی / 🥄✋ ترکیبی) with one-line descriptions; column highlight
   switches on L25/L26/L27 (fractions); col 3 carries a «پیشنهاد دکتر» badge; card hides at L29
   end. Config lives on the L24 scenario line (`methodsCard.columns/highlights`), plan entries
   L24–L29 carry the boolean (ep02 card pattern: config on the line, boolean in the plan).
3. **`infantCard`** reuse (L19 calendar 📅, L34 choking ⚠️): existing card kind, zero engine work.
4. **`forbiddenCard`** (L37→L40): NEW full-frame card kind `forbidden` — title «تا یک‌سالگی
   ممنوع», 6 emoji tiles (🍯 عسل → بوتولیسم / 🧂 نمک / 🍬 شکر / 🥛 شیر گاو به‌جای نوشیدنی /
   ☕ چای و قهوه و نوشیدنی شیرین / 🍟 پفک، چیپس و سوسیس‌کالباس). Tiles stamp in with a red ✕
   overlay, sequenced across the L37→L40 window via fractions (window = first→last plan entry
   with the flag); hides at L40 end. Medical safety: items appear ONLY to be crossed out;
   no honey/salt/sugar is ever shown added to food; the card notes cow milk is allowed in cooking.
5. **`growthTimeline`** (L48): bottom overlay strip on `wide-final` — three stages
   «تا پایان ماه ششم · فقط شیر مادر» → «۶ تا ۱۲ ماهگی · شیر مادر + غذای کمکی» → «۱۲ تا ۲۴ ماهگی ·
   سفره‌ی خانواده» (stage 3 grayed + «قسمت بعد» badge = ep05 hook); stage reveals at fractions,
   strip hides when L49 starts.
6. **`endCard` bullet reveal** in `timeline.js` ending block (only when `staging.inserts` is
   absent, so ep03's room-inserts handler stays authoritative): reveal `#endItems li` at the
   L49 fractions during narration; `#endCard` opacity turns on at L49 start.
7. **Subtitle color fix** (episode-agnostic, `main.js`): `ui.showSubtitle` prefers
   `scenario.speakers[speaker].subtitleColor` before the character-def fallback (this is what
   ep03's room-inserts wrapper did locally; moving it into `main.js` makes narrator colors work
   without an insert room). ep03 values reused: doctor blue / mother slate / father orange /
   narrator purple.

**Medical-safety constraints (hard):**
- Peanut appears only in dialogue as «پودر یا کره‌ی رقیق‌شده» — never render whole nuts.
- Honey/salt/sugar/cow-milk/tea/junk items appear ONLY inside the crossed-out forbidden card.
- Choking hazards appear only as crossed-out card graphics; the real baby is always upright
  while feeding is discussed; no lying-feeding pose.
- No dosage/medication content. Cow milk framed as "cooking OK, not main drink".
- End-card wording verbatim from the source «نوشته‌ی پایانی».

## 7. Characters

- `library/characters/baby.json`: add pose **`sit`** — upright lap-sitting: `carrier: true`,
  lap offset (≈ `[0, 15.5, 6.5]`, iterate in preview), no body tilt, hip/knee bend like the
  adult sit (thighs level, shins down), slight arm-forward, optional happy `wiggleAmplitude`
  when `alert`. Update `src/js/characters.js` episode-agnostically:
  (a) generalize the carrier-attachment condition from `pose === 'held'` to
  `pose === 'held' || preset.carrier` (attachment math unchanged);
  (b) add a `sit` limb branch in `applyConfiguredPose` (upright torso, bent hips/knees);
  (c) `applyLapSupport` adjusts the carrier's arms gently when the attached preset has
  `supportArms: true` (hands rest beside the baby instead of the cradle). ep03 `held`/`lying`
  behavior must remain byte-identical in results.
- No new character defs; `mother.json`/`father.json`/`doctor.json` untouched.

## 8. Pipeline runbook (exact order)

```
# 0. author episodes/ep04-complementary-feeding/ per plan
set ELEVENLABS_API_KEY=<key from F:\Animation\api.txt>
node tools/generate-voice-elevenlabs.js --ep ep04-complementary-feeding
node tools/compute-timing.js             --ep ep04-complementary-feeding
node tools/build-subtitles.js            --ep ep04-complementary-feeding
node tools/node24.cmd episodes/ep04-complementary-feeding/validate.cjs --artifacts
node tools/preview-shots.js              --ep ep04-complementary-feeding   # iterate vs project 4.png
node tools/node24.cmd tools/zfight-diag.js --ep ep04-complementary-feeding # must PASS (also ep01/02/03 after world.js changes)
node tools/render.js                     --ep ep04-complementary-feeding
node tools/make-hook-cards.js            --ep ep04-complementary-feeding
node tools/assemble.js                   --ep ep04-complementary-feeding   # → render/final.mp4
```

- Hook intro: kicker «این قسمت», title «شروع غذای کمکی» — background frame chosen after the
  render (teaching moment, e.g. `close-tray` or methods-card beat); set `hooks.intro.frame`
  from timing before the final assemble. Outro «ادامه دارد» 1.0 s.
- Sound design (mandatory): clinic conversation-murmur bed (ep03's conditioned derivative,
  −27 dBFS mean), whooshes on the 4 scene-boundary cuts + card show/hides, soft foley pops for
  tray/bowl appearances, UI tones on card reveals and end-card bullets; catalog mixing levels,
  TTS always dominant. Build via an ep04-local `build-sound.cjs` modeled on ep03's
  (measured levels, mean+peak per source/output, evidence in `sound-report.json`).

## 9. Decisions taken by default (override any before implementation)

| # | Decision | Default taken | Alternatives |
|---|---|---|---|
| D1 | Dialogue source | `project 4-farsi.txt` verbatim (colloquial Tehrani voice script; the user's stated priority) | `project 4.txt` dialogue (more formal; longer) |
| D2 | End card | Voiced — narrator (doctor voice) reads the 6 source bullets as L49 | Silent card |
| D3 | Voices | Series cast unchanged (George/Sarah/Adam, eleven_v3) | New Persian-specific voices (breaks series consistency; only if the user rejects the delivery) |
| D4 | Feeding table | New `feedingTable` furniture + sippy cup per the PNG (new room variant) | Tray on the doctor's desk only |
| D5 | High chair | Skipped (source farsi script never needs it; keeps engine minimal) | Add high-chair furniture for the methods gag |
| D6 | Bread self-feeding gag | Simplified: baby does a happy arm-raise wiggle during L27 (no bread prop) | Physical bread prop in hand |
| D7 | Choking visual | infantCard mini-card on L34 only | Full-frame forbidden-style card for hazards too |

## 10. Acceptance checklist

- [ ] `scenario.json` contains exactly 49 lines with correct speakers; `tts` byte-identical to `project 4-farsi.txt` (validated by ep04 `validate.cjs` + `validation.json`)
- [ ] Baby `sit` lap pose works; ep03 `held`/`lying` poses unchanged (ep03 preview still passes)
- [ ] Room variant `pediatric-visit-room-ep04.json` matches `project 4.png` elements (feeding table, tray, sippy cup) verified via preview stills
- [ ] Flags `feedingTray`, `methodsCard`, `forbiddenCard`, `growthTimeline`, `endCard` reveal implemented; ep03 unaffected (`!staging.inserts` gate)
- [ ] Medical-safety constraints §6 respected (no whole peanut, crossed-out-only forbidden items, upright feeding)
- [ ] `timing.json` + `subtitles.srt` generated; 4 distinct subtitle colors (doctor/mother/father/narrator) work without an insert room
- [ ] Z-fight gate PASS for ep04 (and ep01/02/03 re-checked after `world.js` changes)
- [ ] Sound design per catalog levels; TTS dominant; measured mean+peak recorded
- [ ] Render 1080×1920 30fps; hook intro/outro; `final.mp4` assembled and fully decodes
- [ ] Docs updated (`docs/EPISODE-PLAYBOOK.md` lessons, README episode list)
