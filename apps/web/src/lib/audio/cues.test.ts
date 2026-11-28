import { describe, expect, it } from 'vitest'
import { pickVoice, type VoiceLike } from './cues.ts'

const v = (name: string, lang: string, localService = true): VoiceLike => ({ name, lang, localService })

// What Chrome on a Mac lists, in its order.
const MAC = [
  v('Eddy (Português (Brasil))', 'pt-BR'),
  v('Flo (Português (Brasil))', 'pt-BR'),
  v('Vovó (Português (Brasil))', 'pt-BR'),
  v('Rocko (Português (Brasil))', 'pt-BR'),
  v('Luciana', 'pt-BR'),
  v('Joana', 'pt-PT'),
  v('Google português do Brasil', 'pt-BR', false),
  v('Samantha', 'en-US'),
  v('Albert', 'en-US'),
]

describe('choosing the voice for spoken instructions', () => {
  it('never picks a novelty voice, even when it comes first', () => {
    expect(pickVoice(MAC, 'pt')?.name).toBe('Luciana')
    expect(pickVoice(MAC, 'en')?.name).toBe('Samantha')
  })
  it('prefers a premium or enhanced voice when the device has one', () => {
    expect(pickVoice([...MAC, v('Luciana (Premium)', 'pt-BR')], 'pt')?.name).toBe('Luciana (Premium)')
  })
  it('never uses a network voice', () => {
    expect(pickVoice([v('Google português do Brasil', 'pt-BR', false)], 'pt')).toBeNull()
  })
  it('stays silent rather than speak with a robotic voice', () => {
    expect(pickVoice([v('Eddy (Português (Brasil))', 'pt-BR'), v('Zarvox', 'en-US')], 'pt')).toBeNull()
  })
  it('prefers Brazilian Portuguese over European', () => {
    expect(pickVoice([v('Joana', 'pt-PT'), v('Francisca', 'pt-BR')], 'pt')?.name).toBe('Francisca')
  })
})
