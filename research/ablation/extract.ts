// The ETDD70 degradation experiment ("the ablation"), extraction half.
//
// For every child's reading of the meaningful text (task T4), the lab gaze is
// degraded to webcam-like quality under each condition below and run through
// the pipeline we ship: analyzeRecording and gazeResult from
// @dyssolution/gaze. Nothing of fixation detection, line assignment, the
// measures or the "not measurable" limits is reimplemented here; this file
// only reads the data, degrades it and writes rows.
//
//   node research/ablation/extract.ts [--data DIR] [--out DIR] [--seeds N] [--only ID,ID]
//
// The rows are data about real children: they are written under
// research/sessions/ (ignored by git) and must never be committed.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import {
  analyzeRecording,
  angularDistanceDeg,
  DEFAULT_PIPELINE,
  degToPx,
  gazeResult,
  QUALITY_LIMITS,
  wordsPerMinute,
  type GazeSample,
  type LineBox,
  type PipelineParams,
  type QualityLimits,
  type RecordingAnalysis,
  type ScreenGeometry,
} from '@dyssolution/gaze'

// ---------------------------------------------------------------- arguments

const { values: args } = parseArgs({
  options: {
    data: { type: 'string', default: 'research/sessions/etdd70/x' },
    labels: { type: 'string', default: 'research/sessions/etdd70/raw/dyslexia_class_label.csv' },
    out: { type: 'string', default: 'research/sessions/etdd70/ablation' },
    seeds: { type: 'string', default: '20' },
    only: { type: 'string' },
  },
})
const DATA = resolve(args.data)
const OUT = resolve(args.out)
const SEEDS = Number(args.seeds)

// ---------------------------------------------------------------- geometry

/** Pixels per degree on the ETDD70 screen, from the authors' code (properties.json). */
const PX_PER_DEG = 37.1168
const SCREEN_WIDTH_PX = 1680
const DISTANCE_CM = 60
/**
 * Physical width that makes the package's degToPx give PX_PER_DEG for one
 * degree at DISTANCE_CM. Only the ratio matters; 60 cm is the distance the
 * dataset finding infers, and the width that comes out (about 47 cm) fits a
 * 22-inch 16:10 monitor.
 */
const GEOMETRY: ScreenGeometry = {
  screenWidthPx: SCREEN_WIDTH_PX,
  distanceCm: DISTANCE_CM,
  screenWidthCm: (SCREEN_WIDTH_PX * 2 * DISTANCE_CM * Math.tan(Math.PI / 360)) / PX_PER_DEG,
}
const pxPerDeg = degToPx(1, GEOMETRY)
if (Math.abs(pxPerDeg - PX_PER_DEG) > 0.01) throw new Error(`geometry gives ${pxPerDeg} px/deg`)
const SCREEN_CENTER = { x: SCREEN_WIDTH_PX / 2, y: 1050 / 2 }

// ---------------------------------------------------------------- conditions

/**
 * One way of degrading the lab recording. The three knobs are independent:
 *
 *   rateHz      the gaze is resampled to this many samples per second, by time:
 *               sample k is the lab sample nearest to t0 + k/rate (the lab
 *               samples are 4 ms apart, so it is at most 2 ms off). A lab
 *               sample that was track loss stays an invalid sample. null keeps
 *               the 250 Hz recording as it is.
 *   noiseDeg    white Gaussian noise added to every sample, independent from
 *               sample to sample, vertical SD 1.5 times the horizontal. The
 *               value is the RMS sample-to-sample angular distance it produces
 *               (RMS-S2S, the precision measure of analysis/calibration.ts),
 *               so 0.4 and 2 are the two estimators of prototype session 3.
 *               Per-axis SD: horizontal noiseDeg / sqrt(2 * (1 + 1.5^2)),
 *               vertical 1.5 times that.
 *   driftDeg    a slow offset that grows linearly in time from 0 at the first
 *               sample to driftDeg at the last, in a direction drawn at random
 *               for each seed (uniform over the circle). This is the "2 to 4
 *               degrees of error" of a webcam, which is mostly offset, not
 *               jitter; prototype session 3 drifted vertically by several
 *               degrees over two minutes.
 *
 * The random parts (noise, drift direction) depend on the seed. Conditions with
 * neither are deterministic and run once.
 */
interface Condition {
  id: string
  rateHz: number | null
  noiseDeg: number
  driftDeg: number
  /** Pipeline variants to run on this condition, by name. */
  pipelines: (keyof typeof PIPELINES)[]
  /** Limit sets to judge the result by, by name. */
  limits: (keyof typeof LIMITS)[]
}

const PIPELINES = {
  default: DEFAULT_PIPELINE,
  // Pull request #25 added endGraceMs (the eyes leaving the text). 0 turns it off.
  noExitGrace: { ...DEFAULT_PIPELINE, sweep: { ...DEFAULT_PIPELINE.sweep, endGraceMs: 0 } },
} satisfies Record<string, PipelineParams>

const LIMITS = {
  default: QUALITY_LIMITS,
  // The one limit relaxed: what would survive at 15 per second.
  anyRate: { ...QUALITY_LIMITS, minSamplesPerSecond: 0 },
} satisfies Record<string, QualityLimits>

const CONDITIONS: Condition[] = [
  { id: 'clean250', rateHz: null, noiseDeg: 0, driftDeg: 0, pipelines: ['default', 'noExitGrace'], limits: ['default'] },
  { id: 'r30', rateHz: 30, noiseDeg: 0, driftDeg: 0, pipelines: ['default', 'noExitGrace'], limits: ['default'] },
  { id: 'r30_n0.4', rateHz: 30, noiseDeg: 0.4, driftDeg: 0, pipelines: ['default'], limits: ['default'] },
  { id: 'r30_n2', rateHz: 30, noiseDeg: 2, driftDeg: 0, pipelines: ['default'], limits: ['default'] },
  { id: 'r30_n0.4_d2', rateHz: 30, noiseDeg: 0.4, driftDeg: 2, pipelines: ['default'], limits: ['default'] },
  { id: 'r30_n0.4_d4', rateHz: 30, noiseDeg: 0.4, driftDeg: 4, pipelines: ['default'], limits: ['default'] },
  { id: 'r30_n2_d2', rateHz: 30, noiseDeg: 2, driftDeg: 2, pipelines: ['default'], limits: ['default'] },
  { id: 'r30_n2_d4', rateHz: 30, noiseDeg: 2, driftDeg: 4, pipelines: ['default'], limits: ['default'] },
  { id: 'r15_n0.4', rateHz: 15, noiseDeg: 0.4, driftDeg: 0, pipelines: ['default'], limits: ['default', 'anyRate'] },
]

// ---------------------------------------------------------------- random numbers

/** mulberry32: small, seedable, good enough for noise. */
function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(next: () => number): () => number {
  return () => {
    const u = 1 - next()
    const v = next()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
}

/** A seed for each (child, condition, seed index), so a run can be repeated for one child alone. */
function seedOf(subject: number, condition: string, seed: number): number {
  let h = 2166136261
  for (const c of `${subject}|${condition}|${seed}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

// ---------------------------------------------------------------- data

function readCsv(path: string): Record<string, string>[] {
  const text = readFileSync(path, 'utf8').replace(/^\uFEFF/, '')
  const rows: string[][] = []
  // Quoted fields occur in the ROI file (words with a comma).
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      field = ''
      if (row.length > 1 || row[0] !== '') rows.push(row)
      row = []
    } else field += c
  }
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  const [header, ...body] = rows
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])))
}

/** Line boxes of the meaningful text, in screen pixels, top to bottom. */
function loadLines(): { lines: LineBox[]; words: number } {
  const rois = readCsv(join(DATA, 'rois', 'Meaningful_Text_rois.csv'))
  const lines = rois
    .filter((r) => r.kind === 'line')
    .map((r) => {
      const left = Number(r.x)
      const top = Number(r.y)
      return { left, top, right: left + Number(r.width), bottom: top + Number(r.height), line: Number(r.line) }
    })
    .sort((a, b) => a.line - b.line)
    .map((b, index) => ({ index, left: b.left, top: b.top, right: b.right, bottom: b.bottom, centerY: (b.top + b.bottom) / 2 }))
  const words = rois.filter((r) => r.kind === 'sub-line').length
  return { lines, words }
}

interface LabSample {
  /** ms from the first sample */
  t: number
  x: number | null
  y: number | null
}

/**
 * The raw binocular recording, both eyes averaged. An eye coded 0,0 is track
 * loss; when one eye is lost the other is used alone (0.4% of task 4 samples),
 * and when both are, the sample is invalid.
 */
function loadRaw(subject: number): { samples: LabSample[]; t0Us: number } {
  const text = readFileSync(join(DATA, 'data', `Subject_${subject}_T4_Meaningful_Text_raw.csv`), 'utf8')
  const lines = text.split(/\r?\n/)
  const header = lines[0].split(',')
  const col = (name: string) => header.indexOf(name)
  const [ct, cxl, cyl, cxr, cyr] = ['time', 'gaze_x_left', 'gaze_y_left', 'gaze_x_right', 'gaze_y_right'].map(col)
  const samples: LabSample[] = []
  let t0Us = NaN
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === '') continue
    const f = lines[i].split(',')
    const tUs = Number(f[ct])
    if (Number.isNaN(t0Us)) t0Us = tUs
    const eyes: [number, number][] = []
    const xl = Number(f[cxl]), yl = Number(f[cyl]), xr = Number(f[cxr]), yr = Number(f[cyr])
    if (!(xl === 0 && yl === 0)) eyes.push([xl, yl])
    if (!(xr === 0 && yr === 0)) eyes.push([xr, yr])
    const x = eyes.length > 0 ? eyes.reduce((s, e) => s + e[0], 0) / eyes.length : null
    const y = eyes.length > 0 ? eyes.reduce((s, e) => s + e[1], 0) / eyes.length : null
    samples.push({ t: (tUs - t0Us) / 1000, x, y })
  }
  return { samples, t0Us }
}

/** The shipped fixations with the authors' line, for the agreement check only. Times in ms from the first raw sample. */
function loadShippedFixations(subject: number, t0Us: number): { tStart: number; tEnd: number; line: number | null }[] {
  return readCsv(join(DATA, 'data', `Subject_${subject}_T4_Meaningful_Text_fixations.csv`)).map((r) => {
    const m = /line_(\d+)/.exec(r.aoi_line)
    return {
      tStart: Number(r.start_ms) - t0Us / 1000,
      tEnd: Number(r.end_ms) - t0Us / 1000,
      line: m ? Number(m[1]) - 1 : null,
    }
  })
}

// ---------------------------------------------------------------- degradation

function resample(samples: readonly LabSample[], rateHz: number): LabSample[] {
  const out: LabSample[] = []
  const end = samples[samples.length - 1].t
  const step = 1000 / rateHz
  let j = 0
  for (let k = 0; k * step <= end; k++) {
    const t = k * step
    while (j + 1 < samples.length && Math.abs(samples[j + 1].t - t) <= Math.abs(samples[j].t - t)) j++
    out.push({ t, x: samples[j].x, y: samples[j].y })
  }
  return out
}

const V_TO_H = 1.5

function degrade(lab: readonly LabSample[], c: Condition, seed: number): GazeSample[] {
  const base = c.rateHz === null ? lab : resample(lab, c.rateHz)
  if (c.noiseDeg === 0 && c.driftDeg === 0) return base.map((s) => ({ ...s }))
  const g = gaussian(rng(seed))
  const sdX = degToPx(c.noiseDeg / Math.sqrt(2 * (1 + V_TO_H * V_TO_H)), GEOMETRY)
  const sdY = V_TO_H * sdX
  const angle = 2 * Math.PI * rng(seed ^ 0x9e3779b9)()
  const driftPx = degToPx(c.driftDeg, GEOMETRY)
  const duration = base[base.length - 1].t - base[0].t
  return base.map((s) => {
    // Draw for every sample, valid or not, so the noise of a sample does not depend on track loss elsewhere.
    const nx = g() * sdX
    const ny = g() * sdY
    if (s.x === null || s.y === null) return { t: s.t, x: null, y: null }
    const f = duration > 0 ? (s.t - base[0].t) / duration : 0
    return {
      t: s.t,
      x: s.x + nx + f * driftPx * Math.cos(angle),
      y: s.y + ny + f * driftPx * Math.sin(angle),
    }
  })
}

/** RMS-S2S of a noise-only series on a fixed point, with the package's angle: checks that noiseDeg means what it says. */
function checkNoiseScale(): Record<string, number> {
  const out: Record<string, number> = {}
  for (const noiseDeg of [0.4, 2]) {
    const still: LabSample[] = Array.from({ length: 30_000 }, (_, i) => ({ t: i * 4, x: SCREEN_CENTER.x, y: SCREEN_CENTER.y }))
    const noisy = degrade(still, { id: 'check', rateHz: 30, noiseDeg, driftDeg: 0, pipelines: [], limits: [] }, 1)
    let ss = 0
    let n = 0
    for (let i = 1; i < noisy.length; i++) {
      const a = noisy[i - 1], b = noisy[i]
      const d = angularDistanceDeg({ x: a.x!, y: a.y! }, { x: b.x!, y: b.y! }, GEOMETRY, SCREEN_CENTER)
      ss += d * d
      n++
    }
    out[`rmsS2S_${noiseDeg}`] = Math.sqrt(ss / n)
  }
  return out
}

// ---------------------------------------------------------------- agreement with aoi_line

/**
 * Of our fixations that got a line and fall (by their midpoint) inside a
 * shipped fixation that has an aoi_line, the share given the same line.
 */
function aoiAgreement(lines: readonly (number | null)[], analysis: RecordingAnalysis, shipped: ReturnType<typeof loadShippedFixations>) {
  let matched = 0
  let agree = 0
  let j = 0
  analysis.fixations.forEach((f, i) => {
    const line = lines[i]
    if (line === null) return
    const mid = (f.tStart + f.tEnd) / 2
    while (j < shipped.length && shipped[j].tEnd < mid) j++
    const s = shipped[j]
    if (!s || s.tStart > mid || s.line === null) return
    matched++
    if (s.line === line) agree++
  })
  return { matched, agree }
}

// ---------------------------------------------------------------- run

const MEASURE_COLUMNS = ['fixationCount', 'meanFixationMs', 'meanLineStartFixationMs', 'regressionCount'] as const

function main() {
  const { lines, words } = loadLines()
  if (lines.length !== 7 || words !== 100) throw new Error(`expected 7 lines and 100 words, got ${lines.length} and ${words}`)
  const labels = new Map(readCsv(resolve(args.labels)).map((r) => [Number(r.subject_id), Number(r.class_id)]))
  const subjects = readdirSync(join(DATA, 'data'))
    .map((f) => /^Subject_(\d+)_T4_Meaningful_Text_raw\.csv$/.exec(f))
    .filter((m) => m !== null)
    .map((m) => Number(m[1]))
    .filter((id) => !args.only || args.only.split(',').map(Number).includes(id))
    .sort((a, b) => a - b)

  const header = [
    'subject', 'label', 'condition', 'rateHz', 'noiseDeg', 'driftDeg', 'seed', 'pipeline', 'limits',
    'totalReadingMs', 'wordsPerMinute',
    'status', 'reasons',
    ...MEASURE_COLUMNS,
    ...lines.map((_, i) => `lineDwellMs_${i + 1}`),
    'samplesPerSecond', 'validSamplePct', 'accuracyDeg', 'lineChangesDetected', 'lineChangesExpected',
    // Diagnostics beyond the record, from the same analysis.
    'sweepsDetected', 'exitSweep', 'exitSweepEndMs', 'pipelineFixations', 'lastSampleMs',
    'aoiMatchedSweeps', 'aoiAgreeSweeps', 'aoiMatchedHeight', 'aoiAgreeHeight',
  ]
  const out: string[] = [header.join(',')]
  const cell = (v: unknown) => (v === null || v === undefined ? '' : typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : String(v))

  const started = Date.now()
  for (const [n, subject] of subjects.entries()) {
    const label = labels.get(subject)
    if (label === undefined) throw new Error(`no label for ${subject}`)
    const { samples: lab, t0Us } = loadRaw(subject)
    const shipped = loadShippedFixations(subject, t0Us)
    // The clock: from the text appearing to the gaze landing on the closing
    // cross, which is what the raw file spans. Not degraded: the app's clock
    // does not depend on the camera.
    const totalReadingMs = lab[lab.length - 1].t - lab[0].t

    for (const c of CONDITIONS) {
      const random = c.noiseDeg > 0 || c.driftDeg > 0
      for (let seed = 0; seed < (random ? SEEDS : 1); seed++) {
        const samples = degrade(lab, c, seedOf(subject, c.id, seed))
        for (const p of c.pipelines) {
          const analysis = analyzeRecording(samples, lines, GEOMETRY, PIPELINES[p])
          const sweepsAll = analysis.sweeps.length + (analysis.exitSweep ? 1 : 0)
          const bySweeps = aoiAgreement(analysis.linesBySweeps, analysis, shipped)
          const byHeight = aoiAgreement(analysis.linesByHeight, analysis, shipped)
          for (const l of c.limits) {
            // No dot check exists in ETDD70: it is taken as passed, and accuracy is unknown.
            const result = gazeResult(analysis, { checkPassed: true, accuracyDeg: null }, LIMITS[l])
            const m = result.gaze.status === 'measured' ? result.gaze.measures : null
            const q = result.gazeQuality
            out.push(
              [
                subject, label, c.id, c.rateHz ?? 250, c.noiseDeg, c.driftDeg, random ? seed : '', p, l,
                totalReadingMs, wordsPerMinute(words, totalReadingMs),
                result.gaze.status, result.gaze.status === 'not-measurable' ? result.gaze.reasons.join('|') : '',
                ...MEASURE_COLUMNS.map((k) => m?.[k]),
                ...lines.map((_, i) => m?.lineDwellMs[i]),
                q.samplesPerSecond, q.validSamplePct, q.accuracyDeg, q.lineChangesDetected, q.lineChangesExpected,
                sweepsAll, analysis.exitSweep ? 1 : 0, analysis.exitSweep?.tEnd, analysis.fixations.length, samples[samples.length - 1].t,
                bySweeps.matched, bySweeps.agree, byHeight.matched, byHeight.agree,
              ]
                .map(cell)
                .join(','),
            )
          }
        }
      }
    }
    process.stdout.write(`\r${n + 1}/${subjects.length} children, ${Math.round((Date.now() - started) / 1000)} s`)
  }
  process.stdout.write('\n')

  mkdirSync(OUT, { recursive: true })
  writeFileSync(join(OUT, 'rows.csv'), out.join('\n') + '\n')
  writeFileSync(
    join(OUT, 'run.json'),
    JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        children: subjects.length,
        seeds: SEEDS,
        geometry: { ...GEOMETRY, pxPerDeg },
        noiseCheck: checkNoiseScale(),
        conditions: CONDITIONS,
        pipelines: PIPELINES,
        limits: LIMITS,
      },
      null,
      2,
    ),
  )
  console.log(`wrote ${out.length - 1} rows to ${join(OUT, 'rows.csv')}`)
}

main()
