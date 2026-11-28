# @dyssolution/gaze-webgazer

Owned by the core pair. [WebGazer](https://webgazer.cs.brown.edu) as a second gaze estimator, behind the same `GazeProvider` interface as the MediaPipe one in `@dyssolution/gaze/browser`.

WebGazer is **GPL-3.0-or-later**. This workspace is the only one that depends on it, so that the licence choice stays open: see [decision 0002](../../docs/decisions/0002-two-estimators-and-the-licence.md) and issue #12.

## How it is used

Importing the package registers the estimator:

```ts
import '@dyssolution/gaze-webgazer'
```

That line is in `apps/web/src/features/session/providers.ts`. WebGazer's prebuilt bundle and its face-mesh files are copied from `node_modules` to `apps/web/public/vendor/webgazer/` by `scripts/prepare-assets.mjs` and loaded from the app's own address.

## Removing WebGazer

1. Delete this folder.
2. Delete the import line above, and the `@dyssolution/gaze-webgazer` entry in `apps/web/package.json`.
3. Delete the `packages/gaze-webgazer` reference in the root `tsconfig.json`, then run `npm install`.

The asset script skips WebGazer when this folder is gone.
