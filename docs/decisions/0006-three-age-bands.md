# 0006. Reading texts by school year, long enough to measure, over screens of 3 to 5 lines

Date: 2026-11-28 · Status: proposed, needs one reviewer from each pair

## Context

Two versions of the reading texts existed.

- **The first UX build:**
  - bands 6–9, 10–17 and 18+;
  - each text on one screen of 3 to 5 lines: about 16 words for 6–9 and about 35 for adults;
  - 1º and 2º ano included, in CAIXA ALTA under 8.
- **The research** (research/findings/D-E-test-text.md) asked for:
  - about 46 words per text for children and about 230–265 for adults;
  - 1º and 2º ano left out;
  - comparison within a school year.

The UX build had what the research also supports:
- 3 to 5 lines per screen;
- three oral texts scored by their median;
- one silent text kept apart.

Eye movements change sharply with school year even without any difficulty: the mean fixation is 519 ms in 1st grade and 349 ms in 2nd (Strandberg 2023).

## Decision

Keep the UX build's structure, and change what the research changes.

1. **Screens of 3 to 5 lines** (the layout rule in CLAUDE.md). A measured text can span several screens.
   - The screens follow each other with no transition and break at the end of a sentence.
   - They are scored as one text: times, words and lines add up, WCPM is all words over the summed voiced time, and the gaze sessions are joined.
   - See `mergeScreenResults` in `apps/web/src/features/reading/result.ts`.
2. **Longer texts:**

   | Set | Who | Words per text | Screens | Longest line |
   |---|---|---|---|---|
   | `grade3` | 3º ano | 45–53 | 2–3 | 26 characters |
   | `grades4to5` | 4º and 5º ano | 45–48 | 2–3 | 32 characters |
   | `teens` | 6º ano to secondary school | 33–36 | 1 | 40 characters |
   | `adults` | 18 and over | 230–242 | 8–10 | 44 characters |

   - The `teens` set keeps the first build's texts. The research does not cover that age, so they were not rewritten.
3. **The set follows the school year.**
   - **Setup asks for the school year,** no longer the exact age.
   - **6–9 band:**
     - now shown as 8–9, 3º and 4º ano only;
     - 3º ano (or no year) reads `grade3`;
     - 4º ano reads `grades4to5`.
   - **10–17 band:**
     - 5º ano reads `grades4to5`;
     - 6º ano on, secondary school or no year reads `teens`.
   - **The reference:** the results already compare reading speed with the reference for the school year (`referenceYear` in `results/references.ts`). They now get the year.
4. **1º and 2º ano are not offered.** At that age reading difficulty is mostly not yet being literate: 34–44% of Brazilian children are not literate at the end of 2nd grade. CAIXA ALTA stays in the code for a reader under 8, but setup no longer produces one.
5. **One question after each measured text,** three options, the answer never shown to the reader. It is recorded as `comprehensionCorrect` on the text's result.

Every set has a warm-up text, three oral texts (median) and one silent text.

## Why

- **About 46 words** is the length of the reference eye-tracking study (Benfatto 2016).
- **A single short text errs by about a school year:** 12–18 words per minute with one passage, 5–7 with three. Very short texts also make the start and stop of the stopwatch weigh more.
- **Adults read about 238–260 words per minute** (Brysbaert 2019), so a 35-word text gave about 8 s of reading.
- **3 to 5 lines per screen** is what the only webcam reading replication used (Serrano-Carot 2026: 2 to 4 lines). With webcam-quality data, even the best line-assignment algorithm misses about one fixation in five.
- **Splitting a text into screens** is the only way to have both the length and the 3 to 5 lines.
- **The question** guards against mind-wandering, which lengthens fixations the way difficulty does (Reichle 2010).
- **What we chose not to do:**
  - **8 lines per screen.** The prototype counted line changes correctly with 8 lines on a MacBook but only at 71% on a Windows laptop.
  - **Older adults.** No study supports the product for them, and uncorrected near vision and low schooling would confound it.

## Consequences

- **More reading time.** A child reads three or four short screens per text instead of one. An adult reads 8 to 10 screens per text, about a minute.
- **Gaze is joined across screens, with two gaps:**
  - the median fixation of a joined text is null, because it cannot be rebuilt from the screens' medians;
  - a text with one screen lacking a gaze session gets no gaze record, rather than a partial one.
- **The demo was rebuilt.** The pre-recorded demo uses the first screen of each `grade3` oral text, and `apps/web/public/demo/prerecorded-session.json` was regenerated.
- **Human review before real use.** The texts were written for this project and still need a person to review their level and bias before anyone outside the team reads them.
- **No norms for the screen yet.** There are no Brazilian norms for reading on a screen. The adult band has no reference at all.
- **Revisit:**
  - before any test with children, which needs ethics approval (CEP) and the guardian's consent;
  - if the team decides to serve older adults;
  - when the first own norms exist.

Sources and full numbers: [research/findings/D-E-test-text.md](../../research/findings/D-E-test-text.md).
