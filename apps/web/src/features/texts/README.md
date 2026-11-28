# texts

Owned by the **product** pair.

The fixed reading texts and the code that picks them. Every screen is a `ReadingText` from `@dyssolution/gaze`, with fixed line breaks, ready to hand to the session. [Decision 0006](../../../../../docs/decisions/0006-three-age-bands.md) and [research/findings/D-E-test-text.md](../../../../../research/findings/D-E-test-text.md) say why the texts are what they are.

## Files

**`texts.ts`** holds four text sets, each with one warm-up, three oral texts and one silent text:
- `grade3`: 3º ano;
- `grades4to5`: 4º and 5º ano;
- `teens`: 6º ano to secondary school, the first build's texts, not covered by the research;
- `adults`: 18 and over.

A measured text (`MeasuredText`):
- has one or more screens of 3 to 5 lines and one comprehension question;
- children's texts have about 46 words over 2–3 screens, adults' 230–242 words over 8–10 screens;
- screens break at the end of a sentence, and their ids are the text id plus `.tela-N`.

**`pick.ts`:**
- `pickTexts(setup)` picks the set by age band and school year (`textSetFor`) and applies the letter case;
- CAIXA ALTA is used under 8 years or in 1º–2º ano, which the setup no longer offers;
- `baseTextId` and `textTitle` map a screen id back to its text.

**`short.ts`** (added by the core pair): the short session, `?short=1`, for a person who is only helping to try the app on their computer.
- `sessionTexts(set, short)` is what the reading modules read: the whole set, or the warm-up, the first oral text and the silent text, each cut to its first three screens;
- a text that was cut has no question, because its answer may be in a screen left out;
- it is not a result: one text errs by about a school year in reading speed, and a cut text is shorter than the research asks for. The texts themselves are not changed.

**`validate.ts`:** `validateText` checks one screen:
- line count (3–5);
- stray spaces;
- line length;
- the spread of line widths (shortest/longest ≥ 0.75 by characters).

The analysis counts the jumps back to each next line, so a short line among long ones can make a line change go unseen.

**`validate.test.ts`** runs the validator on every screen of every set in both cases. It also checks:
- word counts by set;
- widths across the screens of a text;
- one valid question per text;
- none of the words the product may not say.

**`syllables.ts`:** a rough PT-BR syllable count, used by the reading feature to spread voiced time over lines.

## Rules

- **Fixed, authored texts.** The texts are the same for every reader of a set, written by a person, and never generated at reading time.
- **Practice only for generated texts.** Generated texts (from the server) may be used for practice only, never for the measured texts, and must pass the same validator.
- **Editing a text:** keep its screens valid and its word count in range, then run `npm test`.
- **Review before real use.** The texts still need a person to review their level and bias before anyone outside the team reads them.
