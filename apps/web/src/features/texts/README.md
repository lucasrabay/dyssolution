# texts

Owned by the **product** pair.

The fixed reading texts and the code that picks them. Every text is a `ReadingText` from `@dyssolution/gaze`, with fixed line breaks, ready to hand to the session.

- `texts.ts`: per age band (6–9, 10–17, 18+) one warm-up, three oral texts and one silent text, written for this project. 3 to 5 lines each, lines of similar width, short frequent words for 6–9.
- `pick.ts`: `pickTexts(setup)` gives the reader's band in the right letter case: CAIXA ALTA under 8 years (or 1º–2º ano when no age was given), ordinary case otherwise. The capitals variant has its own id (`….caixa-alta`).
- `validate.ts`: `validateText` checks line count (3–5), stray spaces, line length and the spread of line widths (shortest/longest ≥ 0.75 by characters). The analysis counts the jumps back to each next line, so a short line among long ones can make a line change go unseen. `validate.test.ts` runs it on every text in both cases.
- `syllables.ts`: a rough PT-BR syllable count, used by the reading feature to spread voiced time over lines.

Generated texts (from the server) may be used for practice only, never for the measured texts, and must pass the same validator.
