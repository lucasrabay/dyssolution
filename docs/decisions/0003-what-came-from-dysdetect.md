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

Not copied yet: the camera, the frame clock, the two estimators, the calibration and reading screens, the session export, and the end-to-end test. Those are the core pair's first tasks.

## Why

- A copy lets the product change the code freely while the prototype stays a stable measuring tool.
- No git history was carried over: the prototype's history describes a different app.

## Consequences

- A fix made in one repository has to be made by hand in the other. Until the estimators are ported, fix analysis bugs here first.
- `load_session.py` has never been run. Treat it as a starting point.
- dysdetect's asset script assumes `node_modules` sits beside the app. With workspaces it sits at the root, so the script needs changing when the estimators are ported.
