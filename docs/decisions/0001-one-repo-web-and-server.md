# 0001. One repository with a web app, a small server and a gaze package

Date: 2026-11-28 · Status: accepted

## Context

The prototype ran entirely in the browser. The product wants texts written by a language model, and the key for that model cannot be shipped to the browser. The team works in two pairs that should not have to wait for each other.

## Decision

One repository, three parts, managed with npm workspaces:

- `apps/web`: the browser app (Vite, React, TypeScript).
- `apps/api`: a small server (Hono on Node) that holds the model key.
- `packages/gaze`: the analysis and, later, the camera and estimators.

The packages are used as TypeScript source. Nothing is built except the web app. Types that the two pairs share live in `packages/gaze/src/contract.ts`; types for server requests live in `apps/api/src/contract.ts`.

## Why

- One repository means one pull request can change both sides of a boundary, and one CI run checks them together.
- npm workspaces need nothing beyond Node, which every teammate already has.
- No build step for the packages means a change in the gaze code shows up in the app at once.
- A separate package only for shared types was considered and dropped: the measure types already sit beside the code that computes them, and one more package is one more thing to keep in step.

## Consequences

- The entry `@dyssolution/gaze` must stay free of browser APIs, because the server imports it. Camera code goes behind a separate `./browser` entry when it is ported.
- Node 22.18 or newer is required, since the server runs TypeScript directly.
- Hono was chosen by the person who set up the skeleton, not by the product pair. Swap it if you prefer something else; only `apps/api/src/app.ts` and `server.ts` depend on it.
- Revisit if the server grows beyond a few routes or needs its own deployment pipeline.
