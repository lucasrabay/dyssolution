/// <reference lib="dom" />
// Calls back once per new camera frame. requestVideoFrameCallback fires when a
// frame is actually presented, so the rate it gives is the camera's real one;
// where it is missing, animation frames are filtered on a changed currentTime.

export type FrameCallback = (nowMs: number) => void

export function startFrameClock(video: HTMLVideoElement, onFrame: FrameCallback): () => void {
  let running = true
  if (typeof video.requestVideoFrameCallback === 'function') {
    let handle = 0
    const tick = (now: number) => {
      if (!running) return
      handle = video.requestVideoFrameCallback(tick)
      onFrame(now)
    }
    handle = video.requestVideoFrameCallback(tick)
    return () => {
      running = false
      video.cancelVideoFrameCallback(handle)
    }
  }
  let raf = 0
  let lastTime = -1
  const tick = (now: number) => {
    if (!running) return
    raf = requestAnimationFrame(tick)
    if (video.currentTime === lastTime) return
    lastTime = video.currentTime
    onFrame(now)
  }
  raf = requestAnimationFrame(tick)
  return () => {
    running = false
    cancelAnimationFrame(raf)
  }
}
