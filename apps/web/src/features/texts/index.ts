// Public face of the texts feature: the fixed reading texts per text set, the
// picker that chooses the set and applies the letter case, and the validator.

export {
  READING_TEXTS,
  MAX_CHARS,
  TEXT_TITLES,
  SCREEN_MARK,
  type TextSet,
  type TextSetId,
  type TextRole,
  type MeasuredText,
  type ComprehensionQuestion,
} from './texts.ts'
export { pickTexts, textSetFor, textsForSet, usesCapitals, toCapitals, textTitle, baseTextId, CAPITALS_SUFFIX } from './pick.ts'
export { sessionTexts, shortTexts, shortSessionAsked, SHORT_MAX_SCREENS, type SessionText, type SessionTexts } from './short.ts'
export { validateText, textWords, DEFAULT_LIMITS, type TextLimits, type TextCheck } from './validate.ts'
export { countSyllables, lineSyllables } from './syllables.ts'
