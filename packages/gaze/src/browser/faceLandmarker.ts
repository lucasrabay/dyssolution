/// <reference lib="dom" />
// MediaPipe FaceLandmarker, run on the device. The wasm runtime and the model
// are served by the app itself (apps/web/public/mediapipe): nothing is
// downloaded from elsewhere at run time. @mediapipe/tasks-vision is pinned at
// 0.10.35 because later versions send telemetry.

import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'

export interface LandmarkerAssets {
  /** Directory holding vision_wasm_internal.{js,wasm} and the nosimd pair. */
  wasmBase: string
  modelUrl: string
}

export const DEFAULT_ASSETS: LandmarkerAssets = {
  wasmBase: '/mediapipe/wasm',
  modelUrl: '/mediapipe/face_landmarker.task',
}

let loading: Promise<FaceLandmarker> | null = null

async function create(assets: LandmarkerAssets, delegate: 'GPU' | 'CPU'): Promise<FaceLandmarker> {
  const fileset = await FilesetResolver.forVisionTasks(assets.wasmBase)
  return FaceLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: assets.modelUrl, delegate },
    runningMode: 'VIDEO',
    numFaces: 1,
    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: true,
    minFaceDetectionConfidence: 0.5,
    minFacePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  })
}

/** The page's one landmarker, loaded on first use (GPU, falling back to CPU). */
export function loadFaceLandmarker(assets: LandmarkerAssets = DEFAULT_ASSETS): Promise<FaceLandmarker> {
  loading ??= create(assets, 'GPU').catch(() => create(assets, 'CPU'))
  loading.catch(() => {
    loading = null
  })
  return loading
}

export type { FaceLandmarker }
