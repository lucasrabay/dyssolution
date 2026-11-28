# session

Owned by the **core** pair. The measuring part of the app, on `@dyssolution/gaze/browser`: camera check, calibration, the dot check that picks the estimator, and the readings. Other features import only from `index.ts`.

What comes out is the session contract (`packages/gaze/src/contract.ts`, [decision 0004](../../../../../docs/decisions/0004-session-contract-v1.md)): a `ReadingRecord` per reading and a `SessionRecord` for the session. A record carries the clock always, and for gaze and for voice either the measures or the reasons there are none. Check `gaze.status` before reading a number.

| Component | What it does |
|---|---|
| `EnvironmentCheck` | Opens the camera and MediaPipe: live preview with a face oval (in memory), light, framing and distance from the face box the estimator reports, the estimator's rate, mic level. Warns below 20 samples per second, the limit a reading is held to. Denied or missing camera → `onFallback('voz')`; no mic → `onFallback('toque')`. |
| `CalibrationFlow` | 13 dots that pop when enough frames are in, each estimator's own per-person fit, 5 validation dots in degrees, then the dot check: a dot stepping over the words of a text laid out exactly as the readings will be (`probe`, or the narrowest lines any reader gets). Fails above 4° or below 80% right line; one automatic retry, then "Continuar só com voz". |
| `TextReading` | One text read once. A dot on the first word, then the text; Enter ends it (a quiet button on a touch screen: `ReadingDone`). Returns a `ReadingRecord`. For a screen that puts its own chrome around each reading. |
| `ReadingSession` | The contract's component: `<ReadingSession request onDone />`. Calibrates if needed, runs each reading of the request through `TextReading`, returns the `SessionRecord`. |

```tsx
<ReadingSession request={request} onDone={(record) => …} />
```

`request` is a `SessionRequest` (the texts to read, each silently or aloud, and the screen width from onboarding) and `record` is a `SessionRecord`, both from `@dyssolution/gaze`. The rest of the app needs to know nothing else about gaze. A flow that mounts `TextReading` itself gets the same record from `sessionRecord()`.

## Files

| File | What it is |
|---|---|
| `engine.ts` | The page's camera and estimators, and what the session carries between steps: the calibration, how the dot check ended, the screen width, the readings so far. `sessionRecord()` assembles the contract record. `releaseGaze()` turns everything off and forgets it; the page also calls it on `pagehide`. |
| `record.ts` | Pure: from a reading's samples, layout and clock to a `ReadingRecord`, and from the parts to a `SessionRecord`. This is where the gaze package's limits (`gazeResult`) are applied. Tested in `record.test.ts`. |
| `layout.ts` | The fixed reading layout measured from the page, after its font has loaded. `measureTextInPlace` lays a text out invisibly, for the dot check. |
| `providers.ts` | Registers the estimators a session can run. The WebGazer import in it is the one line to delete if WebGazer is dropped. |
| `EstimatorCheck.tsx`, `SessionCheck.tsx` | Development pages, not product screens. http://localhost:5273/?check=1 starts every estimator and shows what each produces. `?check=1&session=1` runs a whole session and prints its record. Add `&sim=1` to either to run without a camera; that is what `npm run e2e` does. |

## How a reading goes

1. The text is laid out invisibly and measured once its font has loaded.
2. A dot marks the first word for 1.2 s. Counting line changes assumes the eyes start on line 1. A screen that continues a text (`startMarker={false}`) has no dot and follows the screen before it at once; its reading allows a full second for the eyes to arrive from the end of that screen.
3. The text appears. The clock and the recording start here; camera frames from before it are dropped.
4. The reader presses Enter while still on the last word. Enter does nothing in the first 0.8 s, so a second press of the Enter that ended the screen before cannot end this one unread. If the eyes leave the text first, that one movement is not counted as a line change (`endGraceMs` in the gaze package).
5. The recording is analysed against the measured layout and the limits decide: measures, or reasons.

A reading is never cut short. If the face is lost or the camera slows down, the clock and the voice go on and the gaze of that reading says why it gave no result.

## Which estimator

As in `docs/decisions/0002`: the environment check runs MediaPipe only. The calibration starts every other registered estimator (WebGazer) as well, calibrates and validates them side by side on the same frames, runs the dot check on those that pass, and keeps the one with the higher share of right lines (then the lower error). The others are stopped, so the readings run one estimator. `?estimator=mediapipe` or `?estimator=webgazer` runs only that one, useful on a slow laptop where two estimators halve the frame rate.

## When there is no gaze

- **No calibrated estimator** (no camera, calibration skipped or failed): the reading still happens and is timed, and its gaze is `not-measurable` with `check-failed`. Nothing is simulated in its place.
- **`?sim=1`**: no camera. A blank picture made in the page stands in for it, and the package's `SyntheticProvider` for the estimators: it follows the calibration dots, and during a reading a planned reader over the real text. The whole calibration and analysis run on that. A record cannot say it was simulated, so `onDone` says it beside the record (`provenance: 'simulado'`). Never store or send a record from this mode.

**Degrees.** Browsers do not expose the screen's physical size. Degrees use the width measured in onboarding (`SessionRequest.screenWidthCm`, or `setScreenWidthCm`), else an assumed 30 cm (13-14" laptop), and the distance estimated in the environment check, else 60 cm. The record's `screen` has `null` where a default was used. Override with `?screenCm=33&distCm=55`. The distance estimate assumes an adult's face width, so a child reads as farther away than they are.

**Privacy.** Frames become landmarks and features inside the estimator and are dropped. Raw gaze samples live in the reading component until the record is built, then are cleared. No audio passes through this feature, only when speech started and stopped. Nothing is stored or sent.
