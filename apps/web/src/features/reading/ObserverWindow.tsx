// Rendered at #/observer in a second window ("Modo apresentação"), for a
// projector. Listens to the reading tab over BroadcastChannel; Shift+R (or the
// button while idle) plays the pre-recorded session here instead.
//   #/observer/demo    starts the pre-recorded session at once
//   #/observer/replay  previews the result-screen replay on the pre-recorded texts

import { useEffect, useState } from 'react'
import { useLang } from '../../i18n/index.tsx'
import { Button, Card } from '../../ui/components.tsx'
import type { OralReadingResult } from '../assessment/types.ts'
import { channelSource, type MessageSource } from './channel.ts'
import { ObserverView } from './ObserverView.tsx'
import { loadPrerecorded, playPrerecorded, prerecordedOralResult } from './playPrerecorded.ts'
import { ReadingReplay } from './ReadingReplay.tsx'
import { useReadingStrings } from './strings.ts'
import './reading.css'

export function ObserverWindow() {
  if (location.hash.startsWith('#/observer/replay')) return <ReplayPreview />
  return <LiveObserver />
}

/** #/observer/replay: the result-screen replay on the pre-recorded texts, for previewing the component. */
function ReplayPreview() {
  const [result, setResult] = useState<OralReadingResult | null>(null)
  useEffect(() => {
    void loadPrerecorded().then((sess) => setResult(prerecordedOralResult(sess)))
  }, [])
  return (
    <main className="screen">
      {result?.texts.map((t) => (
        <Card key={t.textId}>
          <ReadingReplay text={t} provenance={result.provenance} />
        </Card>
      ))}
    </main>
  )
}

function LiveObserver() {
  const s = useReadingStrings()
  const { lang, setLang } = useLang()
  const [local, setLocal] = useState<ReturnType<typeof playPrerecorded> | null>(null)

  useEffect(() => {
    document.title = s.observerTitle
    document.documentElement.classList.add('rd-observer-page')
    return () => document.documentElement.classList.remove('rd-observer-page')
  }, [s.observerTitle])

  const playLocal = () => {
    local?.stop()
    const p = playPrerecorded({ broadcast: false, lang })
    setLocal(p)
    void p.done.then(() => setLocal((cur) => (cur === p ? null : cur)))
  }

  // #/observer/demo starts the pre-recorded session right away.
  useEffect(() => {
    if (!location.hash.startsWith('#/observer/demo')) return
    const p = playPrerecorded({ broadcast: false, lang })
    setLocal(p)
    return () => p.stop()
  }, []) // once, on open; the language at that moment titles the texts

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.shiftKey && (e.key === 'R' || e.key === 'r')) playLocal()
      if (e.key === 'Escape') setLocal((cur) => (cur?.stop(), null))
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const source: MessageSource = local ? local.source : channelSource

  return (
    <div className="rd-observer-shell">
      <ObserverView
        key={local ? 'local' : 'live'}
        source={source}
        variant="window"
        showNumbers
        controls={
          <span className="rd-obs-controls">
            <button type="button" className="rd-lang" onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')} aria-label="Idioma / Language">
              {lang === 'pt' ? 'EN' : 'PT'}
            </button>
          </span>
        }
        idle={
          <div className="rd-obs-wait">
            <p className="rd-obs-wait-title">{s.observerWaiting}</p>
            <p>{s.observerWaitingHint}</p>
            <Button variant="secondary" onClick={playLocal}>{s.observerPlayDemo}</Button>
          </div>
        }
      />
    </div>
  )
}
