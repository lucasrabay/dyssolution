// Pure timing logic of the reading modules: where the voice is in the text,
// when the eyes and the voice reached each line, the eye-voice span and WCPM.
//
// The voice side has no word recognition (no on-device recognizer is bundled,
// and the browser's speech recognition sends audio to a server). It uses only
// voice activity: the voiced time between the first onset and the last offset
// is spread over the text in proportion to syllable counts, so a line with
// twice the syllables gets twice the voiced time, and each line boundary is
// then moved to a nearby pause if there is one (voiceLineEntries). Pauses do
// not move the voice forward. This is a heuristic: it assumes an even articulation rate and a
// reading without skipped or repeated lines, and it is labelled "estimada" on
// screen. Live, before the reading ends, the total voiced time is unknown and
// a syllables-per-second rate stands in (an age-band prior, or the reader's own
// rate from the previous text).
//
// All times are ms from the moment the text appeared.

import type { TextLayout } from '@dyssolution/gaze'
import type { AgeBand, Provenance } from '../assessment/types.ts'
import { countSyllables } from '../texts/index.ts'

export interface VoiceSegment {
  startMs: number
  endMs: number
}

/** One gaze estimate, normalised to the text block so any window can draw it. */
export interface TraceGaze {
  t: number
  /** Line the analysis believed the eyes were on; null when unknown. */
  line: number | null
  /** Horizontal position: 0 at the left edge of the text, 1 at its right edge. */
  fx: number | null
  /** Vertical position: 0 at the top of the text block, 1 at its bottom. */
  fy: number | null
}

/**
 * Everything needed to replay one text. In memory only (docs/privacy.md): it
 * holds gaze estimates and voice-activity times, never audio or video, and is
 * never stored or sent. The pre-recorded demo is the one exception, and it is
 * synthetic.
 */
export interface ReadingTrace {
  textId: string
  lines: string[]
  kind: 'oral' | 'silent'
  durationMs: number
  /** Null when no camera was used. */
  gaze: TraceGaze[] | null
  /** Null when no microphone was used (silent reading). */
  voice: VoiceSegment[] | null
  gazeProvenance: Provenance | null
  voiceProvenance: Provenance | null
  prerecorded: boolean
}

// ---------------------------------------------------------------- text map

export interface WordMap {
  /** Words in reading order. */
  words: { text: string; line: number; syllables: number; sylStart: number }[]
  /** Index of the first word of each line. */
  lineFirstWord: number[]
  /** Syllables before each line. */
  lineSylStart: number[]
  totalSyllables: number
  lineCount: number
}

export function buildWordMap(lines: readonly string[]): WordMap {
  const words: WordMap['words'] = []
  const lineFirstWord: number[] = []
  const lineSylStart: number[] = []
  let syl = 0
  lines.forEach((line, li) => {
    lineFirstWord.push(words.length)
    lineSylStart.push(syl)
    for (const w of line.split(' ').filter(Boolean)) {
      const s = countSyllables(w)
      words.push({ text: w, line: li, syllables: s, sylStart: syl })
      syl += s
    }
  })
  return { words, lineFirstWord, lineSylStart, totalSyllables: syl, lineCount: lines.length }
}

/** Fractional word index (3.5 = halfway through the 4th word) at a syllable position. */
export function sylToWordPos(map: WordMap, syl: number): number {
  if (map.words.length === 0) return 0
  if (syl <= 0) return 0
  if (syl >= map.totalSyllables) return map.words.length
  for (let i = 0; i < map.words.length; i++) {
    const w = map.words[i]
    if (syl < w.sylStart + w.syllables) return i + (syl - w.sylStart) / w.syllables
  }
  return map.words.length
}

/** Line of a fractional word position; the end of the text counts as the last line. */
export function wordPosToLine(map: WordMap, pos: number): number {
  if (map.words.length === 0) return 0
  const i = Math.min(map.words.length - 1, Math.max(0, Math.floor(pos)))
  return map.words[i].line
}

// ---------------------------------------------------------------- voice

export function totalVoicedMs(segs: readonly VoiceSegment[]): number {
  let sum = 0
  for (const s of segs) sum += Math.max(0, s.endMs - s.startMs)
  return sum
}

/** Voiced time before `t`. */
export function voicedMsUntil(segs: readonly VoiceSegment[], t: number): number {
  let sum = 0
  for (const s of segs) {
    if (t <= s.startMs) break
    sum += Math.min(t, s.endMs) - s.startMs
  }
  return sum
}

/** First voice onset to last voice offset; null without voice. */
export function voiceSpan(segs: readonly VoiceSegment[]): { startMs: number; endMs: number } | null {
  if (segs.length === 0) return null
  return { startMs: segs[0].startMs, endMs: segs[segs.length - 1].endMs }
}

/** The moment at which the voiced time reaches `target`; a target on a pause boundary gives the next onset. */
export function timeAtVoiced(segs: readonly VoiceSegment[], target: number): number | null {
  let cum = 0
  for (const s of segs) {
    const d = s.endMs - s.startMs
    if (cum + d > target) return s.startMs + Math.max(0, target - cum)
    cum += d
  }
  return segs.length ? segs[segs.length - 1].endMs : null
}

/** Keep the segments inside [fromMs, toMs], shifted so fromMs becomes 0. */
export function clipSegments(segs: readonly VoiceSegment[], fromMs: number, toMs: number): VoiceSegment[] {
  const out: VoiceSegment[] = []
  for (const s of segs) {
    const a = Math.max(s.startMs, fromMs)
    const b = Math.min(s.endMs, toMs)
    if (b > a) out.push({ startMs: a - fromMs, endMs: b - fromMs })
  }
  return out
}

/** Syllables per second a reader voices, by age band, before their own rate is known. */
export const PRIOR_SYLLABLES_PER_SECOND: Record<AgeBand, number> = { '6-9': 3, '10-17': 4.5, '18+': 5.2 }

/** The reader's own rate from a finished text: syllables per voiced second. */
export function measuredRate(map: WordMap, segs: readonly VoiceSegment[]): number | null {
  const voiced = totalVoicedMs(segs)
  if (voiced < 1000 || map.totalSyllables === 0) return null
  return (map.totalSyllables * 1000) / voiced
}

/**
 * Where the voice is at `t`, as a fractional word index. With `sylPerSecond`
 * (live) the voiced time is converted at that rate; without it (replay, the
 * reading is over) the whole voiced time is spread over the whole text.
 */
export function voicePosAt(map: WordMap, segs: readonly VoiceSegment[], t: number, sylPerSecond?: number): number {
  const voiced = voicedMsUntil(segs, t)
  let syl: number
  if (sylPerSecond !== undefined) syl = (voiced * sylPerSecond) / 1000
  else {
    const total = totalVoicedMs(segs)
    syl = total > 0 ? (voiced / total) * map.totalSyllables : 0
  }
  return sylToWordPos(map, Math.min(map.totalSyllables, syl))
}

/** How far a line entry may move to reach a pause, as a share of the mean time per line. */
export const SNAP_WINDOW_FRACTION = 0.5

/**
 * When the voice reached each line (reading over): the proportional spread,
 * then each entry after the first moved to the nearest voice onset that
 * follows a pause, if one lies within SNAP_WINDOW_FRACTION of a mean line
 * time. Readers aloud tend to pause at a line break (the eyes sweep back) and
 * at punctuation, so a pause close to the estimate is most likely the line
 * boundary. Entries stay in order.
 */
export function voiceLineEntries(map: WordMap, segs: readonly VoiceSegment[], snap = true): (number | null)[] {
  const total = totalVoicedMs(segs)
  if (total <= 0 || map.totalSyllables === 0) return map.lineSylStart.map(() => null)
  const raw = map.lineSylStart.map((s) => timeAtVoiced(segs, (s / map.totalSyllables) * total))
  const span = voiceSpan(segs)
  if (!snap || !span || map.lineCount < 2) return raw
  const window = (SNAP_WINDOW_FRACTION * (span.endMs - span.startMs)) / map.lineCount
  const onsets = segs.slice(1).map((s) => s.startMs)
  const out = raw.slice()
  for (let k = 1; k < out.length; k++) {
    const est = raw[k]
    if (est === null) continue
    const floor = out[k - 1] ?? -Infinity
    let best: number | null = null
    for (const o of onsets) {
      if (o <= floor || Math.abs(o - est) > window) continue
      if (best === null || Math.abs(o - est) < Math.abs(best - est)) best = o
    }
    out[k] = best ?? Math.max(est, floor)
  }
  return out
}

/**
 * Voice position at `t` from the line entries (reading over): within a line,
 * the voiced time since its entry over the voiced time the line took, so the
 * replay agrees with the line times and eye-voice span of the result.
 */
export function voicePosFromEntries(map: WordMap, segs: readonly VoiceSegment[], entries: readonly (number | null)[], t: number): number {
  const span = voiceSpan(segs)
  if (!span || t <= span.startMs) return 0
  if (t >= span.endMs) return map.words.length
  let k = 0
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i]
    if (e !== null && e <= t) k = i
  }
  const from = entries[k] ?? span.startMs
  const nextEntry = entries.slice(k + 1).find((e): e is number => e !== null)
  const to = nextEntry ?? span.endMs
  const lineVoiced = voicedMsUntil(segs, to) - voicedMsUntil(segs, from)
  const frac = lineVoiced > 0 ? Math.min(1, (voicedMsUntil(segs, t) - voicedMsUntil(segs, from)) / lineVoiced) : 0
  const lineSyl = (k + 1 < map.lineCount ? map.lineSylStart[k + 1] : map.totalSyllables) - map.lineSylStart[k]
  return sylToWordPos(map, map.lineSylStart[k] + frac * lineSyl)
}

/** Time the voice spent on each line, from its entry to the next line's entry (the last ends at the last offset). */
export function voiceLineTimes(map: WordMap, segs: readonly VoiceSegment[]): (number | null)[] {
  const entries = voiceLineEntries(map, segs)
  const span = voiceSpan(segs)
  return entries.map((e, k) => {
    const next = k + 1 < entries.length ? entries[k + 1] : (span?.endMs ?? null)
    return e !== null && next !== null ? Math.max(0, next - e) : null
  })
}

/** Words per minute of reading, first onset to last offset. Null under a second of reading. */
export function wordsPerMinute(wordCount: number, segs: readonly VoiceSegment[]): number | null {
  const span = voiceSpan(segs)
  if (!span || span.endMs - span.startMs < 1000) return null
  return Math.round((wordCount / ((span.endMs - span.startMs) / 60000)) * 10) / 10
}

// ---------------------------------------------------------------- gaze

/** When the eyes first reached each line (the first estimate on that line or a later one). */
export function gazeLineEntries(gaze: readonly TraceGaze[], lineCount: number): (number | null)[] {
  const entries: (number | null)[] = new Array(lineCount).fill(null)
  let reached = -1
  for (const g of gaze) {
    if (g.line === null || g.line <= reached) continue
    const top = Math.min(g.line, lineCount - 1)
    for (let k = reached + 1; k <= top; k++) entries[k] = g.t
    reached = top
    if (reached === lineCount - 1) break
  }
  return entries
}

export function median(xs: readonly number[]): number | null {
  if (xs.length === 0) return null
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * Eye-voice span: median lag between the eyes entering line k and the voice
 * reaching it. Line 1 is left out when there are others, since its lag also
 * holds the time to start speaking.
 */
export function eyeVoiceSpanMs(gazeEntries: readonly (number | null)[], voiceEntries: readonly (number | null)[]): number | null {
  const lags: number[] = []
  const from = gazeEntries.length > 1 ? 1 : 0
  for (let k = from; k < gazeEntries.length; k++) {
    const g = gazeEntries[k]
    const v = voiceEntries[k]
    if (g !== null && v !== null) lags.push(v - g)
  }
  const m = median(lags)
  return m === null ? null : Math.round(m)
}

/** Live gaze in block pixels to the normalised form. */
export function normalizeGaze(
  g: { t: number; x: number | null; y: number | null; line: number | null },
  layout: TextLayout,
  block: { width: number; height: number },
): TraceGaze {
  const left = Math.min(...layout.lines.map((l) => l.left))
  const right = Math.max(...layout.lines.map((l) => l.right))
  const w = right - left
  return {
    t: Math.round(g.t),
    line: g.line,
    fx: g.x === null || !(w > 0) ? null : round3((g.x - left) / w),
    fy: g.y === null || !(block.height > 0) ? null : round3(g.y / block.height),
  }
}

const round3 = (v: number) => Math.round(v * 1000) / 1000

// ---------------------------------------------------------------- playback

export interface Frame {
  gaze: TraceGaze | null
  voice: { speaking: boolean; pos: number } | null
}

/** Latest gaze estimate at or before t (null if it is older than `maxAgeMs`). */
export function gazeAt(gaze: readonly TraceGaze[], t: number, maxAgeMs = 200): TraceGaze | null {
  let lo = 0
  let hi = gaze.length - 1
  let best = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (gaze[mid].t <= t) {
      best = mid
      lo = mid + 1
    } else hi = mid - 1
  }
  if (best < 0 || t - gaze[best].t > maxAgeMs) return null
  return gaze[best]
}

/** One frame of a finished trace. Pass `entries` (voiceLineEntries) to avoid recomputing them every frame. */
export function frameAt(trace: ReadingTrace, map: WordMap, t: number, entries?: readonly (number | null)[]): Frame {
  const gaze = trace.gaze ? gazeAt(trace.gaze, t) : null
  let voice: Frame['voice'] = null
  if (trace.voice) {
    const speaking = trace.voice.some((s) => t >= s.startMs && t < s.endMs)
    voice = { speaking, pos: voicePosFromEntries(map, trace.voice, entries ?? voiceLineEntries(map, trace.voice), t) }
  }
  return { gaze, voice }
}

// ---------------------------------------------------------------- live span

/** Tracks line entries as a reading unfolds, for the live eye-voice span. */
export interface SpanTracker {
  gazeEntries: (number | null)[]
  voiceEntries: (number | null)[]
}

export function spanTracker(lineCount: number): SpanTracker {
  return { gazeEntries: new Array(lineCount).fill(null), voiceEntries: new Array(lineCount).fill(null) }
}

function mark(entries: (number | null)[], t: number, line: number) {
  const top = Math.min(line, entries.length - 1)
  for (let k = 0; k <= top; k++) if (entries[k] === null) entries[k] = t
}
export function trackGaze(s: SpanTracker, t: number, line: number | null): void {
  if (line !== null) mark(s.gazeEntries, t, line)
}
export function trackVoice(s: SpanTracker, t: number, line: number): void {
  mark(s.voiceEntries, t, line)
}
/**
 * The lag on the most recent line both signals reached. A negative lag (the
 * voice estimate ahead of the eyes) is an artefact of the live estimate, not
 * a reading, so it is not shown.
 */
export function latestSpanMs(s: SpanTracker): number | null {
  for (let k = s.voiceEntries.length - 1; k >= 0; k--) {
    const g = s.gazeEntries[k]
    const v = s.voiceEntries[k]
    if (g !== null && v !== null && (k > 0 || s.voiceEntries.length === 1)) return v >= g ? Math.round(v - g) : null
  }
  return null
}
