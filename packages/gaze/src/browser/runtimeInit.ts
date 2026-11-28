// WebGazer's face mesh (the older "MediaPipe Solutions" runtime) and the
// FaceLandmarker (the newer "MediaPipe Tasks" runtime) both hand their wasm
// module over through the same global variable, `Module`, while they start up.
// Started at the same time they overwrite each other and one of them fails
// with "Cannot read properties of undefined (reading 'FS_createPath')".
//
// Once loaded, each keeps its own module, so only start-up has to be
// serialised: a provider runs its initialisation inside this queue.

let queue: Promise<unknown> = Promise.resolve()

/** Run `init` after every earlier initialisation has finished (or failed). */
export function withRuntimeInit<T>(init: () => Promise<T>): Promise<T> {
  const run = queue.then(init, init)
  queue = run.catch(() => undefined)
  return run
}
