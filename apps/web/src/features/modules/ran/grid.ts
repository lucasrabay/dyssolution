// Rapid automatized naming: a 5 × 10 grid of five symbols, each shown ten
// times, named aloud as fast as possible. Timing comes from on-device voice
// activity (lib/audio/vad.ts): first voice onset to last voice offset, and the
// silent gaps between segments. No speech recognition, no transcript.

import type { AgeBand, RanKind, RanResult, Setup } from '../../assessment/types.ts'
import { seededRng } from '../shared/rng.ts'

export const RAN_ROWS = 5
export const RAN_COLS = 10
/** A gap longer than this between voice segments counts as a long pause. */
export const LONG_PAUSE_MS = 500

export interface RanSymbol {
  id: string
  /** Name in PT-BR: what the participant says; also the practice cue. */
  name: string
  /** Shown glyph for letters and digits; CSS colour for colours. */
  glyph?: string
  color?: string
}

/**
 * The classic five-symbol sets (Denckla & Rudel): letters o a s d p and digits
 * 2 6 9 4 7; colours with clearly different lightness; objects reuse the
 * module's pictures with short, frequent names.
 */
export const RAN_SETS: Record<RanKind, readonly RanSymbol[]> = {
  cores: [
    { id: 'vermelho', name: 'vermelho', color: '#c62828' },
    { id: 'azul', name: 'azul', color: '#1e4fb4' },
    { id: 'verde', name: 'verde', color: '#2e7d32' },
    { id: 'amarelo', name: 'amarelo', color: '#f2c200' },
    { id: 'preto', name: 'preto', color: '#1b1b1b' },
  ],
  objetos: [
    { id: 'sol', name: 'sol' },
    { id: 'casa', name: 'casa' },
    { id: 'bola', name: 'bola' },
    { id: 'peixe', name: 'peixe' },
    { id: 'copo', name: 'copo' },
  ],
  letras: [
    { id: 'o', name: 'o', glyph: 'o' },
    { id: 'a', name: 'a', glyph: 'a' },
    { id: 's', name: 's', glyph: 's' },
    { id: 'd', name: 'd', glyph: 'd' },
    { id: 'p', name: 'p', glyph: 'p' },
  ],
  digitos: [
    { id: '2', name: 'dois', glyph: '2' },
    { id: '6', name: 'seis', glyph: '6' },
    { id: '9', name: 'nove', glyph: '9' },
    { id: '4', name: 'quatro', glyph: '4' },
    { id: '7', name: 'sete', glyph: '7' },
  ],
}

/**
 * Objects for 6–9 (they work before literacy and, unlike colours, do not
 * depend on colour vision, which differs in about 1 in 12 boys); letters from
 * 10 years on, the RAN form most related to reading.
 */
export function ranKindFor(setup: Pick<Setup, 'ageBand'>): RanKind {
  const byBand: Record<AgeBand, RanKind> = { '6-9': 'objetos', '10-17': 'letras', '18+': 'letras' }
  return byBand[setup.ageBand]
}

export const RAN_SEED = 20261128

/**
 * The grid as row-major symbol ids: each symbol exactly RAN_ROWS × RAN_COLS / 5
 * times, never the same symbol twice in a row (also across row ends).
 */
export function ranGrid(kind: RanKind, seed = RAN_SEED): string[] {
  const ids = RAN_SETS[kind].map((s) => s.id)
  const total = RAN_ROWS * RAN_COLS
  const rng = seededRng(seed)
  // Draw cell by cell, weighted by what is left, never repeating the previous
  // symbol. (Rejection-sampling whole shuffles almost never succeeds: a random
  // order of 10 × 5 symbols has no neighbour repeat with p ≈ 1e-4.)
  for (;;) {
    const left = new Map(ids.map((id) => [id, total / ids.length]))
    const out: string[] = []
    for (let i = 0; i < total; i++) {
      const remaining = total - i
      const allowed = ids.filter((id) => (left.get(id) ?? 0) > 0 && id !== out[i - 1])
      // A symbol that needs every other slot from here on must go now.
      const forced = allowed.find((id) => (left.get(id) ?? 0) > remaining / 2)
      let pick = forced
      if (!pick && allowed.length > 0) {
        const weights = allowed.map((id) => left.get(id) ?? 0)
        let r = rng() * weights.reduce((a, b) => a + b, 0)
        pick = allowed[allowed.length - 1]
        for (let k = 0; k < allowed.length; k++) {
          r -= weights[k]
          if (r < 0) {
            pick = allowed[k]
            break
          }
        }
      }
      if (!pick) break // dead end: start over with the next random numbers
      out.push(pick)
      left.set(pick, (left.get(pick) ?? 0) - 1)
    }
    if (out.length === total) return out
  }
}

export interface RanTiming {
  totalMs: number | null
  longPauses: number
  segments: { startMs: number; endMs: number }[]
}

/**
 * Timing from voice segments. `segments` are ms since the detector started;
 * `gridAtMs` is when the grid appeared and `endAtMs` when naming ended, on the
 * same clock. Segments outside the window are dropped, edges clipped, and the
 * result is in ms from the grid appearing.
 */
export function summarizeRan(
  segments: readonly { startMs: number; endMs: number }[],
  gridAtMs: number,
  endAtMs: number,
  longPauseMs = LONG_PAUSE_MS,
): RanTiming {
  const inWindow = segments
    .filter((s) => s.endMs > gridAtMs && s.startMs < endAtMs)
    .map((s) => ({ startMs: Math.round(Math.max(s.startMs, gridAtMs) - gridAtMs), endMs: Math.round(Math.min(s.endMs, endAtMs) - gridAtMs) }))
    .filter((s) => s.endMs > s.startMs)
    .sort((a, b) => a.startMs - b.startMs)
  if (inWindow.length === 0) return { totalMs: null, longPauses: 0, segments: [] }
  let longPauses = 0
  for (let i = 1; i < inWindow.length; i++) if (inWindow[i].startMs - inWindow[i - 1].endMs > longPauseMs) longPauses++
  return { totalMs: inWindow[inWindow.length - 1].endMs - inWindow[0].startMs, longPauses, segments: inWindow }
}

export function ranResult(kind: RanKind, timing: RanTiming, startedAt: string, durationMs: number): RanResult {
  return { provenance: 'real', startedAt, durationMs: Math.round(durationMs), kind, itemCount: RAN_ROWS * RAN_COLS, ...timing }
}
