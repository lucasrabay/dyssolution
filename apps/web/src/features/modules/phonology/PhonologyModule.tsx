// Consciência fonológica (touch + audio, ROAR-PA style). The participant hears
// a word (and the names of the three pictures), then taps the picture that
// starts or ends with the same piece of sound. Response time runs from the
// moment the pictures can be tapped, after the audio. No speech recognition.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PhonologyResult, PhonologyTrial } from '../../assessment/types.ts'
import { defineStrings, fill } from '../../../i18n/index.tsx'
import { Button } from '../../../ui/components.tsx'
import type { ModuleProps } from '../types.ts'
import { IntroArt, Picture } from '../shared/pictures.tsx'
import { byTone, displayCase, skinFor } from '../shared/skin.ts'
import { BlockScreen, IntroScreen, ModuleStage, Progress, SpeakerIcon, TransitionScreen, useModuleClock, useShared, useSpeaker } from '../shared/ui.tsx'
import { NOUNS, optionOrder, PHONOLOGY_ITEMS, phonologyTrial, sharedUnit, type NounId, type PhonologyItem } from './items.ts'

const useS = defineStrings('modules.phonology', {
  pt: {
    titleKid: 'Jogo dos sons', titleTeen: 'Sons das palavras', titleAdult: 'Sons das palavras',
    leadKid: 'Escute a palavra e toque na figura que começa igual.',
    leadTeen: 'Escute a palavra e toque na figura que começa com o mesmo som.',
    leadAdult: 'Escute a palavra e toque na figura cujo nome começa com o mesmo som.',
    blockSilabaInicioTitle: 'Começa igual',
    blockSilabaInicio: 'Toque na figura que começa com o mesmo pedacinho.',
    blockSilabaFimTitle: 'Agora: termina igual',
    blockSilabaFim: 'Toque na figura que termina com o mesmo pedacinho. Bolo e galo terminam igual: lo.',
    blockFonemaTitle: 'Agora: o primeiro som',
    blockFonema: 'Preste atenção só no primeiro som da palavra. Toque na figura que começa com o mesmo som.',
    askInicio: 'Qual começa igual?', askFim: 'Qual termina igual?', askFonema: 'Qual começa com o mesmo som?',
    target: 'Palavra', options: 'Escolha uma figura',
    right: 'Isso mesmo! {a} e {b} começam com “{u}”.', rightFim: 'Isso mesmo! {a} e {b} terminam com “{u}”.',
    wrong: 'Quase! {a} e {b} começam com “{u}”.', wrongFim: 'Quase! {a} e {b} terminam com “{u}”.',
    wait: 'Escute…',
  },
  en: {
    titleKid: 'Sound game', titleTeen: 'Word sounds', titleAdult: 'Word sounds',
    leadKid: 'Listen to the word and tap the picture that starts the same way.',
    leadTeen: 'Listen to the word and tap the picture that starts with the same sound.',
    leadAdult: 'Listen to the word and tap the picture whose name starts with the same sound.',
    blockSilabaInicioTitle: 'Starts the same',
    blockSilabaInicio: 'Tap the picture that starts with the same chunk.',
    blockSilabaFimTitle: 'Now: ends the same',
    blockSilabaFim: 'Tap the picture that ends with the same chunk. Bolo and galo end the same: lo.',
    blockFonemaTitle: 'Now: the first sound',
    blockFonema: 'Listen only to the first sound of the word. Tap the picture that starts with the same sound.',
    askInicio: 'Which one starts the same?', askFim: 'Which one ends the same?', askFonema: 'Which one starts with the same sound?',
    target: 'Word', options: 'Choose a picture',
    right: 'That’s right! {a} and {b} start with “{u}”.', rightFim: 'That’s right! {a} and {b} end with “{u}”.',
    wrong: 'Almost! {a} and {b} start with “{u}”.', wrongFim: 'Almost! {a} and {b} end with “{u}”.',
    wait: 'Listen…',
  },
})

type Phase = { kind: 'intro' } | { kind: 'block'; index: number } | { kind: 'item'; index: number } | { kind: 'transition' }

/** The block instruction shown before an item, when the item starts a new block. */
function blockCue(item: PhonologyItem): string {
  return `phonology.block.${item.level}-${item.task}`
}
function startsBlock(index: number): boolean {
  if (index === 0) return false // the intro covers the first block
  const a = PHONOLOGY_ITEMS[index - 1]
  const b = PHONOLOGY_ITEMS[index]
  return a.level !== b.level || a.task !== b.task
}

export function PhonologyModule({ setup, onDone }: ModuleProps<PhonologyResult>) {
  const s = useS()
  const skin = skinFor(setup)
  const clock = useModuleClock()
  const [phase, setPhase] = useState<Phase>({ kind: 'intro' })
  const trials = useRef<PhonologyTrial[]>([])
  const measuredTotal = PHONOLOGY_ITEMS.filter((i) => !i.practice).length

  const goItem = useCallback((index: number) => {
    if (index >= PHONOLOGY_ITEMS.length) setPhase({ kind: 'transition' })
    else if (startsBlock(index)) setPhase({ kind: 'block', index })
    else setPhase({ kind: 'item', index })
  }, [])

  const finish = useCallback(() => {
    onDone({ provenance: 'real', startedAt: clock.startedAt, durationMs: Math.round(clock.elapsed()), trials: trials.current.slice() })
  }, [onDone, clock])

  const title = byTone(skin.tone, { infantil: s.titleKid, juvenil: s.titleTeen, adulto: s.titleAdult })
  const lead = byTone(skin.tone, { infantil: s.leadKid, juvenil: s.leadTeen, adulto: s.leadAdult })

  return (
    <ModuleStage skin={skin} name="phonology">
      {phase.kind === 'intro' && (
        <IntroScreen
          title={title}
          lead={lead}
          art={<IntroArt module="phonology" playful={skin.playfulArt} />}
          cue={`phonology.intro.${skin.tone}`}
          onStart={() => goItem(0)}
        />
      )}
      {phase.kind === 'block' && (
        <BlockScreen
          {...blockText(PHONOLOGY_ITEMS[phase.index], s)}
          cue={blockCue(PHONOLOGY_ITEMS[phase.index])}
          onContinue={() => setPhase({ kind: 'item', index: phase.index })}
        />
      )}
      {phase.kind === 'item' && (
        <ItemScreen
          key={PHONOLOGY_ITEMS[phase.index].id}
          item={PHONOLOGY_ITEMS[phase.index]}
          upper={skin.upper}
          done={trials.current.length}
          total={measuredTotal}
          onAnswer={(trial) => {
            if (trial) trials.current.push(trial)
            goItem(phase.index + 1)
          }}
        />
      )}
      {phase.kind === 'transition' && <TransitionScreen onDone={finish} />}
    </ModuleStage>
  )
}

function blockText(item: PhonologyItem, s: ReturnType<typeof useS>): { title: string; lead: string } {
  if (item.level === 'fonema') return { title: s.blockFonemaTitle, lead: s.blockFonema }
  if (item.task === 'fim') return { title: s.blockSilabaFimTitle, lead: s.blockSilabaFim }
  return { title: s.blockSilabaInicioTitle, lead: s.blockSilabaInicio }
}

function ItemScreen({ item, upper, done, total, onAnswer }: { item: PhonologyItem; upper: boolean; done: number; total: number; onAnswer: (t: PhonologyTrial | null) => void }) {
  const s = useS()
  const shared = useShared()
  const speak = useSpeaker()
  const options = useMemo(() => optionOrder(item), [item])
  const cues = useMemo(() => [`phonology.word.${item.target}`, ...options.map((o) => `phonology.word.${o}`)], [item, options])
  const [ready, setReady] = useState(false)
  const [chosen, setChosen] = useState<NounId | null>(null)
  const enabledAt = useRef(0)
  const answered = useRef(false)

  useEffect(() => {
    let alive = true
    void speak(cues).then(() => {
      if (!alive) return
      enabledAt.current = performance.now()
      setReady(true)
    })
    return () => {
      alive = false
    }
  }, [speak, cues])

  const choose = (o: NounId) => {
    if (!ready || answered.current) return
    answered.current = true
    const rt = performance.now() - enabledAt.current
    setChosen(o)
    if (item.practice) {
      void speak([o === item.correct ? 'phonology.practice.right' : 'phonology.practice.wrong', `phonology.word.${item.target}`, `phonology.word.${item.correct}`])
      return
    }
    // Measured: a brief neutral acknowledgement, no correctness shown.
    setTimeout(() => onAnswer(phonologyTrial(item, o, rt)), 350)
  }

  // Number keys 1–3 choose too (keyboard operation without tabbing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (n >= 1 && n <= options.length) choose(options[n - 1])
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const ask = item.level === 'fonema' ? s.askFonema : item.task === 'fim' ? s.askFim : s.askInicio
  const name = (id: NounId) => displayCase(NOUNS[id].word, { upper })
  const feedback =
    item.practice && chosen
      ? fill(
          chosen === item.correct ? (item.task === 'fim' ? s.rightFim : s.right) : item.task === 'fim' ? s.wrongFim : s.wrong,
          { a: name(item.target), b: name(item.correct), u: displayCase(sharedUnit(item), { upper }) },
        )
      : null

  return (
    <div className="mod-screen mod-task">
      <div className="mod-task-head">
        {item.practice ? <span className="mod-chip">{shared.practice}</span> : <Progress done={done} total={total} />}
      </div>
      <div className="pa-target">
        <div className="pa-card pa-card-target">
          <Picture id={item.target} label={NOUNS[item.target].word} />
        </div>
        <Button variant="secondary" className="pa-listen" onClick={() => void speak(cues)} aria-label={shared.listenAgain}>
          <SpeakerIcon />
        </Button>
      </div>
      <p className="mod-ask" aria-live="polite">{ready ? ask : s.wait}</p>
      <div className="pa-options" role="group" aria-label={s.options}>
        {options.map((o, i) => {
          const reveal = item.practice && chosen !== null
          const cls = [
            'pa-card',
            'pa-option',
            chosen === o ? 'is-chosen' : '',
            reveal && o === item.correct ? 'is-answer' : '',
          ].join(' ')
          return (
            <button
              key={o}
              type="button"
              className={cls}
              aria-disabled={!ready || chosen !== null}
              aria-keyshortcuts={String(i + 1)}
              onClick={() => choose(o)}
            >
              <Picture id={o} label={NOUNS[o].word} />
            </button>
          )
        })}
      </div>
      <div className="mod-feedback" aria-live="polite">
        {feedback && (
          <>
            <p>{feedback}</p>
            <Button onClick={() => onAnswer(null)} autoFocus>
              {shared.continue}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
