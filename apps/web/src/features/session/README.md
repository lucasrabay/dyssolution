# session

Owned by the **core** pair. The measuring part of the app, on `@dyssolution/gaze/browser`:

| Component | What it does |
|---|---|
| `EnvironmentCheck` | Shared camera stream, live preview with a face oval (in memory), light, framing, distance from iris spacing, effective rate of the face tracker (≥15/s), mic level. Denied or missing camera → `onFallback('voz')`; no mic → `onFallback('toque')`. |
| `CalibrationFlow` | 9 dots that pop when enough frames are in, per-person ridge fit, 5 validation dots in degrees (accuracy, precision, horizontal/vertical), moving-dot check (% right line). Fails above 4° or below 80% right line; one automatic retry, then "Continuar só com voz". |
| `ReadingSession` | Fixed reading layout, `LiveGaze` with a live line estimate (sweeps counted as they arrive), `analyzeRecording` at the end → real `SessionRecord` and time per line. Stops with `onUnmeasurable` when the face is lost or the rate collapses. |

`engine.ts` holds the page's one estimator and calibration between steps. `releaseGaze()` turns the camera off; the page also calls it on `pagehide`.

**Simulated path.** With `?sim=1`, or when no calibrated estimator is running, the components play simulated gaze and return `provenance: 'simulado'`.

**Degrees.** Browsers do not expose the screen's physical size. Degrees assume a 30 cm wide screen (13-14" laptop) and the distance estimated in the environment check (else 60 cm). Override with `?screenCm=33&distCm=55`.

**Privacy.** Frames become landmarks and features in memory and are dropped. Raw gaze samples live in the reading component until the record is built, then are cleared. Nothing is stored or sent.
