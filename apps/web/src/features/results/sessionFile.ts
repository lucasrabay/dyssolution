// The data of one session as a file on the computer it ran on, so that the
// sessions of the hackathon are not lost when the tab closes. See
// docs/decisions/0008-save-session-data-to-a-file.md.
//
// What goes in: the assessment record the result screen is built from, the
// session contract's record, and what the browser says about the computer.
// Measures only. No video, no audio, no raw gaze samples, no name: the same
// rule as the records themselves (docs/privacy.md). Nothing is sent anywhere;
// the browser writes the file to its downloads folder.
//
// It is saved by itself only while developing (`npm run dev`), or with
// `?save=1`. A deployed build does not save unless asked.

import { ASSUMED_SCREEN, CONTRACT_VERSION, type SessionRecord } from '@dyssolution/gaze'
import type { AssessmentRecord } from '../assessment/types.ts'
import { sessionRecord, type CalibrationFailure } from '../session/index.ts'

/** Set by Vite at build time (vite.config.ts); absent under the unit tests. */
declare const __APP_COMMIT__: string | undefined

export const SESSION_FILE_FORMAT = 'dyssolution.session-file/1'

/** What the browser reports about the computer. Nothing here identifies a person. */
export interface DeviceInfo {
  userAgent: string
  /** Screen and window sizes in CSS px, and how many device px one is. */
  screenPx: { width: number; height: number }
  viewportPx: { width: number; height: number }
  devicePixelRatio: number
  fullscreen: boolean
  /** Processor threads and approximate memory in GB, where the browser tells. */
  hardwareConcurrency: number | null
  deviceMemoryGb: number | null
  /** The graphics hardware as WebGL names it; a software renderer here explains a low frame rate. */
  webglRenderer: string | null
}

export interface SessionFile {
  format: typeof SESSION_FILE_FORMAT
  /** ISO 8601 time the file was written. */
  savedAt: string
  app: {
    /** Git commit the app was built from, or 'unknown'. */
    commit: string
    contractVersion: number
  }
  /** Free text the operator may add by hand after saving: the monitor's size, glasses, anything unusual. */
  note: string
  /**
   * 'short' for a session opened with `?short=1`: one text aloud and one
   * silent, each cut to its first screens (texts/short.ts). Such a session
   * shows whether the measuring works on a computer; its reading speeds are
   * not comparable with a full session's.
   */
  sessionLength: 'full' | 'short'
  /** What the session used where nothing was measured. A record's `screen` has null there. */
  assumedScreen: { widthCm: number; distanceCm: number }
  /** The session contract's record: the dot check, the screen, every reading. Null when no session ran. */
  session: SessionRecord | null
  /** What the result screen was built from: the setup and each step's result. */
  assessment: AssessmentRecord
  device: DeviceInfo
  /** Calibration rounds that failed in this assessment, as measured (test log T19). Empty when none did. */
  calibrationFailures: CalibrationFailure[]
}

/** Failed calibration rounds by assessment start time, until the session file is written. */
const failedRounds = new Map<string, CalibrationFailure[]>()

/** The failed calibration rounds noted for an assessment. */
export function calibrationFailuresOf(assessment: AssessmentRecord): CalibrationFailure[] {
  return failedRounds.get(assessment.startedAt) ?? []
}

/** The file's content. Pure: everything it needs is passed in. */
export function buildSessionFile(
  assessment: AssessmentRecord,
  session: SessionRecord | null,
  device: DeviceInfo,
  now: Date,
  sessionLength: SessionFile['sessionLength'] = 'full',
  calibrationFailures: CalibrationFailure[] = [],
): SessionFile {
  return {
    format: SESSION_FILE_FORMAT,
    savedAt: now.toISOString(),
    app: { commit: typeof __APP_COMMIT__ === 'string' ? __APP_COMMIT__ : 'unknown', contractVersion: CONTRACT_VERSION },
    note: '',
    sessionLength,
    assumedScreen: { ...ASSUMED_SCREEN },
    // A session record left over from an earlier assessment is not this one's.
    session: session && session.startedAt >= assessment.startedAt ? session : null,
    assessment,
    device,
    calibrationFailures,
  }
}

/** `dyssolution-sessao-2026-11-28-14-05-09.json`, from the time the assessment started. */
export function sessionFileName(assessment: AssessmentRecord): string {
  const stamp = assessment.startedAt.slice(0, 19).replace(/[T:]/g, '-')
  return `dyssolution-sessao-${stamp}.json`
}

/** True when every step's result is simulated: a demo record or a `?sim=1` run. */
export function isSimulated(assessment: AssessmentRecord): boolean {
  const modules = Object.values(assessment.modules)
  return modules.length > 0 && modules.every((m) => m.provenance === 'simulado')
}

/**
 * Whether a finished session saves itself. While developing it does, except
 * for simulated records, which are nobody's session. `?save=1` saves anything,
 * in any build; `?save=0` never does.
 */
export function shouldAutoSave(search: string, dev: boolean, assessment: AssessmentRecord): boolean {
  const flag = new URLSearchParams(search).get('save')
  if (flag === '0') return false
  if (flag === '1') return true
  return dev && !isSimulated(assessment)
}

/** Whether the screen offers the file at all (the button). */
export function canSave(search: string, dev: boolean): boolean {
  const flag = new URLSearchParams(search).get('save')
  return flag !== '0' && (dev || flag === '1')
}

function webglRenderer(): string | null {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return null
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return renderer
  } catch {
    return null
  }
}

/** What the browser says about this computer, read now. */
export function deviceInfo(): DeviceInfo {
  const nav = navigator as Navigator & { deviceMemory?: number }
  return {
    userAgent: nav.userAgent,
    screenPx: { width: window.screen.width, height: window.screen.height },
    viewportPx: { width: window.innerWidth, height: window.innerHeight },
    devicePixelRatio: window.devicePixelRatio,
    fullscreen: document.fullscreenElement !== null,
    hardwareConcurrency: nav.hardwareConcurrency ?? null,
    deviceMemoryGb: nav.deviceMemory ?? null,
    webglRenderer: webglRenderer(),
  }
}

/** Hands the file to the browser as a download. */
export function downloadSessionFile(file: SessionFile, name: string): void {
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/**
 * Both calibration rounds failed: keep what they measured, and, where a
 * finished session would save itself, save the file now. The session may stop
 * here, and then nothing else would be kept (test log T19). Named
 * `…-calibracao.json` so it is not taken for a finished session.
 */
export function saveCalibrationFailure(assessment: AssessmentRecord, rounds: CalibrationFailure[]): void {
  failedRounds.set(assessment.startedAt, rounds)
  if (!shouldAutoSave(window.location.search, import.meta.env.DEV, assessment)) return
  const file = buildSessionFile(assessment, sessionRecord(), deviceInfo(), new Date(), 'full', rounds)
  downloadSessionFile(file, sessionFileName(assessment).replace(/\.json$/, '-calibracao.json'))
}
