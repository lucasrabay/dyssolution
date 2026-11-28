// Development page of the core pair, opened with `?check=1`. It turns the
// camera on, starts every registered estimator and shows what each produces,
// so the code ported from dysdetect can be checked in a browser, and by the
// end-to-end test, before the session screens exist.
//
// It is not part of the product. The short calibration here only proves that
// calibration frames reach the estimators; the real one (13 dots, then
// validation and the dot check) is CalibrationFlow. With `&session=1` the
// page shows the whole session instead: see SessionCheck.tsx.

import {
  attachStream,
  availableProviders,
  createProvider,
  describeCameraError,
  getFrameClock,
  openCamera,
  PROVIDER_LABELS,
  setTruthTarget,
  stopCamera,
  TEST_MODE,
  type AppGazeProvider,
  type ProviderId,
  type ProviderState,
} from '@dyssolution/gaze/browser'
import type { Point } from '@dyssolution/gaze'
import { useEffect, useRef, useState } from 'react'
import './estimatorCheck.css'
import './providers.ts'
import { SessionCheck } from './SessionCheck.tsx'

/** Dot timings of the prototype's calibration. Only the end of each dot counts, after the eye has landed. */
const DOT_MS = TEST_MODE ? 650 : 2000
const COLLECT_MS = TEST_MODE ? 420 : 800
/** Dot positions as fractions of the viewport: a 3 x 3 grid. */
const GRID = [0.1, 0.5, 0.9].flatMap((fy) => [0.1, 0.5, 0.9].map((fx) => ({ fx, fy })))

const STATE_TEXT: Record<ProviderState, string> = {
  idle: 'parado',
  loading: 'carregando…',
  running: 'funcionando',
  error: 'erro',
}

type Camera = 'off' | 'starting' | 'on' | 'error'
type Calibration = 'none' | 'running' | 'done'

interface Row {
  id: ProviderId
  state: ProviderState
  error: string | null
  face: boolean
  samples: number
  valid: number
  dropped: number
  calibrationSamples: number
}

interface Clock {
  mode: 'video-frame' | 'polling'
  delivered: number
  missed: number | null
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

/** `?check=1` opens the estimators on their own; `?check=1&session=1` the session and its record. */
export default function Check() {
  const session = new URLSearchParams(window.location.search).get('session') === '1'
  return session ? <SessionCheck /> : <EstimatorCheck />
}

function EstimatorCheck() {
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const providers = useRef<AppGazeProvider[]>([])
  const counts = useRef(new Map<ProviderId, { samples: number; valid: number }>())
  /** While set, every new sample tells its estimator "the eyes are on this point now". */
  const collecting = useRef<Point | null>(null)
  const runId = useRef(0)

  const [camera, setCamera] = useState<Camera>('off')
  const [cameraError, setCameraError] = useState('')
  const [rows, setRows] = useState<Row[]>([])
  const [clock, setClock] = useState<Clock | null>(null)
  const [calibration, setCalibration] = useState<Calibration>('none')
  const [dot, setDot] = useState<(Point & { key: number }) | null>(null)

  // Leaving the page stops the estimators and releases the camera.
  useEffect(
    () => () => {
      runId.current += 1
      collecting.current = null
      setTruthTarget(null)
      for (const provider of providers.current) provider.stop()
      providers.current = []
      if (stream.current) stopCamera(stream.current)
      stream.current = null
    },
    [],
  )

  // The estimators are not React state: read them a few times per second.
  useEffect(() => {
    if (camera !== 'on') return
    const refresh = () => {
      setRows(
        providers.current.map((provider) => ({
          id: provider.id,
          state: provider.getState(),
          error: provider.getError(),
          face: provider.getFaceBox() !== null,
          samples: counts.current.get(provider.id)?.samples ?? 0,
          valid: counts.current.get(provider.id)?.valid ?? 0,
          dropped: provider.getStats().framesDropped,
          calibrationSamples: provider.getCalibrationSamples(),
        })),
      )
      if (video.current) {
        const frameClock = getFrameClock(video.current)
        setClock({ mode: frameClock.getMode(), ...frameClock.getCounters() })
      }
    }
    refresh()
    const timer = window.setInterval(refresh, 250)
    return () => window.clearInterval(timer)
  }, [camera])

  async function start() {
    const element = video.current
    if (!element || camera === 'starting' || camera === 'on') return
    setCamera('starting')
    try {
      stream.current = await openCamera()
      await attachStream(element, stream.current)
    } catch (err) {
      setCameraError(describeCameraError(err))
      setCamera('error')
      return
    }
    providers.current = availableProviders().map(createProvider)
    for (const provider of providers.current) {
      const count = { samples: 0, valid: 0 }
      counts.current.set(provider.id, count)
      provider.onSample((sample) => {
        count.samples += 1
        if (sample.x !== null) count.valid += 1
        const target = collecting.current
        if (target) provider.addCalibrationPoint(target.x, target.y)
      })
      // A failure is shown through provider.getState(); the others go on.
      provider.start(element).catch(() => undefined)
    }
    setCamera('on')
  }

  async function calibrate() {
    const id = ++runId.current
    const alive = () => runId.current === id
    setCalibration('running')
    try {
      for (const [i, { fx, fy }] of GRID.entries()) {
        const point = { x: fx * window.innerWidth, y: fy * window.innerHeight }
        setDot({ ...point, key: i })
        setTruthTarget(point)
        await sleep(DOT_MS - COLLECT_MS)
        if (!alive()) return
        collecting.current = point
        await sleep(COLLECT_MS)
        collecting.current = null
        if (!alive()) return
      }
      for (const provider of providers.current) provider.fitCalibration()
      setCalibration('done')
    } finally {
      collecting.current = null
      setTruthTarget(null)
      setDot(null)
    }
  }

  const anyRunning = rows.some((row) => row.state === 'running')

  return (
    <main className="page check">
      <h1>Verificação dos estimadores</h1>
      <p className="lead">Página de desenvolvimento: câmera e estimadores de olhar.</p>
      <p className="notice">
        O vídeo é analisado neste navegador. Não é gravado nem enviado. Não é um instrumento de diagnóstico.
      </p>

      {/* The one video every estimator reads from. Never recorded. */}
      <video ref={video} className="processing-video" muted playsInline aria-hidden="true" />

      <div className="check-actions">
        <button type="button" onClick={start} disabled={camera === 'starting' || camera === 'on'}>
          Ativar câmera
        </button>
        <button type="button" onClick={calibrate} disabled={!anyRunning || calibration === 'running'}>
          Calibrar
        </button>
        {camera === 'starting' && <span>Abrindo a câmera…</span>}
        {camera === 'on' && <span data-testid="camera-on">Câmera ligada</span>}
        {camera === 'error' && <span role="alert">{cameraError}</span>}
        {calibration === 'done' && <span data-testid="calibration-done">Calibração concluída</span>}
      </div>

      {rows.length > 0 && (
        <table className="check-table">
          <thead>
            <tr>
              <th scope="col">Estimador</th>
              <th scope="col">Estado</th>
              <th scope="col">Rosto</th>
              <th scope="col">Amostras</th>
              <th scope="col">Válidas</th>
              <th scope="col">Quadros pulados</th>
              <th scope="col">Exemplos de calibração</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} data-testid={`provider-${row.id}`} data-state={row.state}>
                <th scope="row">{PROVIDER_LABELS[row.id]}</th>
                <td>{row.state === 'error' && row.error ? `erro: ${row.error}` : STATE_TEXT[row.state]}</td>
                <td data-testid={`face-${row.id}`}>{row.face ? 'sim' : 'não'}</td>
                <td data-testid={`samples-${row.id}`}>{row.samples}</td>
                <td data-testid={`valid-${row.id}`}>{row.valid}</td>
                <td>{row.dropped}</td>
                <td data-testid={`calibration-${row.id}`}>{row.calibrationSamples}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {clock && (
        <p className="check-clock" data-testid="frame-clock" data-mode={clock.mode}>
          Quadros da câmera: {clock.delivered} entregues
          {clock.missed === null ? ' (modo de consulta: quadros perdidos desconhecidos)' : `, ${clock.missed} perdidos`}
        </p>
      )}

      {dot && (
        <div className="check-stage" data-testid="calibration-stage">
          <div className="check-dot" key={dot.key} style={{ left: dot.x, top: dot.y, animationDuration: `${DOT_MS}ms` }} />
        </div>
      )}
    </main>
  )
}
