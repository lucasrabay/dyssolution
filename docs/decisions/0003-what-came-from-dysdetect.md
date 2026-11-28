# 0003. What was copied from the prototype

Date: 2026-11-28 · Status: accepted

## Context

[dysdetect](https://github.com/lucasrabay/dysdetect) holds a tested analysis pipeline, two estimators, a calibration flow and the screens of a measurement tool. The product needs the first three and different screens.

## Decision

Copy code from dysdetect instead of depending on it, and copy it in stages. The first stage, from dysdetect commit `bad8bcb`:

| From dysdetect | To | Change |
|---|---|---|
| `src/analysis/*` (13 modules, 10 test files) | `packages/gaze/src/analysis/` | none |
| `src/types.ts` | `packages/gaze/src/types.ts` | `GazeProvider` left out, because it names a browser type |
| `src/config.ts` | `packages/gaze/src/config.ts` | only the pipeline and check defaults |
| `src/stimuli/targetPath.ts` | `packages/gaze/src/stimuli/` | none |
| `analysis/load_session.py` | `research/notebooks/` | usage path only |

The second stage, from the same commit (issue #1):

| From dysdetect | To | Change |
|---|---|---|
| `src/gaze/camera.ts`, `frameClock.ts`, `mediapipeFeatures.ts`, `runtimeInit.ts`, `truth.ts`, `SyntheticProvider.ts` and their tests | `packages/gaze/src/browser/` | imports only |
| `src/gaze/MediaPipeProvider.ts` | `packages/gaze/src/browser/` | asset address read from `assets.ts` |
| `src/gaze/provider.ts` | `packages/gaze/src/browser/` | `GazeProvider` joins it, from `src/types.ts` |
| `src/gaze/registry.ts` | `packages/gaze/src/browser/` | providers are registered, so WebGazer can live outside the package |
| `src/config.ts`, the estimator defaults | `packages/gaze/src/browser/config.ts` and `packages/gaze-webgazer/src/config.ts` | none |
| `src/gaze/WebGazerProvider.ts`, `webgazerTypes.ts` | `packages/gaze-webgazer/src/` | imports only |
| `scripts/prepare-assets.mjs` | `scripts/` | finds packages in a workspace; writes to `apps/web/public/`; skips WebGazer when its workspace is gone |
| `public/models/face_landmarker.task` | `apps/web/public/models/` | none |
| The policy in `index.html` that refuses connections to other hosts | `apps/web/index.html` | none |
| `playwright.config.ts`, `e2e/face-file.spec.ts` | the repository root, `e2e/` | drive the estimator check page |

dysdetect's own end-to-end test walks its screens, so it was not copied. `e2e/estimators.spec.ts` is new: it keeps that test's checks on the camera, the estimators, the frame clock and requests to other hosts, on a development page (`apps/web/src/features/session/EstimatorCheck.tsx`).

Not copied yet: the calibration, dot-check and reading screens, the session store, the session export, and the timing defaults of those screens. They come with the `ReadingSession` component.

## Why

- A copy lets the product change the code freely while the prototype stays a stable measuring tool.
- No git history was carried over: the prototype's history describes a different app.

## Consequences

- A fix made in one repository has to be made by hand in the other. Until the estimators are ported, fix analysis bugs here first.
- `load_session.py` has never been run. Treat it as a starting point.
