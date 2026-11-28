// The fixed reading texts: one warm-up, three oral texts and one silent text
// per age band. Written for this project (no third-party text). Line breaks
// are part of the instrument: every reader sees the same lines. 6-9 texts use
// short, frequent words; letter case is applied at pick time (./pick.ts).
// Every text passes validateText (./validate.test.ts).

import type { ReadingText } from '@dyssolution/gaze'
import type { AgeBand } from '../assessment/types.ts'

export type TextRole = 'warmup' | 'oral' | 'silent'

export interface TextSet {
  warmup: ReadingText
  oral: [ReadingText, ReadingText, ReadingText]
  silent: ReadingText
}

/** Operator-facing titles, PT and EN (the texts themselves stay in PT-BR). */
export const TEXT_TITLES: Record<string, { pt: string; en: string }> = {}

function t(id: string, title: { pt: string; en: string }, lines: string[]): ReadingText {
  TEXT_TITLES[id] = title
  return { id, language: 'pt-BR', origin: 'authored', lines }
}

export const READING_TEXTS: Record<AgeBand, TextSet> = {
  '6-9': {
    warmup: t('6-9.aquecimento', { pt: 'O sol', en: 'The sun' }, [
      'O sol saiu cedo hoje.',
      'A Bia abriu a janela.',
      'O dia vai ser bonito.',
    ]),
    oral: [
      t('6-9.oral-1', { pt: 'O gato e a bola', en: 'The cat and the ball' }, [
        'O gato viu uma bola.',
        'A bola rolou na rua.',
        'O gato correu atrás.',
        'Agora a bola é dele.',
      ]),
      t('6-9.oral-2', { pt: 'A horta da Lia', en: "Lia's garden" }, [
        'A Lia tem uma horta.',
        'Ela rega as plantas.',
        'O milho já está alto.',
        'Amanhã ela vai colher.',
      ]),
      t('6-9.oral-3', { pt: 'O barco de papel', en: 'The paper boat' }, [
        'O vovô fez um barco.',
        'O barco é de papel.',
        'Nós fomos até o rio.',
        'O barco desceu sozinho.',
      ]),
    ],
    silent: t('6-9.silenciosa', { pt: 'A chuva', en: 'The rain' }, [
      'Caiu uma chuva forte.',
      'O pato ficou feliz.',
      'Ele nadou na lagoa.',
      'Depois o céu ficou azul.',
    ]),
  },
  '10-17': {
    warmup: t('10-17.aquecimento', { pt: 'O ônibus', en: 'The bus' }, [
      'Hoje o ônibus chegou mais cedo.',
      'Todo mundo correu para a porta.',
      'Ainda deu tempo de pegar um lugar.',
    ]),
    oral: [
      t('10-17.oral-1', { pt: 'A feira de ciências', en: 'The science fair' }, [
        'A escola fez uma feira de ciências.',
        'O grupo da Júlia montou um vulcão.',
        'Quando a mistura borbulhou, a sala',
        'inteira aplaudiu. O professor riu e',
        'disse que o vulcão merecia um prêmio.',
      ]),
      t('10-17.oral-2', { pt: 'O gato da biblioteca', en: 'The library cat' }, [
        'Na biblioteca do bairro mora um gato.',
        'Ele dorme sempre na mesma cadeira,',
        'perto da janela que pega sol à tarde.',
        'Os leitores já aprenderam a sentar',
        'em outro lugar para não acordar o gato.',
      ]),
      t('10-17.oral-3', { pt: 'Os dois minutos', en: 'The last two minutes' }, [
        'Faltavam dois minutos para o fim.',
        'O time perdia por um gol e a torcida',
        'estava quieta. Então o Caio chutou',
        'de longe, a bola bateu na trave e',
        'entrou. Ninguém acreditou no que viu.',
      ]),
    ],
    silent: t('10-17.silenciosa', { pt: 'O farol', en: 'The lighthouse' }, [
      'O farol da ilha funciona há cem anos.',
      'Toda noite, a luz gira devagar e avisa',
      'os barcos onde ficam as pedras. Hoje',
      'tudo é automático, mas uma senhora',
      'ainda sobe a escada para limpar o vidro.',
    ]),
  },
  '18+': {
    warmup: t('18+.aquecimento', { pt: 'As chaves', en: 'The keys' }, [
      'Antes de sair, ela conferiu as chaves,',
      'a carteira e o guarda-chuva. Lá fora,',
      'o céu parecia limpo, mas ventava muito.',
    ]),
    oral: [
      t('18+.oral-1', { pt: 'O mercado', en: 'The market' }, [
        'O mercado municipal abre às seis horas.',
        'Os primeiros a chegar são os feirantes,',
        'que arrumam as frutas em pilhas perfeitas.',
        'Às oito, o corredor central já está cheio',
        'e o cheiro de café toma conta do prédio.',
      ]),
      t('18+.oral-2', { pt: 'A estação', en: 'The station' }, [
        'A estação antiga virou um centro cultural.',
        'Onde antes se vendiam passagens, hoje há',
        'uma pequena livraria e uma sala de cinema.',
        'Os trilhos continuam lá, cobertos de grama,',
        'lembrando a quem passa como a cidade nasceu.',
      ]),
      t('18+.oral-3', { pt: 'A ponte', en: 'The bridge' }, [
        'Durante a reforma da ponte, os moradores',
        'atravessavam o rio de barco. A travessia',
        'levava dez minutos e virou um encontro.',
        'Quando a obra terminou, muita gente sentiu',
        'falta daquela conversa calma sobre a água.',
      ]),
    ],
    silent: t('18+.silenciosa', { pt: 'A praça', en: 'The square' }, [
      'No fim da tarde, a praça muda de ritmo.',
      'Os vendedores recolhem as barracas, as',
      'crianças voltam da escola e os bancos se',
      'enchem de gente que só quer ver o tempo',
      'passar um pouco antes de voltar para casa.',
    ]),
  },
}

/** Longest line allowed per band, in characters (shorter lines for younger readers). */
export const MAX_CHARS: Record<AgeBand, number> = { '6-9': 26, '10-17': 40, '18+': 44 }
