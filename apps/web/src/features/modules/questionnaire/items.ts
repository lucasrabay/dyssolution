// Questionnaire items, filled on the operator surface: by the parent or
// guardian for children, by the person for 18+. The reading-history items are
// written in our own words, inspired by the topics of the Adult Reading History
// Questionnaire (ARHQ; Lefly & Pennington, 2000), not copied from it. For
// children, the guardian answers about their *own* reading history, which is
// how the ARHQ is used as a family indicator; school context adds items the
// teacher answers about the child.
//
// Every item is scored 0–4 with the anchors already ordered from less to more
// difficulty, so higher always means more difficulty and nothing is reversed.
//
// Itens provisórios: wording to be reviewed by a speech therapist and piloted.

import type { QuestionnaireResult, Setup } from '../../assessment/types.ts'

export type Scale = 'frequencia' | 'comparacao' | 'quantidade'

export interface ScaleItem {
  id: string
  scale: Scale
  pt: string
  en: string
}

/** Anchors per scale, index = score (0 = no difficulty … 4 = most). */
export const SCALES: Record<Scale, { pt: string[]; en: string[] }> = {
  frequencia: {
    pt: ['Nunca', 'Raramente', 'Às vezes', 'Com frequência', 'Sempre'],
    en: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
  },
  comparacao: {
    pt: ['Muito mais fácil', 'Um pouco mais fácil', 'Igual', 'Um pouco mais difícil', 'Muito mais difícil'],
    en: ['Much easier', 'A little easier', 'About the same', 'A little harder', 'Much harder'],
  },
  quantidade: {
    pt: ['Nenhuma', 'Pouca', 'Alguma', 'Bastante', 'Muita'],
    en: ['None', 'A little', 'Some', 'Quite a lot', 'A lot'],
  },
}

/** About the respondent's own reading history: 5 items for a guardian. */
export const HISTORY_GUARDIAN: readonly ScaleItem[] = [
  { id: 'hg-aprender', scale: 'comparacao', pt: 'Comparado aos seus colegas, aprender a ler na escola foi para você…', en: 'Compared with your classmates, learning to read at school was for you…' },
  { id: 'hg-ajuda', scale: 'quantidade', pt: 'Quanta ajuda extra (reforço, aulas particulares) você precisou para aprender a ler?', en: 'How much extra help (tutoring, extra classes) did you need to learn to read?' },
  { id: 'hg-ortografia', scale: 'frequencia', pt: 'Você tinha dificuldade com a ortografia (escrever as palavras certo)?', en: 'Did you struggle with spelling?' },
  { id: 'hg-velocidade', scale: 'comparacao', pt: 'Hoje, comparado a outros adultos, ler um texto é para você…', en: 'Today, compared with other adults, reading a text is for you…' },
  { id: 'hg-evitar', scale: 'frequencia', pt: 'Você evita situações em que precisa ler em voz alta?', en: 'Do you avoid situations where you have to read aloud?' },
]

/** About the respondent's own reading history: 10 items for an adult. */
export const HISTORY_SELF: readonly ScaleItem[] = [
  ...HISTORY_GUARDIAN,
  { id: 'hs-repetir', scale: 'frequencia', pt: 'Você precisa ler a mesma frase mais de uma vez para entender?', en: 'Do you need to read the same sentence more than once to understand it?' },
  { id: 'hs-trocar', scale: 'frequencia', pt: 'Ao ler, você pula, troca ou inverte palavras sem perceber?', en: 'When reading, do you skip, swap or reverse words without noticing?' },
  { id: 'hs-nomes', scale: 'frequencia', pt: 'Você tem dificuldade para lembrar nomes de pessoas, lugares ou objetos conhecidos?', en: 'Do you have trouble remembering names of familiar people, places or things?' },
  { id: 'hs-cansaco', scale: 'frequencia', pt: 'Ler cansa você mais do que parece cansar as outras pessoas?', en: 'Does reading tire you more than it seems to tire other people?' },
  { id: 'hs-escola', scale: 'quantidade', pt: 'Quanto a leitura atrapalhou suas notas ou sua vida na escola?', en: 'How much did reading get in the way of your grades or school life?' },
]

/** Teacher items about the child, school context only. */
export const TEACHER_ITEMS: readonly ScaleItem[] = [
  { id: 'pr-lenta', scale: 'frequencia', pt: 'Lê mais devagar que a maioria da turma.', en: 'Reads more slowly than most of the class.' },
  { id: 'pr-sons', scale: 'frequencia', pt: 'Tem dificuldade para ligar letras aos seus sons.', en: 'Has trouble linking letters to their sounds.' },
  { id: 'pr-trocas', scale: 'frequencia', pt: 'Troca, omite ou acrescenta letras ao ler ou escrever.', en: 'Swaps, leaves out or adds letters when reading or writing.' },
  { id: 'pr-oral', scale: 'frequencia', pt: 'Entende bem quando alguém lê para ele(a), mas não quando lê sozinho(a).', en: 'Understands well when someone reads to them, but not when reading alone.' },
  { id: 'pr-evita', scale: 'frequencia', pt: 'Evita ou fica ansioso(a) com atividades de leitura.', en: 'Avoids reading activities or gets anxious about them.' },
  { id: 'pr-apoio', scale: 'frequencia', pt: 'Mesmo com apoio em sala, a leitura avança pouco ao longo do ano.', en: 'Even with classroom support, reading improves little over the year.' },
]

export type Respondent = QuestionnaireResult['respondent']

export function respondentFor(setup: Pick<Setup, 'ageBand'>): Respondent {
  return setup.ageBand === '18+' ? 'proprio' : 'responsavel'
}

export function historyItems(respondent: Respondent): readonly ScaleItem[] {
  return respondent === 'proprio' ? HISTORY_SELF : HISTORY_GUARDIAN
}

export function asksTeacher(setup: Pick<Setup, 'context' | 'ageBand'>): boolean {
  return setup.context === 'escola' && setup.ageBand !== '18+'
}

export type YesNoUnknown = 'sim' | 'nao' | 'nao-sei'

export interface QuestionnaireAnswers {
  history: Record<string, number>
  /** The respondent was not available for the history part. */
  historySkipped: boolean
  teacher: Record<string, number>
  teacherSkipped: boolean
  glasses: YesNoUnknown | null
  eyeExam: YesNoUnknown | null
  language: 'pt-BR' | 'outra' | null
  family: YesNoUnknown | null
}

export function emptyAnswers(): QuestionnaireAnswers {
  return { history: {}, historySkipped: false, teacher: {}, teacherSkipped: false, glasses: null, eyeExam: null, language: null, family: null }
}

/** What is still missing before the form can be saved (ids of unanswered parts). */
export function missing(setup: Pick<Setup, 'ageBand' | 'context'>, a: QuestionnaireAnswers): string[] {
  const out: string[] = []
  if (!a.historySkipped) for (const i of historyItems(respondentFor(setup))) if (a.history[i.id] === undefined) out.push(i.id)
  if (asksTeacher(setup) && !a.teacherSkipped) for (const i of TEACHER_ITEMS) if (a.teacher[i.id] === undefined) out.push(i.id)
  if (a.glasses === null) out.push('glasses')
  if (a.eyeExam === null) out.push('eyeExam')
  if (a.language === null) out.push('language')
  if (a.family === null) out.push('family')
  return out
}

function yn(v: YesNoUnknown | null): boolean | null {
  return v === 'sim' ? true : v === 'nao' ? false : null
}

/**
 * The result. A skipped history part gives `arhq: []`; teacher items are null
 * outside school or when the teacher part was skipped. "Não sei" is null.
 */
export function questionnaireResult(
  setup: Pick<Setup, 'ageBand' | 'context'>,
  a: QuestionnaireAnswers,
  startedAt: string,
  durationMs: number,
): QuestionnaireResult {
  const respondent = respondentFor(setup)
  return {
    provenance: 'real',
    startedAt,
    durationMs: Math.round(durationMs),
    respondent,
    arhq: a.historySkipped ? [] : historyItems(respondent).map((i) => a.history[i.id] ?? 0),
    teacher: asksTeacher(setup) && !a.teacherSkipped ? TEACHER_ITEMS.map((i) => a.teacher[i.id] ?? 0) : null,
    wearsGlasses: yn(a.glasses),
    eyeExamLastYear: yn(a.eyeExam),
    literacyLanguage: a.language ?? 'pt-BR',
    familyHistory: yn(a.family),
  }
}
