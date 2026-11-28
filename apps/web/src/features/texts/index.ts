// Public face of the texts feature: the fixed reading texts per age band, the
// picker that applies the letter case, and the validator.

export { READING_TEXTS, MAX_CHARS, TEXT_TITLES, type TextSet, type TextRole } from './texts.ts'
export { pickTexts, textsForBand, usesCapitals, toCapitals, textTitle, CAPITALS_SUFFIX } from './pick.ts'
export { validateText, textWords, DEFAULT_LIMITS, type TextLimits, type TextCheck } from './validate.ts'
export { countSyllables, lineSyllables } from './syllables.ts'
