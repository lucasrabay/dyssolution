/// <reference path="./env.d.ts" />

// Where the web app serves the files that scripts/prepare-assets.mjs puts in
// apps/web/public: the estimators' wasm runtimes and the face model. They come
// from the app's own address, never from another host (docs/privacy.md).

/** The address the app is served from, with a trailing slash. */
export const ASSET_BASE: string = import.meta.env.BASE_URL
