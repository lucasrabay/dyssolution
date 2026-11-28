// Copies the MediaPipe wasm runtime from node_modules into the web app's
// public folder, so the app serves it itself and nothing is fetched from a CDN
// at run time. Runs before `dev` and `build` of @dyssolution/web. The model
// file (face_landmarker.task) is committed beside it and is not touched here.
import { copyFileSync, mkdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// Resolve from the package that depends on it; with workspaces it is hoisted to the root.
const require = createRequire(join(root, 'packages/gaze/package.json'))
const files = [
  'vision_wasm_internal.js',
  'vision_wasm_internal.wasm',
  'vision_wasm_nosimd_internal.js',
  'vision_wasm_nosimd_internal.wasm',
]
const out = join(root, 'apps/web/public/mediapipe/wasm')
mkdirSync(out, { recursive: true })

let copied = 0
for (const file of files) {
  const from = require.resolve(`@mediapipe/tasks-vision/${file}`)
  const to = join(out, file)
  let same = false
  try {
    const a = statSync(from)
    const b = statSync(to)
    same = a.size === b.size && a.mtimeMs <= b.mtimeMs
  } catch {
    same = false
  }
  if (!same) {
    copyFileSync(from, to)
    copied += 1
  }
}
console.log(`mediapipe: ${copied} of ${files.length} wasm files copied to apps/web/public/mediapipe/wasm`)
