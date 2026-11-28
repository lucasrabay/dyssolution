# @dyssolution/gaze

Owned by the core pair. Turns gaze samples into reading measures.

| Entry | Use |
|---|---|
| `@dyssolution/gaze` | The session contract, the analysis pipeline and its defaults. No browser APIs, so the server can import it. |
| `@dyssolution/gaze/testing` | Simulated gaze with a known answer, for tests and for building screens without a camera. |

Apps import only from these entries. Everything else under `src/` is internal.

## What is here

```
src/contract.ts      ReadingText in, SessionRecord out: the seam with the product side
src/config.ts        pipeline and check defaults, with the evidence behind each number
src/types.ts         samples, fixations, saccades, text layout
src/analysis/        smoothing, fixation detection, line assignment, measures, the dot check
src/stimuli/         the path of the moving dot
```

The pipeline, in order: pad blinks, smooth, detect fixations, assign each fixation a line by counting the jumps back to the next line, classify the eye movements between fixations, compute the measures. `analyzeRecording` in `src/analysis/pipeline.ts` runs all of it.

## The browser entry

`@dyssolution/gaze/browser` holds the shared camera, the frame clock and the MediaPipe estimator (FaceLandmarker 0.10.35, wasm and model self-hosted under `apps/web/public/mediapipe`). It was written fresh rather than ported from dysdetect. WebGazer is not included (GPL, decision 0002). This entry is excluded from this package's own type check, which has no DOM; the web app checks it.
