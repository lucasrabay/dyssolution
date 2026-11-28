// Development page of the core pair, opened with `?check=1&session=1`. It
// hands the session a small request, a silent reading and one aloud, and
// shows the record that comes back, as JSON: the session contract seen from
// outside, with nothing of the product around it.
//
// With `&sim=1` it runs without a camera, on the simulated estimator, which
// is what `npm run e2e` does. It passes no microphone, so the reading aloud
// reports 'no-microphone': the voice side is tested in record.test.ts.

import type { SessionRecord, SessionRequest } from '@dyssolution/gaze'
import { useEffect, useState } from 'react'
import type { Provenance } from '../assessment/types.ts'
import { releaseGaze } from './engine.ts'
import { ReadingSession } from './ReadingSession.tsx'
import { useSessionStrings } from './strings.ts'

const REQUEST: SessionRequest = {
  screenWidthCm: null,
  readings: [
    {
      mode: 'silent',
      text: {
        id: 'check.silenciosa',
        language: 'pt-BR',
        origin: 'authored',
        lines: [
          'O barco saiu cedo do porto',
          'e seguiu devagar pelo rio.',
          'Na margem, as garças olhavam',
          'a água calma da manhã fria.',
        ],
      },
    },
    {
      mode: 'aloud',
      text: {
        id: 'check.voz-alta',
        language: 'pt-BR',
        origin: 'authored',
        lines: [
          'A feira abre toda quarta',
          'na praça perto da escola.',
          'Tem fruta, queijo e pastel',
          'e gente conversando alto.',
        ],
      },
    },
  ],
}

export function SessionCheck() {
  const s = useSessionStrings()
  const [done, setDone] = useState<{ record: SessionRecord; provenance: Provenance } | null>(null)

  // Leaving the page turns the camera off.
  useEffect(() => () => releaseGaze(), [])

  if (!done) return <ReadingSession request={REQUEST} onDone={(record, info) => setDone({ record, provenance: info.provenance })} />

  return (
    <main className="page check">
      <h1>Registro da sessão</h1>
      <p className="notice">
        Página de desenvolvimento. O vídeo e o som são analisados neste navegador: não são gravados nem enviados. Não é um
        instrumento de diagnóstico.
      </p>
      {done.provenance === 'simulado' && <p role="note">{s.calSimulatedResult}</p>}
      <pre data-testid="session-record" data-provenance={done.provenance}>
        {JSON.stringify(done.record, null, 2)}
      </pre>
    </main>
  )
}
