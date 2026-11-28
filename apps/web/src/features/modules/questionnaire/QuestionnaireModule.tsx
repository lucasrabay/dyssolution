// Questionário (operator surface). The guardian answers for a child, the
// person answers for themselves at 18+. Sections: reading history (ARHQ-style,
// own wording), teacher items in school context, the two vision questions,
// language of literacy and family history. Items: ./items.ts.

import { useState } from 'react'
import type { QuestionnaireResult } from '../../assessment/types.ts'
import { defineStrings, fill, useLang } from '../../../i18n/index.tsx'
import { Button, Card, Screen } from '../../../ui/components.tsx'
import type { ModuleProps } from '../types.ts'
import { useModuleClock } from '../shared/ui.tsx'
import {
  asksTeacher, emptyAnswers, historyItems, missing, questionnaireResult, respondentFor, SCALES, TEACHER_ITEMS,
  type QuestionnaireAnswers, type ScaleItem, type YesNoUnknown,
} from './items.ts'
import '../modules.css'

const useS = defineStrings('modules.questionnaire', {
  pt: {
    titleGuardian: 'Questionário para o responsável',
    titleSelf: 'Questionário',
    leadGuardian: 'Para o adulto que acompanha a criança. Não há respostas certas ou erradas; responda pensando no dia a dia.',
    leadSelf: 'Não há respostas certas ou erradas. Responda pensando no seu dia a dia.',
    historyGuardian: 'Sobre a sua própria leitura (responsável)',
    historyGuardianHint: 'Dificuldades de leitura costumam se repetir nas famílias, por isso perguntamos sobre você.',
    historySelf: 'Sua história com a leitura',
    skipHistory: 'O responsável não está presente: pular esta parte',
    teacher: 'Para o professor ou a professora',
    teacherHint: 'Sobre a criança, comparando com a turma e a série.',
    skipTeacher: 'O professor não está presente: pular esta parte',
    skipped: 'Parte pulada. O resultado vai dizer que não foi respondida.',
    undo: 'Responder esta parte',
    vision: 'Visão',
    glassesGuardian: 'A criança usa óculos ou lentes?',
    glassesSelf: 'Você usa óculos ou lentes para ler?',
    examGuardian: 'A criança fez exame de vista no último ano?',
    examSelf: 'Você fez exame de vista no último ano?',
    languageFamily: 'Língua e família',
    languageGuardian: 'Em que língua a criança aprendeu (ou está aprendendo) a ler?',
    languageSelf: 'Em que língua você aprendeu a ler?',
    langPt: 'Português', langOther: 'Outra língua',
    familyGuardian: 'Alguém da família próxima (pais, irmãos) teve dificuldade importante para aprender a ler ou escrever?',
    familySelf: 'Alguém da sua família próxima (pais, irmãos, filhos) teve dificuldade importante para aprender a ler ou escrever?',
    yes: 'Sim', no: 'Não', unknown: 'Não sei',
    missing: 'Faltam {n} respostas.',
    save: 'Salvar respostas',
  },
  en: {
    titleGuardian: 'Questionnaire for the parent or guardian',
    titleSelf: 'Questionnaire',
    leadGuardian: 'For the adult with the child. There are no right or wrong answers; think of everyday life.',
    leadSelf: 'There are no right or wrong answers. Think of your everyday life.',
    historyGuardian: 'About your own reading (parent or guardian)',
    historyGuardianHint: 'Reading difficulties often run in families, so we ask about you.',
    historySelf: 'Your history with reading',
    skipHistory: 'The parent or guardian is not here: skip this part',
    teacher: 'For the teacher',
    teacherHint: 'About the child, compared with the class and the school year.',
    skipTeacher: 'The teacher is not here: skip this part',
    skipped: 'Part skipped. The result will say it was not answered.',
    undo: 'Answer this part',
    vision: 'Vision',
    glassesGuardian: 'Does the child wear glasses or contact lenses?',
    glassesSelf: 'Do you wear glasses or contact lenses to read?',
    examGuardian: 'Has the child had an eye exam in the last year?',
    examSelf: 'Have you had an eye exam in the last year?',
    languageFamily: 'Language and family',
    languageGuardian: 'In which language did the child learn (or is learning) to read?',
    languageSelf: 'In which language did you learn to read?',
    langPt: 'Portuguese', langOther: 'Another language',
    familyGuardian: 'Has anyone in the close family (parents, siblings) had serious trouble learning to read or write?',
    familySelf: 'Has anyone in your close family (parents, siblings, children) had serious trouble learning to read or write?',
    yes: 'Yes', no: 'No', unknown: "Don't know",
    missing: '{n} answers missing.',
    save: 'Save answers',
  },
})

export function QuestionnaireModule({ setup, onDone }: ModuleProps<QuestionnaireResult>) {
  const s = useS()
  const { lang } = useLang()
  const clock = useModuleClock()
  const [a, setA] = useState<QuestionnaireAnswers>(emptyAnswers)
  const [tried, setTried] = useState(false)
  const respondent = respondentFor(setup)
  const self = respondent === 'proprio'
  const todo = missing(setup, a)
  const flag = (id: string) => tried && todo.includes(id)

  const save = () => {
    if (todo.length > 0) {
      setTried(true)
      document.getElementById(`q-${todo[0]}`)?.focus()
      return
    }
    onDone(questionnaireResult(setup, a, clock.startedAt, clock.elapsed()))
  }

  return (
    <Screen
      title={self ? s.titleSelf : s.titleGuardian}
      lead={self ? s.leadSelf : s.leadGuardian}
      actions={
        <div className="q-actions">
          <Button onClick={save}>{s.save}</Button>
          {tried && todo.length > 0 && <span className="q-missing" role="alert">{fill(s.missing, { n: todo.length })}</span>}
        </div>
      }
    >
      <div className="q-form">
        <Card className="q-section">
          <h2 className="q-h">{self ? s.historySelf : s.historyGuardian}</h2>
          {!self && <p className="q-hint">{s.historyGuardianHint}</p>}
          {a.historySkipped ? (
            <SkippedNote onUndo={() => setA({ ...a, historySkipped: false })} />
          ) : (
            <>
              {historyItems(respondent).map((item) => (
                <ScaleQuestion key={item.id} item={item} lang={lang} value={a.history[item.id]} invalid={flag(item.id)} onChange={(v) => setA({ ...a, history: { ...a.history, [item.id]: v } })} />
              ))}
              {!self && <Button variant="ghost" onClick={() => setA({ ...a, historySkipped: true, history: {} })}>{s.skipHistory}</Button>}
            </>
          )}
        </Card>

        {asksTeacher(setup) && (
          <Card className="q-section">
            <h2 className="q-h">{s.teacher}</h2>
            <p className="q-hint">{s.teacherHint}</p>
            {a.teacherSkipped ? (
              <SkippedNote onUndo={() => setA({ ...a, teacherSkipped: false })} />
            ) : (
              <>
                {TEACHER_ITEMS.map((item) => (
                  <ScaleQuestion key={item.id} item={item} lang={lang} value={a.teacher[item.id]} invalid={flag(item.id)} onChange={(v) => setA({ ...a, teacher: { ...a.teacher, [item.id]: v } })} />
                ))}
                <Button variant="ghost" onClick={() => setA({ ...a, teacherSkipped: true, teacher: {} })}>{s.skipTeacher}</Button>
              </>
            )}
          </Card>
        )}

        <Card className="q-section">
          <h2 className="q-h">{s.vision}</h2>
          <Options id="glasses" label={self ? s.glassesSelf : s.glassesGuardian} value={a.glasses} invalid={flag('glasses')} options={yesNo(s)} onChange={(v) => setA({ ...a, glasses: v })} />
          <Options id="eyeExam" label={self ? s.examSelf : s.examGuardian} value={a.eyeExam} invalid={flag('eyeExam')} options={yesNo(s)} onChange={(v) => setA({ ...a, eyeExam: v })} />
        </Card>

        <Card className="q-section">
          <h2 className="q-h">{s.languageFamily}</h2>
          <Options
            id="language"
            label={self ? s.languageSelf : s.languageGuardian}
            value={a.language}
            invalid={flag('language')}
            options={[{ id: 'pt-BR', label: s.langPt }, { id: 'outra', label: s.langOther }]}
            onChange={(v) => setA({ ...a, language: v })}
          />
          <Options id="family" label={self ? s.familySelf : s.familyGuardian} value={a.family} invalid={flag('family')} options={yesNo(s)} onChange={(v) => setA({ ...a, family: v })} />
        </Card>
      </div>
    </Screen>
  )
}

function yesNo(s: ReturnType<typeof useS>): { id: YesNoUnknown; label: string }[] {
  return [{ id: 'sim', label: s.yes }, { id: 'nao', label: s.no }, { id: 'nao-sei', label: s.unknown }]
}

function SkippedNote({ onUndo }: { onUndo: () => void }) {
  const s = useS()
  return (
    <div className="q-skipped">
      <p>{s.skipped}</p>
      <Button variant="secondary" onClick={onUndo}>{s.undo}</Button>
    </div>
  )
}

function ScaleQuestion({ item, lang, value, invalid, onChange }: { item: ScaleItem; lang: 'pt' | 'en'; value: number | undefined; invalid: boolean; onChange: (v: number) => void }) {
  const anchors = SCALES[item.scale][lang]
  return (
    <Options
      id={item.id}
      label={item[lang]}
      value={value === undefined ? null : String(value)}
      invalid={invalid}
      scale
      options={anchors.map((label, i) => ({ id: String(i), label }))}
      onChange={(v) => onChange(Number(v))}
    />
  )
}

/** A radio group drawn as large segmented options (native radios for keyboard and screen readers). */
function Options<T extends string>({ id, label, value, options, invalid, scale = false, onChange }: { id: string; label: string; value: T | null; options: { id: T; label: string }[]; invalid: boolean; scale?: boolean; onChange: (v: T) => void }) {
  return (
    <fieldset className={`q-q ${invalid ? 'is-invalid' : ''}`} aria-invalid={invalid || undefined}>
      <legend className="q-label">{label}</legend>
      <div className={`q-options ${scale ? 'is-scale' : ''}`}>
        {options.map((o, i) => (
          <label key={o.id} className={`q-option ${value === o.id ? 'is-on' : ''}`}>
            <input type="radio" name={id} id={i === 0 ? `q-${id}` : undefined} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
