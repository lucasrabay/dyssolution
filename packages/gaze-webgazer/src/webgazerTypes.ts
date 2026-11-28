// Minimal types for the parts of WebGazer 3.5.3 this app uses. WebGazer is
// loaded as its own prebuilt script (apps/web/public/vendor/webgazer/webgazer.js), which
// defines the global `webgazer`.

export interface WgEyePatch {
  patch: ImageData
  imagex: number
  imagey: number
  width: number
  height: number
}

export interface WgEyes {
  left: WgEyePatch
  right: WgEyePatch
}

/** webgazer.tracker.TFFaceMesh */
export interface WgTracker {
  /** Resolves to the two eye patches, or false/null when no usable face is found. */
  getEyePatches(
    video: HTMLVideoElement,
    canvas: HTMLCanvasElement,
    width: number,
    height: number,
  ): Promise<WgEyes | false | null | undefined>
  /** Face-mesh landmarks [x, y, z] of the last frame, in video pixels. */
  getPositions(): number[][] | null
}

/** webgazer.reg.RidgeReg */
export interface WgRegression {
  /** Clears all calibration data. */
  init(): void
  addData(eyes: WgEyes, screenPos: [number, number], type: 'click' | 'move'): void
  /** Null until calibration data has been added. */
  predict(eyes: WgEyes): { x: number; y: number } | null
}

export interface WebGazerGlobal {
  params: {
    faceMeshSolutionPath: string
    applyKalmanFilter: boolean
    [key: string]: unknown
  }
  tracker: { TFFaceMesh: new () => WgTracker }
  reg: { RidgeReg: new () => WgRegression }
}

declare global {
  interface Window {
    webgazer?: WebGazerGlobal
  }
}
