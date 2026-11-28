// Decisão lexical cronometrada: "Essa palavra existe?". Two big buttons and
// the F / J keys. Response time runs from the first frame the item is painted
// (requestAnimationFrame, ±1 frame) to the pointer-down or key-down, with
// performance.now(). Practice items get feedback; measured items only get
// encouragement. Items: ./items.ts (provisional, to validate with LexPorBR).

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import type { LexicalResult, LexicalTrial } from '../../assessment/types.ts'
import { defineStrings } from '../../../i18n/index.tsx'
import { Button } from '../../../ui/components.tsx'
import type { ModuleProps } from '../types.ts'
import { IntroArt } from '../shared/pictures.tsx'
import { byTone, displayCase, skinFor, type Skin } from '../shared/skin.ts'
import { BlockScreen, IntroScreen, ModuleStage, Progress, TransitionScreen, useModuleClock, useShared, useSpeaker } from '../shared/ui.tsx'
import { lexicalList, lexicalPractice, lexicalTrial, type LexicalStimulus } from './items.ts'

const useS = defineStrings('modules.lexical', {
  pt: {
    titleKid: 'Essa palavra existe?', titleTeen: 'Essa palavra existe?', titleAdult: 'Decisão lexical',
    leadKid: 'Algumas palavras existem, outras foram inventadas. Se existe, toque em Sim. Se foi inventada, toque em Não.',
    leadTeen: 'Se a palavra existe em português, toque em Sim. Se foi inventada, toque em Não. Responda rápido, mas com atenção.',
    leadAdult: 'Decida se cada sequência de letras é uma palavra do português. Responda rápido, mas com atenção.',
    question: 'Essa palavra existe?',
    yes: 'Sim', yesHint: 'existe', no: 'Não', noHint: 'não existe',
    keys: 'No teclado: F = Sim · J = Não',
    rightWord: 'Isso! “{w}” existe.', rightPseudo: 'Isso! “{w}” foi inventada.',
    wrongWord: '“{w}” existe, sim.', wrongPseudo: '“{w}” foi inventada: não existe.',
    startTitle: 'Agora é para valer',
    startLead: 'Agora não vamos dizer se acertou. Responda rápido, mas com atenção.',
  },
  en: {
    titleKid: 'Is this a real word?', titleTeen: 'Is this a real word?', titleAdult: 'Lexical decision',
    leadKid: 'Some words are real, some are made up. If it is real, tap Yes. If it is made up, tap No.',
    leadTeen: 'If the word is a real Portuguese word, tap Yes. If it is made up, tap No. Answer quickly but carefully.',
    leadAdult: 'Decide whether each string of letters is a Portuguese word. Answer quickly but carefully.',
    question: 'Is this a real word?',
    yes: 'Yes', yesHint: 'real', no: 'No', noHint: 'not real',
    keys: 'Keyboard: F = Yes · J = No',
    rightWord: 'Right! “{w}” is real.', rightPseudo: 'Right! “{w}” was made up.',
    wrongWord: '“{w}” is a real word.', wrongPseudo: '“{w}” was made up: it is not real.',
    startTitle: 'Now for real',
    startLead: "From now on we won't say whether you got it right. Answer quickly but carefully.",
  },
})

/** Fixation before each item, blank after a response, and the no-answer limit. */
const FIXATION_MS = 400
const BLANK_MS = 250
const TIMEOUT_MS = 8000

type Phase = 'intro' | 'practice' | 'start' | 'measure' | 'transition'

export function LexicalModule({ setup, onDone }: ModuleProps<LexicalResult>) {
  const s = useS()
  const skin = skinFor(setup)
  const clock = useModuleClock()
  const [phase, setPhase] = useState<Phase>('intro')
  const list = useMemo(() => lexicalList(setup.ageBand), [setup.ageBand])
  const practice = useMemo(() => lexicalPractice(), [])
  const trials = useRef<LexicalTrial[]>([])

  const title = byTone(skin.tone, { infantil: s.titleKid, juvenil: s.titleTeen, adulto: s.titleAdult })
  const lead = byTone(skin.tone, { infantil: s.leadKid, juvenil: s.leadTeen, adulto: s.leadAdult })

  return (
    <ModuleStage skin={skin} name="lexical">
      {phase === 'intro' && (
        <IntroScreen title={title} lead={lead} art={<IntroArt module="lexical" playful={skin.playfulArt} upper={skin.upper} />} cue={`lexical.intro.${skin.tone}`} onStart={() => setPhase('practice')} />
      )}
      {phase === 'practice' && <DecisionTask key="practice" stimuli={practice} practice skin={skin} onTrial={() => {}} onEnd={() => setPhase('start')} />}
      {phase === 'start' && <BlockScreen title={s.startTitle} lead={s.startLead} cue="lexical.start" onContinue={() => setPhase('measure')} />}
      {phase === 'measure' && (
        <DecisionTask key="measure" stimuli={list} practice={false} skin={skin} onTrial={(t) => trials.current.push(t)} onEnd={() => setPhase('transition')} />
      )}
      {phase === 'transition' && (
        <TransitionScreen
          onDone={() => onDone({ provenance: 'real', startedAt: clock.startedAt, durationMs: Math.round(clock.elapsed()), trials: trials.current.slice() })}
        />
      )}
    </ModuleStage>
  )
}

type Stage = 'fix' | 'show' | 'feedback' | 'blank'

function DecisionTask({ stimuli, practice, skin, onTrial, onEnd }: { stimuli: LexicalStimulus[]; practice: boolean; skin: Skin; onTrial: (t: LexicalTrial) => void; onEnd: () => void }) {
  const s = useS()
  const shared = useShared()
  const speak = useSpeaker()
  const [index, setIndex] = useState(0)
  const [stage, setStage] = useState<Stage>('fix')
  const [feedback, setFeedback] = useState<string | null>(null)
  const onset = useRef<number | null>(null)
  const half = Math.floor(stimuli.length / 2)
  const stim = stimuli[index]

  const next = useCallback(() => {
    if (index + 1 >= stimuli.length) onEnd()
    else {
      setIndex(index + 1)
      setStage('fix')
    }
  }, [index, stimuli.length, onEnd])

  // fixation → item
  useEffect(() => {
    if (stage !== 'fix') return
    const long = !practice && index === half && index > 0
    const t = setTimeout(() => setStage('show'), long ? 1600 : FIXATION_MS)
    return () => clearTimeout(t)
  }, [stage, index, half, practice])

  // onset on the first painted frame of the item
  useLayoutEffect(() => {
    if (stage !== 'show') return
    onset.current = null
    const raf = requestAnimationFrame(() => {
      onset.current = performance.now()
    })
    return () => cancelAnimationFrame(raf)
  }, [stage, index])

  const answer = useCallback(
    (word: boolean | null) => {
      if (stage !== 'show') return
      const t0 = onset.current
      if (word !== null && t0 === null) return // not painted yet
      const rt = t0 === null ? null : performance.now() - t0
      onset.current = null
      if (practice) {
        const shown = displayCase(stim.item, skin)
        const right = word === stim.isWord
        setFeedback(
          stim.isWord
            ? (right ? s.rightWord : s.wrongWord).replace('{w}', shown)
            : (right ? s.rightPseudo : s.wrongPseudo).replace('{w}', shown),
        )
        setStage('feedback')
        void speak([stim.isWord ? 'lexical.practice.word' : 'lexical.practice.pseudo'])
        return
      }
      onTrial(lexicalTrial(stim, word, rt))
      setStage('blank')
    },
    [stage, practice, stim, skin, s, speak, onTrial],
  )

  // no answer in time → recorded as no answer, move on
  useEffect(() => {
    if (stage !== 'show' || practice) return
    const t = setTimeout(() => answer(null), TIMEOUT_MS)
    return () => clearTimeout(t)
  }, [stage, practice, answer])

  useEffect(() => {
    if (stage !== 'blank') return
    const t = setTimeout(next, BLANK_MS)
    return () => clearTimeout(t)
  }, [stage, next])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'f') answer(true)
      else if (k === 'j') answer(false)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [answer])

  // Pointer-down answers at once (lower latency than click); click covers
  // keyboard activation (Enter / Space on a focused button, detail === 0).
  const handlers = (word: boolean) => ({
    onPointerDown: (e: PointerEvent) => {
      if (e.button === 0) answer(word)
    },
    onClick: (e: MouseEvent) => {
      if (e.detail === 0) answer(word)
    },
  })

  return (
    <div className="mod-screen mod-task lex-task">
      <div className="mod-task-head">
        {practice ? <span className="mod-chip">{shared.practice}</span> : <Progress done={index} total={stimuli.length} />}
      </div>
      <p className="mod-ask">{s.question}</p>
      <div className="lex-stim" aria-live="off">
        {stage === 'show' || stage === 'feedback' ? (
          <span className="lex-word">{displayCase(stim.item, skin)}</span>
        ) : stage === 'fix' ? (
          !practice && index === half && index > 0 ? <span className="lex-encourage">{shared.encourage}</span> : <span className="lex-fix" aria-hidden="true">+</span>
        ) : null}
      </div>
      <div className="lex-buttons">
        <button type="button" className="lex-btn lex-yes" aria-keyshortcuts="F" aria-disabled={stage !== 'show'} {...handlers(true)}>
          <span className="lex-btn-main">{s.yes}</span>
          <span className="lex-btn-hint">{s.yesHint}</span>
        </button>
        <button type="button" className="lex-btn lex-no" aria-keyshortcuts="J" aria-disabled={stage !== 'show'} {...handlers(false)}>
          <span className="lex-btn-main">{s.no}</span>
          <span className="lex-btn-hint">{s.noHint}</span>
        </button>
      </div>
      {skin.tone !== 'infantil' && <p className="lex-keys">{s.keys}</p>}
      <div className="mod-feedback" aria-live="polite">
        {stage === 'feedback' && feedback && (
          <>
            <p>{feedback}</p>
            <Button onClick={next} autoFocus>{shared.continue}</Button>
          </>
        )}
      </div>
    </div>
  )
}
