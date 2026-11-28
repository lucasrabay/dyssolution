# Dyssolution

A web app that follows a person's eyes with the laptop webcam while they read a short text in Brazilian Portuguese, and reports reading measures such as time per line and how often the eyes go back.

**It is not a diagnostic tool and shows no dyslexia score.** What the product may say is written in [docs/claims.md](docs/claims.md).

The repository is a skeleton today: the three parts are wired together, and the analysis library, the camera and the gaze estimators from the prototype are in place. The session screens and the product features come next.

## Run it

You need [Node.js](https://nodejs.org) 22.18 or newer (24 recommended) and git.

```bash
git clone git@github.com:lucasrabay/dyssolution.git
cd dyssolution
npm install
npm run dev
```

Open http://localhost:5273. The page should say the server is "conectado".

| Command | What it does |
|---|---|
| `npm run dev` | Starts the server (port 8787) and the web app (port 5273) together. |
| `npm test` | Runs every unit test in the repository. |
| `npm run typecheck` | Checks the TypeScript of all three parts. |
| `npm run build` | Builds the web app for production. |
| `npm run check` | Type check, tests, build, and a server start. Run it before opening a pull request. |
| `npm run e2e` | Starts the camera and the estimators in a headless browser with a fake camera. CI runs it too. The first time, run `npx playwright install chromium`. |

## Where things live

```
apps/web/            the browser app (Vite, React, TypeScript)                PRODUCT
  src/app/             shell: routes, layout, global state
  src/features/
    session/           the measuring part: camera, calibration, reading       CORE
    texts/             choosing and generating texts                          PRODUCT
    results/           what the reader, parent or teacher sees                PRODUCT
  src/ui/              shared components and styles
  src/lib/api.ts       the only file that calls the server
apps/api/            small server (Hono on Node); holds the LLM key           PRODUCT
packages/gaze/       gaze estimation, analysis and reading measures           CORE
packages/gaze-webgazer/  the WebGazer estimator, kept apart for its licence     CORE
e2e/                 browser tests with a fake camera                         CORE
research/            findings, analysis notebooks, recordings (not in git)    CORE
docs/                privacy, claims, decisions                               BOTH
```

CORE is the research and gaze pair; PRODUCT is the app and features pair. Who is on which, and how we work, is in [CONTRIBUTING.md](CONTRIBUTING.md).

## How the two halves meet

The product side hands the session a request, the texts to read and how, and gets one record back:

```tsx
<ReadingSession request={request} onDone={(record) => …} />
```

`SessionRequest` and `SessionRecord` are defined in [packages/gaze/src/contract.ts](packages/gaze/src/contract.ts). Core owns everything behind that component; product owns everything around it. The component, with the camera check and the calibration before it, is in `apps/web/src/features/session/`. A screen that needs its own chrome around each reading mounts `TextReading`, the per-text half, and gets the contract's `ReadingRecord` for each.

`?short=1` runs a short session for trying the app out: the warm-up, one text aloud and one silent, each cut to its first three screens (7 screens at most, against 12 for a child and 36 for an adult). It shows whether the measuring works on a computer; it is not a result, and the result screen, the report and the data file say so.

`?sim=1` runs the whole flow on simulated gaze, with no camera. After `npm run dev`, the session on its own is at http://localhost:5273/?check=1&session=1 (it prints the record it returns), and the estimators on their own at http://localhost:5273/?check=1. `sampleSessionRecord(request)` from `@dyssolution/gaze/testing` returns a record without any of it, for tests.

The web app talks to the server only through `/api`, on its own address. Nothing else leaves the browser, and video never does. See [docs/privacy.md](docs/privacy.md).

## Where this came from

The measurement prototype is [dysdetect](https://github.com/lucasrabay/dysdetect). It stays as the tool for testing gaze tracking on different laptops. What was copied from it is listed in [docs/decisions/0003-what-came-from-dysdetect.md](docs/decisions/0003-what-came-from-dysdetect.md).

## Licence

None yet, and the repository is private. The choice depends on whether the WebGazer estimator ships with the product: see [docs/decisions/0002-two-estimators-and-the-licence.md](docs/decisions/0002-two-estimators-and-the-licence.md).
