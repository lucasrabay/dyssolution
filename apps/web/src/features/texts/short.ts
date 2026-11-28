// The short session, for trying the app out: `?short=1`.
//
// A full session is the warm-up, three texts aloud and one silent, each as
// long as docs/decisions/0006-three-age-bands.md asks: 12 screens for a child,
// 36 for an adult. That is what a result needs, and more than a person who is
// only helping to test the app on their computer will sit through.
//
// The short session keeps the warm-up, the first text aloud and the silent
// text, each cut to its first screens. It shows whether the camera, the
// microphone and the line counting work on a computer. It is not a result:
// one text misses reading speed by about a school year (12 to 18 words per
// minute, against 5 to 7 for the median of three), and a cut text is shorter
// than the length the measures were chosen for.

import type { ReadingText } from '@dyssolution/gaze'
import type { ComprehensionQuestion, TextSet } from './texts.ts'

/** How many screens of a text the short session keeps. */
export const SHORT_MAX_SCREENS = 3

/** A text as a session reads it. The question is null when the text was cut: its answer may be in a screen left out. */
export interface SessionText {
  id: string
  screens: readonly ReadingText[]
  question: ComprehensionQuestion | null
}

/** The texts of one session: the full set, or the short one cut from it. */
export interface SessionTexts {
  warmup: ReadingText
  /** Three texts in a full session, one in the short one. */
  oral: readonly SessionText[]
  silent: SessionText
  short: boolean
}

function cut(text: SessionText): SessionText {
  if (text.screens.length <= SHORT_MAX_SCREENS) return text
  return { id: text.id, screens: text.screens.slice(0, SHORT_MAX_SCREENS), question: null }
}

export function shortTexts(set: TextSet): SessionTexts {
  return { warmup: set.warmup, oral: [cut(set.oral[0])], silent: cut(set.silent), short: true }
}

export function sessionTexts(set: TextSet, short: boolean): SessionTexts {
  return short ? shortTexts(set) : { warmup: set.warmup, oral: set.oral, silent: set.silent, short: false }
}

/** Whether the page was opened for a short session: `?short=1`. */
export function shortSessionAsked(search: string): boolean {
  return new URLSearchParams(search).get('short') === '1'
}
