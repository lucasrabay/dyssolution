// One tick per camera frame, shared by every provider.
//
// requestVideoFrameCallback fires once for each frame the <video> presents, so
// providers never process the same camera frame twice and all of them stamp a
// frame with the same time. That keeps the achieved rate honest and makes two
// estimators directly comparable sample by sample.

export interface FrameTick {
  /** Presentation time of the frame, on the performance.now() timeline (ms). */
  t: number
  /** Frame counter since the clock started. */
  seq: number
}

type Listener = (tick: FrameTick) => void

/** If no frame callback arrives for this long while the video plays, fall back to polling. */
const STALL_MS = 1500
/** How often the stall check runs. */
const WATCHDOG_MS = 500
/** In polling mode, never tick faster than this (a webcam is ~33 ms per frame). */
const MIN_POLL_INTERVAL_MS = 25

/**
 * Decides when missing frame callbacks mean the browser is not delivering
 * them, as opposed to the page being too busy to receive them.
 *
 * Model start-up blocks the main thread for seconds. That delays the frame
 * callbacks and this check alike, and the check tends to run first once the
 * thread is free. So only time during which the page was responsive (checks
 * arriving on schedule) and able to show frames counts towards a stall.
 */
export class StallDetector {
  private readonly checkEveryMs: number
  private readonly stallMs: number
  private lastCheckAt = 0
  private waitingSince = 0

  constructor(checkEveryMs: number, stallMs: number) {
    this.checkEveryMs = checkEveryMs
    this.stallMs = stallMs
  }

  reset(now: number): void {
    this.lastCheckAt = now
    this.waitingSince = now
  }

  /**
   * Call every `checkEveryMs`. `canReceive` is false while frames cannot be
   * expected (video paused, tab hidden). Returns true when a frame is overdue.
   */
  check(now: number, lastFrameAt: number, canReceive: boolean): boolean {
    const wasBlocked = now - this.lastCheckAt > 2 * this.checkEveryMs
    this.lastCheckAt = now
    if (wasBlocked || !canReceive) {
      this.waitingSince = now
      return false
    }
    return now - Math.max(lastFrameAt, this.waitingSince) > this.stallMs
  }
}

export class FrameClock {
  private readonly video: HTMLVideoElement
  private readonly listeners = new Set<Listener>()
  private seq = 0
  private running = false
  private mode: 'video-frame' | 'polling' = 'video-frame'
  private lastTickAt = 0
  private lastMediaTime = -1
  private lastPresented = -1
  private missed = 0
  private watchdog: number | null = null
  private readonly stall = new StallDetector(WATCHDOG_MS, STALL_MS)

  constructor(video: HTMLVideoElement) {
    this.video = video
  }

  /** Returns the function that removes the listener. */
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    if (!this.running) this.start()
    return () => {
      this.listeners.delete(listener)
      if (this.listeners.size === 0) this.stop()
    }
  }

  getMode(): 'video-frame' | 'polling' {
    return this.mode
  }

  /**
   * Frames handed to the providers, and camera frames the browser showed but
   * the page was too busy to receive. Their sum is what the camera delivered.
   * `missed` is only known in video-frame mode.
   */
  getCounters(): { delivered: number; missed: number | null } {
    return { delivered: this.seq, missed: this.mode === 'video-frame' ? this.missed : null }
  }

  private start(): void {
    this.running = true
    this.lastTickAt = performance.now()
    this.stall.reset(this.lastTickAt)
    if ('requestVideoFrameCallback' in this.video) {
      this.mode = 'video-frame'
      this.scheduleVideoFrame()
      this.watchdog = window.setInterval(() => this.checkStall(), WATCHDOG_MS)
    } else {
      this.startPolling()
    }
  }

  private stop(): void {
    this.running = false
    this.lastPresented = -1
    if (this.watchdog !== null) window.clearInterval(this.watchdog)
    this.watchdog = null
  }

  private scheduleVideoFrame(): void {
    this.video.requestVideoFrameCallback((now, metadata) => {
      if (!this.running || this.mode !== 'video-frame') return
      // Frames presented while the page was busy never reach a callback.
      if (this.lastPresented >= 0) this.missed += Math.max(0, metadata.presentedFrames - this.lastPresented - 1)
      this.lastPresented = metadata.presentedFrames
      this.emit(now)
      this.scheduleVideoFrame()
    })
  }

  private checkStall(): void {
    if (this.mode !== 'video-frame') return
    const playing = !this.video.paused && this.video.readyState >= 2
    const visible = document.visibilityState === 'visible'
    if (this.stall.check(performance.now(), this.lastTickAt, playing && visible)) {
      console.warn('[frameClock] no video-frame callbacks; falling back to polling')
      this.startPolling()
    }
  }

  private startPolling(): void {
    this.mode = 'polling'
    const poll = () => {
      if (!this.running || this.mode !== 'polling') return
      const now = performance.now()
      const mediaTime = this.video.currentTime
      if (mediaTime !== this.lastMediaTime && now - this.lastTickAt >= MIN_POLL_INTERVAL_MS) {
        this.lastMediaTime = mediaTime
        this.emit(now)
      }
      window.requestAnimationFrame(poll)
    }
    window.requestAnimationFrame(poll)
  }

  private emit(t: number): void {
    this.lastTickAt = t
    const tick: FrameTick = { t, seq: this.seq++ }
    for (const listener of [...this.listeners]) listener(tick)
  }
}

const clocks = new WeakMap<HTMLVideoElement, FrameClock>()

/** The single clock for a video element. */
export function getFrameClock(video: HTMLVideoElement): FrameClock {
  let clock = clocks.get(video)
  if (!clock) {
    clock = new FrameClock(video)
    clocks.set(video, clock)
  }
  return clock
}
