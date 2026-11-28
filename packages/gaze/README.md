# @dyssolution/gaze

Owned by the core pair. Estimates gaze from the webcam and turns gaze samples into reading measures.

| Entry | Use |
|---|---|
| `@dyssolution/gaze` | The session contract, the analysis pipeline and its defaults. No browser APIs, so the server can import it. |
| `@dyssolution/gaze/testing` | Simulated gaze with a known answer, and `sampleSessionRecord`, for tests and for building screens without a camera. |
| `@dyssolution/gaze/browser` | The camera, the frame clock and the estimators. Needs a browser; the server must not import it. |

Apps import only from these entries. Everything else under `src/` is internal.

## What is here

```
src/contract.ts      SessionRequest in, SessionRecord out: the seam with the product side
src/config.ts        pipeline and check defaults, with the evidence behind each number
src/types.ts         samples, fixations, saccades, text layout
src/analysis/        smoothing, fixation detection, line assignment, measures, the dot check
src/stimuli/         the path of the moving dot
src/browser/         camera, frame clock, the MediaPipe estimator, a simulated one, session helpers
```

The pipeline, in order: pad blinks, smooth, detect fixations, assign each fixation a line by counting the jumps back to the next line, classify the eye movements between fixations, compute the measures. `analyzeRecording` in `src/analysis/pipeline.ts` runs all of it.

## The browser entry

Every estimator implements `GazeProvider` and is driven by one `FrameClock`, which ticks once per camera frame, so two estimators stamp the same frame with the same time. `availableProviders()` lists the ones a session can run and `createProvider(id)` makes one.

- **MediaPipe** (Apache-2.0) is here. Its wasm runtime and face model are served from the web app's own address: `scripts/prepare-assets.mjs` copies the runtime into `apps/web/public/vendor/`, and the model is committed under `apps/web/public/models/`.
- **WebGazer** (GPL-3.0-or-later) is in its own workspace, `packages/gaze-webgazer`, and registers itself when imported. See `docs/decisions/0002-two-estimators-and-the-licence.md`.
- **The synthetic provider** is offered by `availableProviders()` only with `?test=1`. It follows whatever `setTruthTarget()` says is on screen, because Chrome's fake camera shows no face. The web app's `?sim=1` mode also creates it directly, on a blank in-page picture instead of a camera.

Beside the estimators, the entry has small pure helpers the session screens use: `online.ts` (live return-sweep counter, rate meter, a watchdog for a session that stopped measuring), `quality.ts` (framing and distance from the face box, light verdict, screen geometry for degrees), and `targets.ts` (calibration and validation targets). Time per line has one definition, the contract's `lineDwellMs`, computed in the main entry (`analysis/record.ts`).

`src/browser` is type-checked with the DOM by `tsconfig.browser.json`; the rest of the package is checked without it, which is what keeps the main entry safe for the server.

To see the estimators run, start `npm run dev` and open http://localhost:5273/?check=1.

## Where the screens are

The calibration, dot-check and reading screens are in the web app, `apps/web/src/features/session/`, built on this entry. The session export is still in the dysdetect prototype; see `docs/decisions/0003-what-came-from-dysdetect.md`.
