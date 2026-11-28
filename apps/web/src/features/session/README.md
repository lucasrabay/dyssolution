# session

Owned by the **core** pair. The measuring part of the app, on `@dyssolution/gaze/browser`: camera check, calibration, the dot check that picks the estimator, and the reading itself. Other features import only from `index.ts`.

| Component | What it does |
|---|---|
| `EnvironmentCheck` | Opens the camera and MediaPipe, live preview with a face oval (in memory), light, framing and distance from the face box the estimator reports, effective rate of the estimator (≥15/s), mic level. Denied or missing camera → `onFallback('voz')`; no mic → `onFallback('toque')`. |
| `CalibrationFlow` | 9 dots that pop when enough frames are in, the estimator's own per-person ridge fit, 5 validation dots in degrees (accuracy, precision, horizontal/vertical), moving-dot check (% right line). Fails above 4° or below 80% right line; one automatic retry, then "Continuar só com voz". |
| `ReadingSession` | Fixed reading layout, `LiveGaze` with a live line estimate (sweeps counted as they arrive), `analyzeRecording` at the end → `SessionRecord` and time per line. Stops with `onUnmeasurable` when the face is lost or the rate collapses. |

`request` is a `SessionRequest` (the texts to read, each silently or aloud) and `record` is a `SessionRecord`, both from `@dyssolution/gaze`. The rest of the app needs to know nothing else about gaze.

## Files

| File | What it is |
|---|---|
| `engine.ts` | The page's camera and estimators, and the calibration carried between steps. It uses the gaze package's `openCamera`, `createProvider` and providers as they are; it only decides which run, fans their samples out to the screens and measures their effective rate. `releaseGaze()` turns everything off; the page also calls it on `pagehide`. |
| `providers.ts` | Registers the estimators a session can run. The WebGazer import in it is the one line to delete if WebGazer is dropped. |
| `EstimatorCheck.tsx` | A development page, not a product screen: http://localhost:5273/?check=1. It turns the camera on, starts every estimator and shows what each produces. `?check=1&test=1` adds the simulated estimator, which is what `npm run e2e` uses. |

## Which estimator

As in `docs/decisions/0002`: the environment check runs MediaPipe only. The calibration starts every other registered estimator (WebGazer) as well, calibrates and validates them side by side on the same frames, runs the dot check on those that pass, and keeps the one with the higher share of right lines (then the lower error). The others are stopped, so the readings run one estimator. The result screen says which one was kept. `?estimator=mediapipe` or `?estimator=webgazer` runs only that one, useful on a slow laptop where two estimators halve the frame rate.

## Simulated paths

- **`?sim=1`**: no camera. A blank picture made in the page stands in for it, and the package's `SyntheticProvider` stands in for the estimators: it follows the calibration dots, and during the reading a planned scanpath over the real text. The whole calibration and analysis run on that, faster than with a person, and everything returns `provenance: 'simulado'`. The environment check is a single "Continuar" screen.
- **No calibrated estimator** (voice-only, calibration skipped or failed): `ReadingSession` plays a planned scanpath and analyses it, also `'simulado'`.

**Degrees.** Browsers do not expose the screen's physical size. Degrees assume a 30 cm wide screen (13-14" laptop) and the distance estimated in the environment check (else 60 cm). Override with `?screenCm=33&distCm=55`.

**Privacy.** Frames become landmarks and features inside the estimator and are dropped. Raw gaze samples live in the reading component until the record is built, then are cleared. Nothing is stored or sent.
