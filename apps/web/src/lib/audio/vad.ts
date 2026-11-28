// On-device voice-activity detection on the microphone stream: an energy
// threshold that adapts to the room's noise floor. Audio is analysed in memory
// and never recorded or sent.

export interface VoiceSegment { startMs: number; endMs: number }

export interface VadOptions {
  /** dB above the noise floor that counts as voice. Default 12. */
  marginDb?: number
  /** Voice shorter than this is ignored (clicks). Default 80 ms. */
  minVoiceMs?: number
  /** Silence shorter than this does not end a segment. Default 180 ms. */
  hangoverMs?: number
}

export interface Vad {
  /** Current level in dBFS, for a meter. */
  level: () => number
  speaking: () => boolean
  /** Segments so far, ms since start(). */
  segments: () => VoiceSegment[]
  onChange: (cb: (speaking: boolean, tMs: number) => void) => void
  stop: () => void
}

export async function startVad(opts: VadOptions = {}, stream?: MediaStream): Promise<Vad> {
  const marginDb = opts.marginDb ?? 12
  const minVoiceMs = opts.minVoiceMs ?? 80
  const hangoverMs = opts.hangoverMs ?? 180
  const media = stream ?? (await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }))
  const ctx = new AudioContext()
  const src = ctx.createMediaStreamSource(media)
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 1024
  src.connect(analyser)
  const buf = new Float32Array(analyser.fftSize)
  const t0 = performance.now()
  let floor = -60
  let db = -100
  let speaking = false
  let voiceSince = 0
  let silentSince = 0
  const segs: VoiceSegment[] = []
  const listeners: ((s: boolean, t: number) => void)[] = []
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(buf)
    let sum = 0
    for (const v of buf) sum += v * v
    db = 10 * Math.log10(sum / buf.length + 1e-12)
    const t = performance.now() - t0
    if (!speaking) floor = Math.min(-20, floor * 0.98 + db * 0.02)
    const loud = db > floor + marginDb
    if (loud) {
      silentSince = 0
      if (!speaking) {
        if (!voiceSince) voiceSince = t
        if (t - voiceSince >= minVoiceMs) {
          speaking = true
          segs.push({ startMs: voiceSince, endMs: t })
          listeners.forEach((l) => l(true, voiceSince))
        }
      } else segs[segs.length - 1].endMs = t
    } else {
      voiceSince = 0
      if (speaking) {
        if (!silentSince) silentSince = t
        if (t - silentSince >= hangoverMs) {
          speaking = false
          listeners.forEach((l) => l(false, segs[segs.length - 1].endMs))
        }
      }
    }
  }, 20)
  return {
    level: () => db,
    speaking: () => speaking,
    segments: () => segs.slice(),
    onChange: (cb) => listeners.push(cb),
    stop: () => {
      clearInterval(timer)
      void ctx.close()
      if (!stream) media.getTracks().forEach((tr) => tr.stop())
    },
  }
}
