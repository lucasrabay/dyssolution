# Dyssolution

A web app that follows a reader's eyes with the laptop webcam and reports reading measures. Student hackathon project, four people in two pairs. Start with `README.md` (layout, how to run) and `CONTRIBUTING.md` (who owns what, the working rules).

## Commands

- `npm run dev`: server on 8787 and web app on 5273, together.
- `npm run check`: type check, unit tests, build and a server start. Run it before calling work finished; fix failures, do not skip or weaken tests.
- `npm run e2e`: the camera and the estimators in a headless browser with a fake camera. Run it after changing `packages/gaze/src/browser`, `packages/gaze-webgazer` or the session feature.

## Rules that are easy to break

- **Not a diagnostic tool.** No dyslexia score, no "risk", no "screening" wording anywhere, in any language. `docs/claims.md` is the reference.
- **Privacy.** Video never leaves the browser and is never stored. No real person's recording or image goes into git. No third-party requests at run time. `docs/privacy.md` is the reference.
- **Language.** Code, comments and docs in English; text on screen in Brazilian Portuguese.
- **The seam.** Apps import the gaze code only from `@dyssolution/gaze`, `@dyssolution/gaze/testing` and `@dyssolution/gaze/browser`. The main entry must stay free of browser APIs because the server imports it; camera code is behind the `./browser` entry (`packages/gaze/src/browser`), which only the web app imports. WebGazer stays in `packages/gaze-webgazer` and nowhere else.
- **Three files need a reviewer from each pair:** `packages/gaze/src/contract.ts`, `docs/privacy.md`, `docs/claims.md`. Do not change them in passing.
- **Decisions get written down** in `docs/decisions/` (licence, estimators, data leaving the browser, claims, breaking contract changes).

## Conventions

- TypeScript strict, `erasableSyntaxOnly`, imports carry the file extension (`./thing.ts`). The server runs from source on Node with no build step, so no enums, namespaces or parameter properties.
- Dependencies are pinned to exact versions. Prefer a release at least a week old.
- `@mediapipe/tasks-vision` stays at 0.10.35: later versions send telemetry.
- Tests sit beside the code as `thing.test.ts`.
- Work on a branch (`core/…`, `product/…`, `research/…`, `docs/…`) and open a pull request; `main` always runs.

## Where the code comes from

The measurement prototype is `dysdetect` (`../dysdetect` on the machine this was set up on, github.com/lucasrabay/dysdetect). The analysis library, the camera, the frame clock and the estimators here were copied from it; the session screens and the export are still there and are ported by the core pair. `docs/decisions/0003-what-came-from-dysdetect.md` lists what moved, and `research/findings/prototype-sessions.md` says what the real sessions showed.

The open work is in the GitHub issues, labelled `core`, `product`, `research` and `contract`.

## What the literature says (for core work)

Numbers: `research/evidence.md`, checked against the dossiers in `research/sources/` (start with its `README.md`). Literature only until a file in `research/findings/` says what it changes.

- Plan for 15–22 samples/s and 2–4° error, vertical worse than horizontal. Report quality as accuracy and precision in degrees, never "% samples received" (a webcam keeps emitting without eyes).
- Measures that survive webcam quality: total reading time, time per line, fixation count, mean fixation duration. Do not build on saccade amplitude, first-fixation duration, per-word measures or fine regressions.
- Show total reading time next to every gaze measure: in the best-known lab dataset time alone nearly matched the full gaze model (95.67% vs 96.6%), though in another (Serbian) gaze added to it (88.9% vs 74–80%).
- Reading layout: one fixed layout, ordinary font at 24 px or more (readability levels off at 18 pt = 24 px; larger helps 6–7-year-olds; CSS `24pt` is 32 px), the font's default letter spacing, 3–5 lines per screen, white or cream background. The wide line gap is a webcam requirement for telling lines apart, not a reading aid. No colored overlays or "dyslexia fonts": the evidence finds no benefit.
- Webcam error is larger with darker skin, glasses, older age and narrower eye openings, and in children: stratify calibration error.
- Any model: split by person, tune inside the folds, permutation test, bootstrap intervals.
