// Defaults of the WebGazer estimator, from dysdetect, the measurement prototype.

export const WEBGAZER = {
  /** WebGazer's ridge regressor keeps only its latest 50 calibration samples. */
  dataWindow: 50,
  /** 13 points x 3 frames = 39, inside the window with room to spare. */
  samplesPerTarget: 3,
}
