/// <reference lib="dom" />
// One camera stream for the whole page, shared by the preview, the face
// tracker and anything else that needs it. Frames are read in memory only:
// nothing here records, stores or sends video (docs/privacy.md).

export type CameraErrorKind = 'denied' | 'no-device' | 'in-use' | 'unsupported' | 'other'

export class CameraError extends Error {
  readonly kind: CameraErrorKind
  constructor(kind: CameraErrorKind, message: string) {
    super(message)
    this.kind = kind
    this.name = 'CameraError'
  }
}

let stream: MediaStream | null = null
let pending: Promise<MediaStream> | null = null
let video: HTMLVideoElement | null = null
let users = 0

function classify(err: unknown): CameraError {
  const name = err instanceof DOMException ? err.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') return new CameraError('denied', 'Camera permission denied')
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return new CameraError('no-device', 'No camera found')
  if (name === 'NotReadableError' || name === 'AbortError') return new CameraError('in-use', 'Camera in use or unreadable')
  return new CameraError('other', err instanceof Error ? err.message : String(err))
}

async function open(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('unsupported', 'getUserMedia unavailable')
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
    })
  } catch (err) {
    throw classify(err)
  }
}

/**
 * The shared camera stream; opens it on first use. Every call must be matched
 * by one releaseCamera(); the camera turns off when the last user releases it.
 */
export async function acquireCamera(): Promise<MediaStream> {
  users += 1
  try {
    if (stream && stream.getVideoTracks().some((t) => t.readyState === 'live')) return stream
    pending ??= open()
    const s = await pending
    stream = s
    return s
  } catch (err) {
    users = Math.max(0, users - 1)
    throw err
  } finally {
    pending = null
  }
}

export function releaseCamera(): void {
  users = Math.max(0, users - 1)
  if (users > 0) return
  stream?.getTracks().forEach((t) => t.stop())
  stream = null
  if (video) {
    video.srcObject = null
    video.remove()
    video = null
  }
}

/** The stream if it is open, without taking a reference. */
export function currentCameraStream(): MediaStream | null {
  return stream
}

/**
 * A playing <video> of the shared stream for frame processing. It sits in the
 * page, invisible, because some browsers stop decoding a detached video.
 */
export async function cameraVideo(): Promise<HTMLVideoElement> {
  if (!stream) throw new CameraError('other', 'Camera not acquired')
  if (!video) {
    video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.setAttribute('aria-hidden', 'true')
    Object.assign(video.style, { position: 'fixed', left: '0', top: '0', width: '2px', height: '2px', opacity: '0', pointerEvents: 'none' })
    document.body.appendChild(video)
  }
  if (video.srcObject !== stream) video.srcObject = stream
  if (video.readyState < 2) {
    await new Promise<void>((resolve) => {
      const v = video as HTMLVideoElement
      if (v.readyState >= 2) return resolve()
      v.addEventListener('loadeddata', () => resolve(), { once: true })
    })
  }
  await video.play().catch(() => undefined)
  return video
}
