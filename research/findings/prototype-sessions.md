# What the prototype's real sessions showed

Date: 2026-11-28 · Confidence: low. Three sessions, two readers, two laptops, nobody with a reading difficulty.

## Answer

A laptop webcam can tell text lines apart, but only by counting the eyes' jumps back to the start of the next line. Gaze height cannot do it at 66 px line spacing. Words cannot be told apart at all. Whether the result holds depends heavily on the laptop's speed and on the reader keeping still.

## What it changes in the product

- Measures are per line and per text, never per word.
- A text must be read once, top to bottom: the counting method assumes it. Texts need fixed line breaks and lines of similar width.
- Every session needs the dot check before the reading, and a session that fails it gives no result.
- Slow laptops need one estimator during the reading, not two.
- The reader should press the key to finish while still looking at the last word.

## Evidence

All sessions: 8 lines, 30 px font, 2.2 line height, both estimators running, analysed with the prototype (dysdetect).

| Session | Laptop | Samples per second | Estimator | Right line, counting | Right line, gaze height | Line changes found in the reading (7 expected) |
|---|---|---|---|---|---|---|
| 1 | MacBook Air, not fullscreen, head moved | 32, overstated by a bug fixed afterwards | WebGazer | 100% | 16 to 23% | 10 |
| 1 | | | MediaPipe | 100% | 16 to 23% | 7 |
| 2 | MacBook Air, fullscreen, head still | 30 | WebGazer | 89% | 17% | 7 |
| 2 | | | MediaPipe | 98% | 54% | 7 |
| 3 | Windows laptop, not fullscreen | 12 to 15 | WebGazer | 100% | 18% | 8 |
| 3 | | | MediaPipe | 71% | 0% | 8 |

"Right line" is the share of dot-check fixations given the correct line.

What the numbers hide:

- **Session 3, MediaPipe's miss.** At one line change the horizontal estimate slid left over 1.2 s instead of jumping in under 0.3 s, and the vertical estimate jumped about 190 px at the same moment. That looks like a head movement. No head position was recorded, so it is an inference.
- **Session 3, WebGazer's pass was thin.** Its signal was so noisy (2.1° from sample to sample, against 0.4° for MediaPipe) that the reading produced 13 fixations for 70 words.
- **Session 3, the eighth line change** is the eyes leaving the last line about 2 s before the key press. Both estimators saw it at the same moment. Lines 1 to 8 were assigned correctly.
- **Vertical drift.** In session 3, MediaPipe's vertical error went from near zero at validation to about 270 px two minutes later. Counting survives this; gaze height does not.
- **The jump threshold.** A jump back counts as a line change at 0.45 of the line width or more, within 300 ms. MediaPipe worked from 0.40 to 0.50 in sessions 1 and 2; 0.55 missed one.
- **Screen size was never measured.** Width and distance were left at the defaults in all three sessions, so figures in degrees are approximate.

## Limits

One reader per laptop, so reader and equipment cannot be separated. No children. No reader who re-reads or skips lines, which is exactly what the counting method cannot handle and what research question A2 asks about.
