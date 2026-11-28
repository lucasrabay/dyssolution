# 0002. Carry both estimators, pick one per session, and what that does to the licence

Date: 2026-11-28 · Status: accepted for development; the licence is still open

## Context

The prototype compared two gaze estimators. In three sessions neither won everywhere:

| Session | Laptop | Samples per second | WebGazer, right line | MediaPipe, right line |
|---|---|---|---|---|
| 1 | MacBook Air | 32, overstated by a bug fixed afterwards | 100% | 100% |
| 2 | MacBook Air | 30 | 89% | 98% |
| 3 | Windows laptop | 12 to 15 | 100% | 71% |

"Right line" is the share of fixations given the correct line in the dot check, counting line changes. MediaPipe had the steadier signal in every session. Its miss in session 3 looked like a head movement, and WebGazer's pass there came with too few fixations to analyse. Running both at once halved the frame rate on the slower laptop.

## Decision

Carry both estimators behind the one `GazeProvider` interface. Each session runs both during calibration and the dot check, keeps the one with the better result, and runs only that one during the reading.

WebGazer goes in its own workspace, `packages/gaze-webgazer`, which holds the `webgazer` dependency and nothing else depends on it by name. Removing WebGazer must be: delete that folder and one registration line.

## Why

- Choosing per session uses whichever estimator works on that laptop and that face.
- Running one estimator during the reading restores the frame rate on slow machines.
- Keeping WebGazer separable keeps the licence choice open.

## The licence

MediaPipe is Apache-2.0. WebGazer is GPL-3.0-or-later. Our reading, which is not legal advice: a web app that sends WebGazer to its users' browsers is distributing it, so the whole app would have to be offered under GPL-compatible terms, with its source.

- **Private development is unaffected.**
- **Before anything is deployed publicly**, choose one: release the product under GPL-3.0-or-later, or drop the WebGazer package.

## Consequences

- No licence file yet; the repository stays private until this is settled.
- The comparison needs more sessions on more laptops, run with the prototype.
- Revisit as soon as one estimator is clearly enough on its own: dropping the other removes code, a download and this whole question.
