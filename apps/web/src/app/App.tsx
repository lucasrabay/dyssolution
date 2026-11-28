import { CONTRACT_VERSION } from '@dyssolution/gaze'
import { useEffect, useState } from 'react'
import { getHealth } from '../lib/api.ts'

type ServerState = 'checking' | 'connected' | 'unreachable' | 'mismatch'

const SERVER_TEXT: Record<ServerState, string> = {
  checking: 'verificando…',
  connected: 'conectado',
  unreachable: 'sem resposta. Rode "npm run dev" na raiz do projeto.',
  mismatch: 'conectado, mas com outra versão do contrato. Reinicie o servidor.',
}

/**
 * Placeholder shell. It shows that the three parts are wired together: this
 * app, the server (through /api) and the gaze package (the contract version).
 */
export function App() {
  const [server, setServer] = useState<ServerState>('checking')

  useEffect(() => {
    let cancelled = false
    getHealth()
      .then((health) => {
        if (!cancelled) setServer(health.contractVersion === CONTRACT_VERSION ? 'connected' : 'mismatch')
      })
      .catch(() => {
        if (!cancelled) setServer('unreachable')
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main className="page">
      <h1>Dyssolution</h1>
      <p className="lead">Leitura acompanhada pela webcam.</p>
      <p className="notice">Projeto em construção. Não é um instrumento de diagnóstico.</p>

      <dl className="status">
        <dt>Servidor</dt>
        <dd data-testid="server-state" data-state={server}>
          {SERVER_TEXT[server]}
        </dd>
        <dt>Contrato da sessão</dt>
        <dd>versão {CONTRACT_VERSION}</dd>
      </dl>
    </main>
  )
}
