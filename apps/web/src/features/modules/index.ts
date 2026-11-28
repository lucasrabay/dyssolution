// Public face of the task modules. Each module: intro (voice + picture) →
// 1–2 practice items → measured items → soft transition. Results follow
// features/assessment/types.ts exactly.

export type { ModuleProps } from './types.ts'
export { PhonologyModule } from './phonology/PhonologyModule.tsx'
export { RanModule } from './ran/RanModule.tsx'
export { LexicalModule } from './lexical/LexicalModule.tsx'
export { QuestionnaireModule } from './questionnaire/QuestionnaireModule.tsx'

// Pure helpers and item lists, for the results feature and for review.
export { skinFor, usesUpperCase, displayCase, type Skin, type Tone } from './shared/skin.ts'
export { PHONOLOGY_ITEMS, NOUNS, optionOrder, matches, sharedUnit, type PhonologyItem, type NounId } from './phonology/items.ts'
export { RAN_SETS, RAN_ROWS, RAN_COLS, LONG_PAUSE_MS, ranGrid, ranKindFor, summarizeRan } from './ran/grid.ts'
export { LEXICAL_ITEMS, lexicalList, lexicalPractice, toStimulus, type LexicalItem, type LexicalStimulus } from './lexical/items.ts'
export {
  HISTORY_GUARDIAN, HISTORY_SELF, TEACHER_ITEMS, SCALES, historyItems, respondentFor, asksTeacher, questionnaireResult,
  type ScaleItem,
} from './questionnaire/items.ts'
