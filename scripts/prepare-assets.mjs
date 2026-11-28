// Copies the model runtimes that must be served locally into
// apps/web/public/vendor/ (gitignored) and checks that the MediaPipe model file
// is present.
//
// Nothing is fetched from the network while the app runs: WebGazer's face-mesh
// files and the tasks-vision wasm come from node_modules, and the
// face_landmarker model is committed under apps/web/public/models/.
//
// Runs on postinstall, predev and prebuild. It is idempotent and cheap.

import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const webPublic = join(root, 'apps', 'web', 'public');
const vendor = join(webPublic, 'vendor');

// WebGazer has its own workspace so that it can be dropped (docs/decisions/0002).
// When that folder is gone, its files are simply not copied.
const webgazerWorkspace = join(root, 'packages', 'gaze-webgazer');

const MODEL_PATH = join(webPublic, 'models', 'face_landmarker.task');
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const MODEL_SHA256 = '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff';

/**
 * Folder of an installed package. npm puts a workspace's dependency in the
 * root node_modules, or in the workspace's own when versions conflict.
 */
function findPackage(name, workspace) {
  for (const base of [workspace, root]) {
    const dir = join(base, 'node_modules', ...name.split('/'));
    if (existsSync(dir)) return dir;
  }
  throw new Error(`${name} is not installed. Run "npm install" at the repository root first.`);
}

/** Copy a file unless the destination already has the same size and is not older. */
function copyIfChanged(from, to) {
  const src = statSync(from);
  if (existsSync(to)) {
    const dst = statSync(to);
    if (dst.size === src.size && dst.mtimeMs >= src.mtimeMs) return false;
  }
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
  return true;
}

function copyDir(fromDir, toDir, skip = () => false) {
  let copied = 0;
  for (const name of readdirSync(fromDir)) {
    if (skip(name)) continue;
    const from = join(fromDir, name);
    if (statSync(from).isDirectory()) copied += copyDir(from, join(toDir, name), skip);
    else if (copyIfChanged(from, join(toDir, name))) copied += 1;
  }
  return copied;
}

function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

async function ensureModel() {
  if (existsSync(MODEL_PATH)) {
    if (sha256(MODEL_PATH) === MODEL_SHA256) return 'present';
    throw new Error(`${MODEL_PATH} does not match the expected SHA-256. Delete it and run again.`);
  }
  // Only reached if the committed model was removed. This is a setup-time
  // download, never a runtime one.
  console.log(`[prepare-assets] downloading ${MODEL_URL}`);
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error(`model download failed: HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const digest = createHash('sha256').update(bytes).digest('hex');
  if (digest !== MODEL_SHA256) throw new Error(`downloaded model has unexpected SHA-256 ${digest}`);
  mkdirSync(dirname(MODEL_PATH), { recursive: true });
  writeFileSync(MODEL_PATH, bytes);
  return 'downloaded';
}

async function main() {
  let copied = 0;

  // WebGazer: prebuilt bundle (loaded with a <script> tag, unmodified), its
  // licence, and the MediaPipe face_mesh solution files it loads at runtime.
  if (existsSync(webgazerWorkspace)) {
    const webgazer = findPackage('webgazer', webgazerWorkspace);
    const webgazerDist = join(webgazer, 'dist');
    if (copyIfChanged(join(webgazerDist, 'webgazer.js'), join(vendor, 'webgazer', 'webgazer.js'))) copied += 1;
    if (copyIfChanged(join(webgazer, 'LICENSE.md'), join(vendor, 'webgazer', 'LICENSE.md'))) copied += 1;
    copied += copyDir(
      join(webgazerDist, 'mediapipe', 'face_mesh'),
      join(vendor, 'webgazer', 'mediapipe', 'face_mesh'),
      (name) => name === 'package.json' || name === 'README.md' || name.endsWith('.d.ts'),
    );
  }

  // MediaPipe tasks-vision: only the classic (non-module) wasm loader is used.
  const tasksVisionWasm = join(findPackage('@mediapipe/tasks-vision', join(root, 'packages', 'gaze')), 'wasm');
  for (const name of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) {
    if (copyIfChanged(join(tasksVisionWasm, name), join(vendor, 'tasks-vision', 'wasm', name))) copied += 1;
  }

  const model = await ensureModel();
  console.log(`[prepare-assets] vendor files copied: ${copied}; face_landmarker model: ${model}`);
}

main().catch((err) => {
  console.error(`[prepare-assets] ${err.message}`);
  process.exit(1);
});
