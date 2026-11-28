# 0004. Version 1 of the session contract, and audio

Date: 2026-11-28 · Status: proposed; accepted when one person from each pair has approved the pull request

## Context

Version 0 of `packages/gaze/src/contract.ts` was a draft of what the prototype computes: one text in, one set of gaze numbers out. Issue #5 asked three questions before the product side builds on it: which measures a record carries, what makes a session "not measurable", and whether a session is one text or several. The research answers (`research/answers-2026-11-28.md`) and the scope the team took from them (a webcam and a microphone, a working prototype) settle most of it. The microphone was waiting for a decision on audio; this is it.

## Decision

**A session is several readings.** The app hands the session a `SessionRequest`: a list of readings, each a text and a mode, `silent` or `aloud`, plus the screen width measured during onboarding. It gets back a `SessionRecord` with one `ReadingRecord` per reading.

```tsx
<ReadingSession request={request} onDone={(record) => …} />
```

**Every reading carries three things, each of which can exist without the others:**

| Part | What it is | When it is missing |
|---|---|---|
| `readingMs`, `wordsPerMinute` | The clock, from the text appearing to the key press | Never |
| `gaze` | Fixation count and mean duration, time per line, first fixation of each line, regressions within a line | `not-measurable`, with the reasons |
| `voice` | Time speaking and words per minute, for a reading aloud | `null` for a silent reading; `not-measurable`, with the reasons, without a microphone or without speech |

**"Not measurable" is decided per measurement, by limits fixed in advance.** Gaze of a reading gives no numbers when the dot check failed, when there are fewer than 20 samples per second, when there are fewer than 3 fixations per line, or when the line changes found are not the number the text has. The limits are `QUALITY_LIMITS` and `DEFAULT_VERDICT` in `config.ts`, and `gazeResult` in `analysis/record.ts` applies them. A measurement that fails gives its reasons and no numbers.

**The record makes no statement about the reader.** No score, no tier, no "risk". The three outputs proposed in the research answers (low risk, elevated, inconclusive) are not adopted. What a session can say is its measures, or that it could not be measured.

**Audio follows the rules of video.** Sound from the microphone is analysed in the browser, never sent anywhere and never stored. The record holds two numbers from it. `docs/privacy.md` is changed in the same pull request to say so.

## Why

- **Several readings.** One text has a measurement error about the size of a school year's difference in reading speed; three bring it down to less than half (answers, D2). The record keeps each reading; taking the median is left to whoever compares them.
- **Two modes, never pooled.** Reading aloud has shorter eye movements and fewer regressions than silent reading (answers, D4), and the one Brazilian study of children with dyslexia found its differences reading aloud, not silently (C2).
- **The clock is always there.** Total reading time alone classified almost as well as a full gaze model in the published data (A1, G2). Whether gaze adds anything to a stopwatch is the question the project is asking, so every record has to carry the stopwatch beside the gaze, including when gaze failed.
- **These gaze measures.** Total and per-line time, fixation count, mean duration and the first fixation of a line are what survive 30 samples per second and line-level position (A1, A3). Saccade size does not, and is left out. Regressions are kept as a description of one reading, because `docs/claims.md` lets the product say how often the eyes went back; they are not a basis for comparing readers (A3).
- **Limits fixed in advance, and a result that cannot be half-used.** In remote webcam studies the share of people excluded ran from 10% to 73% depending on how strict the threshold was (B4), so the threshold has to exist before the data does. An `Outcome` is either measures or reasons, so a results page cannot show a number from a reading that failed.
- **`validSamplePct` is reported and is not a limit.** A webcam estimator keeps estimating when it should not, so a high share proves nothing (B4).
- **Time per line can be `null` for one line.** Today the sweep counter attributes all lines or none. A line tracker that leaves a fixation unassigned when it cannot tell is the planned replacement (research question F3), and the record is ready for it.
- **Voice is two numbers.** The evidence says to measure time and not per-word accuracy (D4). Whoever builds the microphone side adds fields when there is something behind them.

Not chosen: a summary across readings inside the record (it is derived; a function can give it), and a single `status` for the whole session (voice and the clock survive a session whose gaze failed).

## Consequences

- **The product side can build now.** `sampleSessionRecord(request)` in `@dyssolution/gaze/testing` returns a record for any request, from a simulated reader and the real analysis, including sessions that could not be measured.
- **Speech has to be analysed in the browser.** Sending audio to a server for recognition or alignment would need a new decision and a change to `docs/privacy.md`.
- **Both limits are provisional.** They rest on three prototype sessions, one of them on the slow laptop. Revisit them with the recordings of the next sessions; changing a limit changes who gets a result, so it is a contract change.
- **A known false refusal.** In prototype session 3 the eyes left the last line two seconds before the key press and that counted as an eighth line change. Under these limits that reading would be refused although its lines were right. The session screen or the line tracker has to deal with it.
- **Not in version 1:** the device and processing speed (issue #4), whether the reader wears glasses, the reader's age or school year, and anything about the reader's history. The last three wait for the data-protection question (H1).
- **Issue #9 changes meaning.** A text is fixed and checked before anyone reads it, whether a person or a model wrote it. Generating a text while the reader waits is for practice, not for a measured reading.
