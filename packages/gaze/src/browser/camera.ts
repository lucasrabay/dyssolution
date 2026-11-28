// Camera access and a brightness probe. Frames stay in the browser and are
// never stored: the probe reduces a frame to one number and discards it.

export async function openCamera(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      frameRate: { ideal: 30 },
      facingMode: 'user',
    },
  })
}

export function stopCamera(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop()
}

/** Bind a stream to a video element and wait until it has frames. */
export async function attachStream(video: HTMLVideoElement, stream: MediaStream): Promise<void> {
  video.muted = true
  video.playsInline = true
  if (video.srcObject !== stream) video.srcObject = stream
  await video.play()
  if (video.readyState < 2) {
    await new Promise<void>((resolve) => video.addEventListener('loadeddata', () => resolve(), { once: true }))
  }
}

export function describeCameraError(err: unknown): string {
  const name = err instanceof DOMException ? err.name : ''
  if (name === 'NotAllowedError') return 'Permissão da câmera negada. Libere o acesso à câmera no navegador e tente de novo.'
  if (name === 'NotFoundError') return 'Nenhuma câmera encontrada neste computador.'
  if (name === 'NotReadableError') return 'A câmera está em uso por outro programa.'
  return `Não foi possível abrir a câmera${err instanceof Error ? `: ${err.message}` : '.'}`
}

/** Mean luminance (0-255) of the current frame, from a 64x36 downscale. */
export class LumaProbe {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D | null

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = 64
    this.canvas.height = 36
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true })
  }

  measure(video: HTMLVideoElement): number | null {
    if (!this.ctx || video.videoWidth === 0) return null
    this.ctx.drawImage(video, 0, 0, this.canvas.width, this.canvas.height)
    const { data } = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height)
    let sum = 0
    for (let i = 0; i < data.length; i += 4) {
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
    }
    return sum / (data.length / 4)
  }
}
