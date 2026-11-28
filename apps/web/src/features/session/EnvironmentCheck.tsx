// Camera and microphone check before calibration: live preview with a face
// oval (in memory only), light level, framing and distance from the face box
// the estimator reports, its effective frame rate, and a microphone level meter.

import { QUALITY_LIMITS } from '@dyssolution/gaze'
import {
  assessFraming,
  assessLight,
  type FaceBox,
  type Framing,
  type LightVerdict,
} from '@dyssolution/gaze/browser'
import { useEffect, useRef, useState } from 'react'
import { fill } from '../../i18n/index.tsx'
import { startVad, type Vad } from '../../lib/audio/vad.ts'
import { Button, Icon, Screen } from '../../ui/components.tsx'
import { activeEstimator, CameraError, currentStream, lightLevel, noteDistanceCm, simForced, startGaze } from './engine.ts'
import { useSessionStrings } from './strings.ts'
import type { EnvironmentCheckProps } from './types.ts'
import './session.css'

type CamState = { kind: 'off' } | { kind: 'starting' } | { kind: 'running' } | { kind: 'error'; error: CameraError['kind'] }
type MicState = 'off' | 'starting' | 'running' | 'error'

interface Live {
  faceSeen: boolean
  framing: Framing | null
  light: LightVerdict | null
  hz: number | null
  micDb: number | null
  micHeard: boolean
}

const EMPTY: Live = { faceSeen: false, framing: null, light: null, hz: null, micDb: null, micHeard: false }
/** Before this the rate is not judged: the tracker is still warming up. */
const RATE_SETTLE_MS = 2000
/** After this the "continue anyway" button appears. */
const ANYWAY_AFTER_MS = 10000

export function EnvironmentCheck(props: EnvironmentCheckProps) {
  if (simForced()) return <SimulatedEnvironment {...props} />
  return <RealEnvironment {...props} />
}

function SimulatedEnvironment({ needsCamera, needsMic, onDone }: EnvironmentCheckProps) {
  const s = useSessionStrings()
  return (
    <Screen title={needsCamera && needsMic ? s.envTitle : needsCamera ? s.envTitleCamera : s.envTitleMic} lead={s.calSimulated}>
      {needsCamera && <StillNote />}
      {needsCamera && <GlassesNote />}
      <Button
        onClick={() =>
          onDone({
            provenance: 'simulado', startedAt: new Date().toISOString(), durationMs: 0,
            cameraOk: needsCamera, effectiveHz: needsCamera ? 28 : null, lightOk: needsCamera ? true : null,
            faceCentered: needsCamera ? true : null, micOk: needsMic, micLevelDb: needsMic ? -30 : null,
          })
        }
      >
        {s.continue}
      </Button>
    </Screen>
  )
}

function RealEnvironment({ needsCamera, needsMic, onDone, onFallback, onUseCameraOnly }: EnvironmentCheckProps) {
  const s = useSessionStrings()
  const [cam, setCam] = useState<CamState>({ kind: needsCamera ? 'starting' : 'off' })
  const [mic, setMic] = useState<MicState>(needsMic ? 'starting' : 'off')
  const [live, setLive] = useState<Live>(EMPTY)
  const [elapsed, setElapsed] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const videoRef = useRef<HTMLVideoElement>(null)
  const lastFace = useRef<FaceBox | null>(null)
  const lastFaceAt = useRef(-Infinity)
  const vadRef = useRef<Vad | null>(null)
  const micPeak = useRef<number | null>(null)
  const heard = useRef(false)
  const started = useRef({ wall: new Date().toISOString(), t: performance.now() })
  const camRunningAt = useRef<number | null>(null)

  // Camera + face tracker.
  useEffect(() => {
    if (!needsCamera) return
    let cancelled = false
    let unsubscribe: (() => void) | null = null
    setCam({ kind: 'starting' })
    startGaze()
      .then((est) => {
        if (cancelled) return
        camRunningAt.current = performance.now()
        unsubscribe = est.onSample((sample) => {
          const face = est.faceBox()
          if (!face) return
          lastFace.current = face
          lastFaceAt.current = sample.t
        })
        setCam({ kind: 'running' })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setCam({ kind: 'error', error: err instanceof CameraError ? err.kind : 'other' })
      })
    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [needsCamera, attempt])

  // Preview: a second <video> on the shared stream, never captured.
  useEffect(() => {
    const v = videoRef.current
    const stream = currentStream()
    if (cam.kind !== 'running' || !v || !stream) return
    v.srcObject = stream
    void v.play().catch(() => undefined)
    return () => {
      v.srcObject = null
    }
  }, [cam.kind])

  // Microphone level (voice-activity detector, in memory only).
  useEffect(() => {
    if (!needsMic) return
    let cancelled = false
    setMic('starting')
    startVad()
      .then((vad) => {
        if (cancelled) return vad.stop()
        vadRef.current = vad
        vad.onChange((speaking) => {
          if (speaking) heard.current = true
        })
        setMic('running')
      })
      .catch(() => {
        if (!cancelled) setMic('error')
      })
    return () => {
      cancelled = true
      vadRef.current?.stop()
      vadRef.current = null
    }
  }, [needsMic, attempt])

  // Poll the live readings a few times a second.
  useEffect(() => {
    const id = setInterval(() => {
      const now = performance.now()
      setElapsed(now - started.current.t)
      const est = activeEstimator()
      const face = lastFace.current
      const faceSeen = now - lastFaceAt.current < 1000
      const framing = faceSeen && face ? assessFraming(face) : null
      if (framing) noteDistanceCm(framing.distanceCm)
      const db = vadRef.current?.level() ?? null
      if (db !== null && heard.current) micPeak.current = Math.max(micPeak.current ?? -100, db)
      const settled = camRunningAt.current !== null && now - camRunningAt.current > RATE_SETTLE_MS
      setLive({
        faceSeen,
        framing,
        light: est ? assessLight(lightLevel()) : null,
        hz: settled && est ? est.effectiveHz() : null,
        micDb: db,
        micHeard: heard.current || (vadRef.current?.speaking() ?? false),
      })
    }, 200)
    return () => clearInterval(id)
  }, [])

  const camOk = !needsCamera || (cam.kind === 'running' && live.faceSeen)
  const centered = live.framing?.centered ?? false
  const distOk = live.framing?.distance === 'ok'
  const lightOk = live.light === 'ok'
  // The limit a reading is held to at the end: below it gaze gives no result,
  // so it is better said here, before anyone reads.
  const hzOk = live.hz !== null && live.hz >= QUALITY_LIMITS.minSamplesPerSecond
  const micOk = !needsMic || (mic === 'running' && live.micHeard)
  const ready = needsCamera ? camOk && centered && distOk && lightOk && hzOk && micOk : micOk

  const coach = (() => {
    if (needsCamera && cam.kind === 'running') {
      if (!live.faceSeen) return s.coachNoFace
      if (live.light === 'escuro') return s.coachDark
      if (live.light === 'claro') return s.coachBright
      if (live.framing?.distance === 'perto') return s.coachNear
      if (live.framing?.distance === 'longe') return s.coachFar
      if (!centered) return s.coachCenter
      if (live.hz !== null && !hzOk) return s.coachSlow
    }
    if (needsMic && mic === 'running' && !live.micHeard) return s.coachMic
    return ready ? s.coachAllGood : null
  })()

  const finish = () => {
    const vad = vadRef.current
    onDone({
      provenance: 'real',
      startedAt: started.current.wall,
      durationMs: performance.now() - started.current.t,
      cameraOk: needsCamera && cam.kind === 'running',
      effectiveHz: needsCamera ? live.hz : null,
      lightOk: needsCamera ? lightOk : null,
      faceCentered: needsCamera ? centered : null,
      micOk: needsMic && mic === 'running' && live.micHeard,
      micLevelDb: micPeak.current ?? vad?.level() ?? null,
    })
  }

  if (cam.kind === 'error') {
    const title = { denied: s.camDenied, 'no-device': s.camNoDevice, 'in-use': s.camInUse, unsupported: s.camOther, other: s.camOther }[cam.error]
    return (
      <Screen
        title={title}
        lead={s.camDeniedHelp}
        actions={
          <>
            <Button onClick={() => onFallback(needsMic && mic !== 'error' ? 'voz' : 'toque')}>
              {needsMic && mic !== 'error' ? s.useVoiceOnly : s.useTouchOnly}
            </Button>
            <Button variant="secondary" onClick={() => setAttempt((a) => a + 1)}>{s.retry}</Button>
          </>
        }
      />
    )
  }
  if (mic === 'error' && (!needsCamera || cam.kind === 'running')) {
    return (
      <Screen
        title={s.micDenied}
        lead={s.micDeniedHelp}
        actions={
          <>
            {needsCamera && onUseCameraOnly ? (
              <Button onClick={onUseCameraOnly}>{s.useCameraOnly}</Button>
            ) : (
              <Button onClick={() => onFallback('toque')}>{s.useTouchOnly}</Button>
            )}
            <Button variant="secondary" onClick={() => setAttempt((a) => a + 1)}>{s.retry}</Button>
          </>
        }
      />
    )
  }

  const meter = live.micDb === null ? 0 : Math.max(0, Math.min(1, (live.micDb + 70) / 55))

  /** `meter`: a live level bar drawn inside the row (the microphone's), so it is not read as a progress bar. */
  const rows: { label: string; value: string; ok: boolean | null; meter?: number }[] = []
  if (needsCamera) {
    rows.push({
      label: s.rowFace,
      value: !live.faceSeen ? s.valueFaceNone : centered ? s.valueFaceOk : s.valueFaceOff,
      ok: cam.kind === 'running' ? live.faceSeen && centered : null,
    })
    const d = live.framing
    rows.push({
      label: s.rowDistance,
      value: !d ? '—' : d.distance === 'perto' ? s.valueNear : d.distance === 'longe' ? s.valueFar : fill(s.valueDistOk, { cm: Math.round(d.distanceCm ?? 60) }),
      ok: d ? distOk : null,
    })
    rows.push({
      label: s.rowLight,
      value: live.light === null ? s.valueMeasuring : live.light === 'escuro' ? s.valueDark : live.light === 'claro' ? s.valueBright : s.valueLightOk,
      ok: live.light === null ? null : lightOk,
    })
    rows.push({
      label: s.rowRate,
      value: live.hz === null ? s.valueMeasuring : fill(s.valueHz, { hz: Math.round(live.hz) }),
      ok: live.hz === null ? null : hzOk,
    })
  }
  if (needsMic) {
    rows.push({
      label: s.rowMic,
      value: mic !== 'running' ? s.valueMeasuring : live.micHeard ? s.valueMicOk : s.valueMicWaiting,
      ok: mic === 'running' ? live.micHeard : null,
      meter,
    })
  }

  return (
    <Screen
      title={needsCamera && needsMic ? s.envTitle : needsCamera ? s.envTitleCamera : s.envTitleMic}
      lead={needsCamera ? s.envLead : s.envLeadMic}
      actions={
        <>
          <Button onClick={finish} disabled={!ready}>{s.continue}</Button>
          {!ready && elapsed > ANYWAY_AFTER_MS && (
            <Button variant="ghost" onClick={finish}>{s.continueAnyway}</Button>
          )}
          {/* Background voices would be taken for the reader's: drop the microphone, keep the gaze. */}
          {needsCamera && needsMic && cam.kind === 'running' && onUseCameraOnly && (
            <Button variant="ghost" onClick={onUseCameraOnly}>{s.noisyRoom}</Button>
          )}
        </>
      }
    >
      {needsCamera && <StillNote />}
      {needsCamera && <GlassesNote />}
      <div className={`sess-env ${needsCamera ? '' : 'sess-env--mic'}`}>
        {needsCamera && (
          <figure className="sess-preview" aria-label={s.previewLabel}>
            <video ref={videoRef} className="sess-preview-video" muted playsInline aria-hidden="true" />
            <svg className="sess-preview-oval" viewBox="0 0 100 75" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <mask id="sess-oval-mask">
                  <rect width="100" height="75" fill="white" />
                  <ellipse cx="50" cy="35" rx="17" ry="26" fill="black" />
                </mask>
              </defs>
              <rect width="100" height="75" className="sess-preview-dim" mask="url(#sess-oval-mask)" />
              <ellipse cx="50" cy="35" rx="17" ry="26" className={`sess-preview-ring ${live.faceSeen && centered && distOk ? 'is-ok' : ''}`} />
            </svg>
            {cam.kind === 'starting' && <figcaption className="sess-preview-status">{s.envStarting}</figcaption>}
          </figure>
        )}
        <div className="sess-env-side">
          <ul className="sess-checks">
            {rows.map((r) => (
              <li key={r.label} className={`sess-check ${r.meter !== undefined ? 'sess-check--meter' : ''}`} data-ok={r.ok === null ? 'pending' : r.ok ? 'yes' : 'no'}>
                <span className="sess-check-dot" aria-hidden="true" />
                <span className="sess-check-label">{r.label}</span>
                <span className="sess-check-value">{r.value}</span>
                {r.meter !== undefined && (
                  <div className="sess-meter sess-check-meter" role="meter" aria-label={r.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(r.meter * 100)}>
                    <div className="sess-meter-fill" style={{ transform: `scaleX(${r.meter})` }} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p className="sess-coach" role="status" aria-live="polite">{coach ?? ' '}</p>
        </div>
      </div>
    </Screen>
  )
}

/**
 * The camera follows the eyes through a model fitted while the head was in one
 * place: moving the head afterwards shifts every gaze estimate. In the
 * prototype's real sessions, a head movement was what broke a reading
 * (research/findings/prototype-sessions.md). So the reader is told plainly,
 * where they place their face, to keep still for the whole test.
 */
function StillNote() {
  const s = useSessionStrings()
  return (
    <div className="sess-still" role="note">
      <Icon name="info" size={28} className="sess-still-icon" />
      <div>
        <p className="sess-still-title">{s.stillTitle}</p>
        <p className="sess-still-body">{s.stillBody}</p>
      </div>
    </div>
  )
}

/**
 * Glasses make the webcam's gaze estimate worse (research/findings/D-E-test-text.md,
 * R78), but someone who needs them to read reads slower and with more
 * fixations without them, which the result would take for difficulty (R30,
 * R83). So only readers who read comfortably without glasses are asked to take
 * them off. Whether glasses were worn is asked in the questionnaire.
 */
function GlassesNote() {
  const s = useSessionStrings()
  return (
    <div className="sess-glasses" role="note">
      <Icon name="person" size={22} className="sess-glasses-icon" />
      <p>
        <strong>{s.glassesTitle}.</strong> {s.glassesBody}
      </p>
    </div>
  )
}
