// Nomeação rápida (RAN) by voice. A 5 × 10 grid named aloud as fast as
// possible. Timing comes from on-device voice-activity detection: first voice
// onset → last voice offset, pauses over 500 ms, segments. The screen shows a
// live microphone level only, never a transcript. Audio is analysed in memory
// and never recorded or sent.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { RanKind, RanResult } from '../../assessment/types.ts'
import { startVad, type Vad } from '../../../lib/audio/vad.ts'
import { defineStrings } from '../../../i18n/index.tsx'
import { Button } from '../../../ui/components.tsx'
import type { ModuleProps } from '../types.ts'
import { IntroArt, Picture } from '../shared/pictures.tsx'
import { byTone, skinFor } from '../shared/skin.ts'
import { IntroScreen, ModuleStage, TransitionScreen, useModuleClock, useShared, useSpeaker } from '../shared/ui.tsx'
import { RAN_COLS, RAN_SETS, ranGrid, ranKindFor, ranResult, summarizeRan, type RanSymbol } from './grid.ts'

const useS = defineStrings('modules.ran', {
  pt: {
    titleKid: 'Diga o nome bem rápido', titleTeen: 'Nomeação rápida', titleAdult: 'Nomeação rápida',
    leadKid: 'Diga em voz alta o nome das figuras, o mais rápido que conseguir, sem pular nenhuma.',
    leadTeen: 'Diga em voz alta o nome de cada item da grade, o mais rápido que conseguir, sem pular nenhum.',
    leadAdult: 'Diga em voz alta o nome de cada item da grade, o mais rápido possível, sem pular nenhum.',
    micAsk: 'Vamos usar o microfone. O som é analisado só neste aparelho e não é gravado.',
    practiceTitle: 'Primeiro, um treino',
    practiceLead: 'Diga o nome de cada um destes, da esquerda para a direita.',
    hearing: 'Estou ouvindo você!',
    notHearing: 'Ainda não ouvi sua voz. Fale um pouco mais alto.',
    readyTitle: 'Agora a grade inteira',
    readyLead: 'Comece pela primeira linha, da esquerda para a direita. Se errar, continue. Toque em Começar e fale.',
    finished: 'Terminei',
    retryTitle: 'Não consegui ouvir',
    retryLead: 'Vamos tentar de novo, falando um pouco mais alto e mais perto do aparelho.',
    tryAgain: 'Tentar de novo',
    skip: 'Pular esta tarefa',
    mic: 'Nível do microfone',
    grid: 'Grade para nomear',
  },
  en: {
    titleKid: 'Say the names quickly', titleTeen: 'Rapid naming', titleAdult: 'Rapid naming',
    leadKid: 'Say the names of the pictures out loud, as fast as you can, without skipping any.',
    leadTeen: 'Say the name of each item in the grid out loud, as fast as you can, without skipping any.',
    leadAdult: 'Say the name of each item in the grid out loud, as fast as possible, without skipping any.',
    micAsk: 'We will use the microphone. Sound is analysed only on this device and is not recorded.',
    practiceTitle: 'First, a practice',
    practiceLead: 'Say the name of each of these, from left to right.',
    hearing: 'I can hear you!',
    notHearing: "I haven't heard your voice yet. Speak a little louder.",
    readyTitle: 'Now the whole grid',
    readyLead: 'Start at the first row, from left to right. If you make a mistake, keep going. Tap Start and speak.',
    finished: "I'm done",
    retryTitle: "I couldn't hear",
    retryLead: "Let's try again, speaking a little louder and closer to the device.",
    tryAgain: 'Try again',
    skip: 'Skip this task',
    mic: 'Microphone level',
    grid: 'Grid to name',
  },
})

/** Stop naming after this much silence once speech has started, or at the cap. */
const SILENCE_END_MS = 6000
const MAX_MS = 90000

type Phase = 'intro' | 'practice' | 'ready' | 'grid' | 'retry' | 'transition'

export function RanModule({ setup, onDone, onSkip }: ModuleProps<RanResult>) {
  const s = useS()
  const skin = skinFor(setup)
  const clock = useModuleClock()
  const kind = ranKindFor(setup)
  const [phase, setPhase] = useState<Phase>('intro')
  const vad = useRef<Vad | null>(null)
  const vadT0 = useRef(0)
  const attempts = useRef(0)
  const result = useRef<RanResult | null>(null)

  useEffect(() => () => vad.current?.stop(), [])

  const startMic = async () => {
    try {
      vad.current = await startVad()
      vadT0.current = performance.now()
      setPhase('practice')
    } catch {
      onSkip('permission')
    }
  }

  const onGridDone = (gridAt: number, endAt: number) => {
    const v = vad.current
    const timing = summarizeRan(v ? v.segments() : [], gridAt, endAt)
    attempts.current++
    if (timing.totalMs === null) {
      setPhase('retry')
      return
    }
    v?.stop()
    vad.current = null
    result.current = ranResult(kind, timing, clock.startedAt, clock.elapsed())
    setPhase('transition')
  }

  const title = byTone(skin.tone, { infantil: s.titleKid, juvenil: s.titleTeen, adulto: s.titleAdult })
  const lead = byTone(skin.tone, { infantil: s.leadKid, juvenil: s.leadTeen, adulto: s.leadAdult })

  return (
    <ModuleStage skin={skin} name="ran">
      {phase === 'intro' && (
        <IntroScreen
          title={title}
          lead={`${lead} ${s.micAsk}`}
          art={<IntroArt module="ran" playful={skin.playfulArt} />}
          cue={`ran.intro.${skin.tone}`}
          onStart={() => void startMic()}
        />
      )}
      {phase === 'practice' && vad.current && <Practice kind={kind} vad={vad.current} onDone={() => setPhase('ready')} />}
      {phase === 'ready' && <Ready onStart={() => setPhase('grid')} />}
      {phase === 'grid' && vad.current && <Grid kind={kind} vad={vad.current} vadT0={vadT0.current} onDone={onGridDone} />}
      {phase === 'retry' && (
        <div className="mod-screen mod-block">
          <h1 className="mod-title">{s.retryTitle}</h1>
          <p className="mod-lead">{s.retryLead}</p>
          <div className="mod-actions">
            <Button variant="secondary" onClick={() => onSkip('quality')}>{s.skip}</Button>
            {attempts.current < 2 && <Button onClick={() => setPhase('ready')} autoFocus>{s.tryAgain}</Button>}
          </div>
        </div>
      )}
      {phase === 'transition' && <TransitionScreen onDone={() => result.current && onDone(result.current)} />}
    </ModuleStage>
  )
}

function useLevel(vad: Vad): number {
  const [level, setLevel] = useState(0)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      // -60 dBFS (silence) … -10 dBFS (loud speech) → 0…1
      setLevel(Math.max(0, Math.min(1, (vad.level() + 60) / 50)))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [vad])
  return level
}

function MicMeter({ vad }: { vad: Vad }) {
  const s = useS()
  const level = useLevel(vad)
  return (
    <div className="ran-mic" role="meter" aria-label={s.mic} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)}>
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
        <path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="ran-mic-track">
        <div className="ran-mic-fill" style={{ transform: `scaleX(${level})` }} />
      </div>
    </div>
  )
}

function SymbolView({ sym, kind }: { sym: RanSymbol; kind: RanKind }) {
  if (kind === 'objetos') return <Picture id={sym.id} />
  if (kind === 'cores') return <span className="ran-swatch" style={{ background: sym.color }} />
  return <span className="ran-glyph">{sym.glyph}</span>
}

function Practice({ kind, vad, onDone }: { kind: RanKind; vad: Vad; onDone: () => void }) {
  const s = useS()
  const shared = useShared()
  const speak = useSpeaker()
  const [heard, setHeard] = useState(false)
  const [slow, setSlow] = useState(false)
  const cues = useMemo(() => (kind === 'objetos' || kind === 'cores' ? ['ran.practice', `ran.names.${kind}`] : ['ran.practice']), [kind])
  const base = useRef(vad.segments().length)

  useEffect(() => {
    let alive = true
    void speak(cues).then(() => {
      if (alive) base.current = vad.segments().length // ignore our own prompt
    })
    const poll = setInterval(() => {
      if (vad.segments().length > base.current) setHeard(true)
    }, 200)
    const late = setTimeout(() => setSlow(true), 9000)
    return () => {
      alive = false
      clearInterval(poll)
      clearTimeout(late)
    }
  }, [speak, cues, vad])

  return (
    <div className="mod-screen mod-task">
      <span className="mod-chip">{shared.practice}</span>
      <h1 className="mod-title">{s.practiceTitle}</h1>
      <p className="mod-lead">{s.practiceLead}</p>
      <div className={`ran-row ran-${kind}`} aria-hidden="true">
        {RAN_SETS[kind].map((sym) => (
          <div key={sym.id} className="ran-cell">
            <SymbolView sym={sym} kind={kind} />
          </div>
        ))}
      </div>
      <MicMeter vad={vad} />
      <p className="mod-feedback-line" aria-live="polite">{heard ? s.hearing : slow ? s.notHearing : ' '}</p>
      <div className="mod-actions">
        <Button onClick={onDone} autoFocus>{shared.ready}</Button>
      </div>
    </div>
  )
}

function Ready({ onStart }: { onStart: () => void }) {
  const s = useS()
  const shared = useShared()
  const speak = useSpeaker()
  useEffect(() => {
    void speak(['ran.ready'])
  }, [speak])
  return (
    <div className="mod-screen mod-block">
      <h1 className="mod-title">{s.readyTitle}</h1>
      <p className="mod-lead">{s.readyLead}</p>
      <div className="mod-actions">
        <Button onClick={onStart} autoFocus>{shared.start}</Button>
      </div>
    </div>
  )
}

function Grid({ kind, vad, vadT0, onDone }: { kind: RanKind; vad: Vad; vadT0: number; onDone: (gridAtMs: number, endAtMs: number) => void }) {
  const s = useS()
  const cells = useMemo(() => ranGrid(kind), [kind])
  const byId = useMemo(() => new Map(RAN_SETS[kind].map((x) => [x.id, x])), [kind])
  const gridAt = useRef<number | null>(null)
  const ended = useRef(false)

  const end = useCallback(() => {
    if (ended.current || gridAt.current === null) return
    ended.current = true
    onDone(gridAt.current, performance.now() - vadT0)
  }, [onDone, vadT0])

  useEffect(() => {
    // Time zero: the first frame with the grid painted, on the detector's clock.
    const raf = requestAnimationFrame(() => {
      gridAt.current = performance.now() - vadT0
    })
    const watch = setInterval(() => {
      if (gridAt.current === null) return
      const now = performance.now() - vadT0
      const segs = vad.segments().filter((x) => x.endMs > (gridAt.current ?? 0))
      const last = segs[segs.length - 1]
      if (now - gridAt.current > MAX_MS) end()
      else if (last && !vad.speaking() && now - last.endMs > SILENCE_END_MS) end()
    }, 250)
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(watch)
    }
  }, [vad, vadT0, end])

  return (
    <div className="mod-screen ran-stage">
      <div className={`ran-grid ran-${kind}`} role="img" aria-label={s.grid} style={{ gridTemplateColumns: `repeat(${RAN_COLS}, 1fr)` }}>
        {cells.map((id, i) => (
          <div key={i} className="ran-cell">
            <SymbolView sym={byId.get(id)!} kind={kind} />
          </div>
        ))}
      </div>
      <div className="ran-foot">
        <MicMeter vad={vad} />
        <Button variant="secondary" onClick={end}>{s.finished}</Button>
      </div>
    </div>
  )
}
