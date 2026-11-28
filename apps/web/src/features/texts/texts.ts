// The fixed reading texts: one warm-up, three oral texts and one silent text
// per text set. Written for this project (no third-party text). Line breaks
// are part of the instrument: every reader of a set sees the same lines.
//
// A measured text is one or more screens of 3 to 5 lines read one after the
// other and scored as one text. Children read about 46 words per text and
// adults about 230 to 250, which no single screen of 3 to 5 large lines can
// hold; docs/decisions/0006-three-age-bands.md and
// research/findings/D-E-test-text.md say why. Screens break at the end of a
// sentence. Every screen passes validateText (./validate.test.ts).
//
// Letter case is applied at pick time (./pick.ts).

import type { ReadingText } from '@dyssolution/gaze'

/**
 * grade3      3º ano
 * grades4to5  4º and 5º ano
 * teens       6º ano to the end of secondary school, the texts of the first build
 * adults      18 and over
 */
export type TextSetId = 'grade3' | 'grades4to5' | 'teens' | 'adults'

export type TextRole = 'warmup' | 'oral' | 'silent'

/** One multiple-choice question asked after a measured text, to check it was read. */
export interface ComprehensionQuestion {
  prompt: string
  options: readonly string[]
  /** Index of the right option in `options`. */
  answer: number
}

/** A text that is scored: its screens in reading order and its question. */
export interface MeasuredText {
  id: string
  screens: readonly ReadingText[]
  question: ComprehensionQuestion
}

export interface TextSet {
  id: TextSetId
  warmup: ReadingText
  oral: readonly [MeasuredText, MeasuredText, MeasuredText]
  silent: MeasuredText
}

/** Screen ids are the text id plus this and the screen number from 1. */
export const SCREEN_MARK = '.tela-'

/** Operator-facing titles, PT and EN (the texts themselves stay in PT-BR), by text id. */
export const TEXT_TITLES: Record<string, { pt: string; en: string }> = {}

function t(id: string, title: { pt: string; en: string }, lines: string[]): ReadingText {
  TEXT_TITLES[id] = title
  return { id, language: 'pt-BR', origin: 'authored', lines }
}

function m(id: string, title: { pt: string; en: string }, question: ComprehensionQuestion, screens: string[][]): MeasuredText {
  TEXT_TITLES[id] = title
  return {
    id,
    question,
    screens: screens.map((lines, i) => ({ id: `${id}${SCREEN_MARK}${i + 1}`, language: 'pt-BR', origin: 'authored', lines })),
  }
}

export const READING_TEXTS: Record<TextSetId, TextSet> = {
  // 3º ano (8 a 9 anos): short frequent words, lines of at most 26 characters.
  grade3: {
    id: 'grade3',
    warmup: t('grade3.aquecimento', { pt: 'O sol', en: 'The sun' }, [
      'O sol saiu cedo hoje.',
      'A Bia abriu a janela.',
      'O dia vai ser bonito.',
    ]),
    oral: [
    m(
      'grade3.oral-1',
      { pt: 'O cachorro do parque', en: 'The dog in the park' },
      { prompt: 'O que o cachorro tinha na boca?', options: ['Um osso', 'Uma bola vermelha', 'Um galho'], answer: 1 },
      [
        [
          'Lia acordou cedo no',
          'sábado. Ela foi ao',
          'parque com o pai.',
        ],
        [
          'O céu estava azul. Perto',
          'do lago, Lia viu um',
          'cachorro com uma bola',
          'vermelha na boca. O',
          'cachorro correu até ela.',
        ],
        [
          'Lia jogou a bola',
          'bem longe, e ele foi',
          'buscar. Depois disso,',
          'os dois brincaram',
          'juntos a manhã toda.',
        ],
      ],
    ),
    m(
      'grade3.oral-2',
      { pt: 'A semente', en: 'The seed' },
      { prompt: 'De que cor era a flor?', options: ['Amarela', 'Vermelha', 'Azul'], answer: 0 },
      [
        [
          'Davi plantou uma semente',
          'num vaso. Todo dia,',
          'ele molhava a terra.',
        ],
        [
          'Uma semana depois,',
          'nasceu uma folha. Ela',
          'era verde. Davi media',
          'a planta com uma régua.',
        ],
        [
          'Ela crescia um pouco',
          'a cada dia. No fim do',
          'mês, abriu uma flor',
          'amarela. Davi levou',
          'a flor para a escola.',
        ],
      ],
    ),
    m(
      'grade3.oral-3',
      { pt: 'O museu', en: 'The museum' },
      { prompt: 'Como a turma foi ao museu?', options: ['De trem', 'A pé', 'De ônibus'], answer: 2 },
      [
        [
          'A turma foi ao museu de',
          'ônibus. Lá dentro havia',
          'ossos de dinossauro.',
        ],
        [
          'O maior osso era mais',
          'alto que a professora!',
          'Ana tirou uma foto',
          'dele, e Pedro desenhou',
          'o dinossauro no caderno.',
        ],
        [
          'Na volta, todos cantaram',
          'juntos no ônibus. Foi um',
          'passeio muito divertido!',
        ],
      ],
    ),
    ],
    silent: m(
      'grade3.silenciosa',
      { pt: 'O chapéu do vovô', en: 'Grandpa\'s hat' },
      { prompt: 'Onde o chapéu parou?', options: ['Numa poça', 'Numa árvore', 'No telhado'], answer: 1 },
      [
        [
          'O vento levou o chapéu',
          'do vovô. O chapéu voou',
          'por cima do muro. Nina',
          'correu atrás dele. Ela',
          'pulou uma poça de água.',
        ],
        [
          'O chapéu parou numa',
          'árvore. Nina subiu',
          'num banco e pegou o',
          'chapéu. O vovô riu e',
          'deu um abraço nela.',
        ],
      ],
    ),
  },
  // 4º e 5º ano (9 a 11 anos): longer sentences, lines of at most 32 characters.
  grades4to5: {
    id: 'grades4to5',
    warmup: t('grades4to5.aquecimento', { pt: 'O sol', en: 'The sun' }, [
      'O sol saiu cedo hoje.',
      'A Bia abriu a janela.',
      'O dia vai ser bonito.',
    ]),
    oral: [
    m(
      'grades4to5.oral-1',
      { pt: 'As fases da lua', en: 'The phases of the moon' },
      { prompt: 'Onde Marina leu sobre a luz da lua?', options: ['Num jornal', 'Na biblioteca', 'Na internet'], answer: 1 },
      [
        [
          'Marina queria descobrir por que',
          'a lua muda de forma. Durante',
          'um mês, ela observou o céu',
          'e anotou tudo num caderno.',
        ],
        [
          'Percebeu que a parte iluminada',
          'crescia e depois diminuía.',
          'Na biblioteca, leu que a',
          'lua não tem luz própria. Ela',
          'apenas reflete a luz do sol.',
        ],
      ],
    ),
    m(
      'grades4to5.oral-2',
      { pt: 'O treino de natação', en: 'Swimming practice' },
      { prompt: 'Em que lugar Caio ficou no campeonato?', options: ['Em segundo lugar', 'Em primeiro lugar', 'Em terceiro lugar'], answer: 0 },
      [
        [
          'Caio treinava natação',
          'três vezes por semana. No',
          'começo, ele se cansava antes',
          'de atravessar a piscina.',
        ],
        [
          'O treinador ensinou Caio',
          'a respirar com calma e a',
          'mexer os braços devagar.',
        ],
        [
          'Depois de dois meses,',
          'ele já nadava sem parar.',
          'No campeonato da escola,',
          'ficou em segundo lugar.',
        ],
      ],
    ),
    m(
      'grades4to5.oral-3',
      { pt: 'O barco a vento', en: 'The wind boat' },
      { prompt: 'O que eles colocaram no fundo do barco?', options: ['Areia', 'Moedas', 'Pedras'], answer: 2 },
      [
        [
          'Na feira de ciências, Júlia',
          'e Tomás construíram um barco',
          'movido pelo vento. Usaram',
          'garrafas vazias, palitos e',
          'um pedaço de pano como vela.',
        ],
        [
          'Antes da apresentação,',
          'testaram o barco numa bacia',
          'com água. Ele virou duas',
          'vezes. Então colocaram pedras',
          'no fundo para equilibrá-lo.',
        ],
      ],
    ),
    ],
    silent: m(
      'grades4to5.silenciosa',
      { pt: 'O aquário', en: 'The aquarium' },
      { prompt: 'O que havia de errado com a água?', options: ['Estava suja', 'Estava fria demais', 'Estava salgada'], answer: 1 },
      [
        [
          'Toda manhã, Beatriz alimentava',
          'os peixes do aquário da',
          'escola. Um dia, notou que um',
          'deles estava parado no fundo.',
        ],
        [
          'Avisou a professora, que mediu',
          'a temperatura e descobriu que a',
          'água estava fria demais. A turma',
          'comprou um aquecedor pequeno,',
          'e o peixe voltou a nadar.',
        ],
      ],
    ),
  },
  // 6º ano ao ensino médio (10 a 17 anos): the texts of the first build, one screen each, with questions added. Not covered by the research.
  teens: {
    id: 'teens',
    warmup: t('10-17.aquecimento', { pt: 'O ônibus', en: 'The bus' }, [
      'Hoje o ônibus chegou mais cedo.',
      'Todo mundo correu para a porta.',
      'Ainda deu tempo de pegar um lugar.',
    ]),
    oral: [
    m(
      '10-17.oral-1',
      { pt: 'A feira de ciências', en: 'The science fair' },
      { prompt: 'O que o grupo da Júlia montou?', options: ['Um vulcão', 'Um foguete', 'Um robô'], answer: 0 },
      [
        [
          'A escola fez uma feira de ciências.',
          'O grupo da Júlia montou um vulcão.',
          'Quando a mistura borbulhou, a sala',
          'inteira aplaudiu. O professor riu e',
          'disse que o vulcão merecia um prêmio.',
        ],
      ],
    ),
    m(
      '10-17.oral-2',
      { pt: 'O gato da biblioteca', en: 'The library cat' },
      { prompt: 'Onde o gato dorme?', options: ['No balcão da entrada', 'Numa cadeira perto da janela', 'Embaixo de uma estante'], answer: 1 },
      [
        [
          'Na biblioteca do bairro mora um gato.',
          'Ele dorme sempre na mesma cadeira,',
          'perto da janela que pega sol à tarde.',
          'Os leitores já aprenderam a sentar',
          'em outro lugar para não acordar o gato.',
        ],
      ],
    ),
    m(
      '10-17.oral-3',
      { pt: 'Os dois minutos', en: 'The last two minutes' },
      { prompt: 'Como saiu o gol do time?', options: ['De pênalti', 'Num chute de longe', 'De cabeça'], answer: 1 },
      [
        [
          'Faltavam dois minutos para o fim.',
          'O time perdia por um gol e a torcida',
          'estava quieta. Então o Caio chutou',
          'de longe, a bola bateu na trave e',
          'entrou. Ninguém acreditou no que viu.',
        ],
      ],
    ),
    ],
    silent: m(
      '10-17.silenciosa',
      { pt: 'O farol', en: 'The lighthouse' },
      { prompt: 'Quem ainda sobe a escada do farol?', options: ['Um pescador', 'Uma senhora', 'O prefeito'], answer: 1 },
      [
        [
          'O farol da ilha funciona há cem anos.',
          'Toda noite, a luz gira devagar e avisa',
          'os barcos onde ficam as pedras. Hoje',
          'tudo é automático, mas uma senhora',
          'ainda sobe a escada para limpar o vidro.',
        ],
      ],
    ),
  },
  // Adults (18 anos ou mais): about 230 to 250 words per text, lines of at most 44 characters.
  adults: {
    id: 'adults',
    warmup: t('adultos.aquecimento', { pt: 'As chaves', en: 'The keys' }, [
      'Antes de sair, ela conferiu as chaves,',
      'a carteira e o guarda-chuva. Lá fora,',
      'o céu parecia limpo, mas ventava muito.',
    ]),
    oral: [
    m(
      'adultos.oral-1',
      { pt: 'A bicicleta', en: 'The bicycle' },
      { prompt: 'Por que Helena trocou a avenida principal por outro caminho?', options: ['O novo caminho era mais curto', 'O novo caminho era quase plano e tinha sombra', 'A avenida estava em obras'], answer: 1 },
      [
        [
          'Quando se mudou para a nova cidade,',
          'Helena decidiu deixar o carro na',
          'garagem e ir ao trabalho de bicicleta.',
        ],
        [
          'Nos primeiros dias, o trajeto de seis',
          'quilômetros parecia interminável. As',
          'subidas a obrigavam a descer e empurrar,',
          'e ela chegava ao escritório com a',
          'camisa molhada e a respiração curta.',
        ],
        [
          'Um colega sugeriu que ela trocasse a',
          'avenida principal por ruas menores, que',
          'acompanhavam o rio. A distância aumentava',
          'um pouco, mas o terreno era quase plano',
          'e havia sombra em boa parte do percurso.',
        ],
        [
          'Helena testou a rota numa manhã de',
          'domingo, sem pressa, anotando os',
          'cruzamentos mais perigosos e os lugares',
          'onde podia parar para beber água.',
        ],
        [
          'Na segunda-feira seguinte, levou',
          'quinze minutos a menos que de',
          'costume. Com o passar das semanas,',
          'o corpo se acostumou ao esforço.',
        ],
        [
          'Ela começou a reparar em detalhes que antes',
          'passavam despercebidos: a padaria que abria',
          'antes das seis, o senhor que alimentava',
          'os pombos na praça, o cheiro de café que',
          'saía de uma janela no terceiro andar.',
        ],
        [
          'Nos dias de chuva, voltava a pegar o',
          'ônibus, mas sentia falta do trajeto.',
          'No fim do ano, fez as contas e',
          'percebeu que tinha economizado o',
          'bastante para uma viagem curta.',
        ],
        [
          'Mais do que o dinheiro, porém, valorizava',
          'a sensação de chegar ao trabalho desperta',
          'e de bom humor, como se o dia tivesse',
          'começado bem antes da primeira reunião.',
        ],
      ],
    ),
    m(
      'adultos.oral-2',
      { pt: 'O rádio do avô', en: 'Grandfather\'s radio' },
      { prompt: 'Qual era o defeito principal do rádio?', options: ['Um capacitor estufado', 'A antena quebrada', 'O botão de sintonia'], answer: 0 },
      [
        [
          'Entre as coisas que o avô deixou, Marcos',
          'encontrou um rádio antigo de madeira,',
          'guardado numa caixa de papelão no fundo',
          'do armário. O aparelho não ligava,',
          'e o botão de sintonia estava solto.',
        ],
        [
          'Em vez de jogá-lo fora, Marcos resolveu',
          'consertá-lo. Assistiu a vídeos, leu manuais',
          'digitalizados por colecionadores e comprou',
          'um ferro de solda numa loja do centro.',
        ],
        [
          'A primeira tentativa foi um desastre: ele',
          'ligou um fio no lugar errado e queimou um',
          'fusível. Na segunda, foi mais cuidadoso.',
        ],
        [
          'Fotografou cada etapa, separou os parafusos',
          'em potes etiquetados e anotou num caderno',
          'tudo o que tinha mudado. Descobriu que o',
          'defeito principal era um capacitor estufado,',
          'uma peça que custava menos que um cafezinho.',
        ],
        [
          'Depois da troca, o rádio emitiu um',
          'chiado longo e, aos poucos, uma voz',
          'começou a surgir no meio do ruído.',
          'Era um programa de música antiga,',
          'transmitido por uma emissora do interior.',
        ],
        [
          'Marcos ficou parado diante do aparelho,',
          'lembrando as tardes em que o avô ouvia',
          'futebol na varanda e comentava cada',
          'lance como se estivesse no estádio.',
        ],
        [
          'Desde então, o rádio ocupa um lugar',
          'na estante da sala. Não é o jeito mais',
          'prático de ouvir música, e às vezes',
          'perde o sinal quando venta forte.',
        ],
        [
          'Ainda assim, Marcos o liga todo domingo',
          'de manhã, enquanto prepara o almoço, e',
          'deixa a casa se encher daquele som meio',
          'rouco, que parece vir de outro tempo.',
        ],
      ],
    ),
    m(
      'adultos.oral-3',
      { pt: 'A horta do prédio', en: 'The rooftop garden' },
      { prompt: 'Para onde ia o que sobrava da colheita?', options: ['Para a feira do bairro', 'Para a escola vizinha', 'Para uma creche do bairro'], answer: 2 },
      [
        [
          'No terreno vazio ao lado do prédio, os',
          'moradores decidiram montar uma horta',
          'comunitária. A ideia surgiu numa reunião',
          'de condomínio, quase por acaso, quando',
          'alguém reclamou do lixo acumulado no local.',
        ],
        [
          'Durante dois fins de semana seguidos,',
          'um grupo de voluntários retirou',
          'entulho, garrafas e galhos secos.',
        ],
        [
          'Uma vizinha que trabalhava com paisagismo',
          'desenhou os canteiros e explicou',
          'quais plantas cresciam bem juntas.',
        ],
        [
          'Outro morador conseguiu mudas com uma',
          'cooperativa da região. As primeiras',
          'semanas exigiram paciência. Formigas',
          'atacaram as alfaces, e uma chuva forte',
          'levou parte da terra recém-preparada.',
        ],
        [
          'O grupo testou soluções caseiras, ajustou',
          'a irrigação e passou a dividir as tarefas',
          'numa tabela pendurada no elevador.',
        ],
        [
          'Aos poucos, a horta começou a',
          'produzir cebolinha, couve, tomate',
          'e um pé de manjericão que crescia',
          'mais rápido que todo o resto.',
        ],
        [
          'A colheita era dividida entre quem',
          'participava, e o que sobrava ia para uma',
          'creche do bairro. O efeito mais curioso,',
          'no entanto, não estava nos canteiros.',
        ],
        [
          'Pessoas que moravam no mesmo prédio',
          'havia anos, sem saber o nome umas',
          'das outras, passaram a conversar',
          'enquanto regavam as plantas.',
        ],
        [
          'As crianças aprenderam a reconhecer',
          'as ervas pelo cheiro e a esperar o',
          'tempo certo da colheita. Quando uma',
          'família se mudou, deixou uma carta',
          'agradecendo pelas tardes na horta.',
        ],
        [
          'Hoje, a placa na entrada diz apenas',
          'que o espaço é de todos e que',
          'quem colhe também deve plantar.',
        ],
      ],
    ),
    ],
    silent: m(
      'adultos.silenciosa',
      { pt: 'As cartas', en: 'The letters' },
      { prompt: 'Quem respondeu à mensagem de Teresa?', options: ['A própria amiga da mãe', 'A neta da amiga', 'Um vizinho da amiga'], answer: 1 },
      [
        [
          'Ao arrumar o sótão da casa da mãe,',
          'Teresa encontrou uma lata de biscoitos',
          'cheia de cartas amareladas. Estavam',
          'amarradas com barbante e organizadas',
          'por data, a primeira de 1971.',
        ],
        [
          'Eram cartas trocadas entre a mãe e',
          'uma amiga de infância que tinha se',
          'mudado para outro estado. Teresa',
          'sabia da existência dessa amiga, mas',
          'nunca tinha ouvido falar das cartas.',
        ],
        [
          'Começou a ler uma por noite, antes de',
          'dormir. As primeiras falavam de escola,',
          'de namorados e de planos para o futuro.',
        ],
        [
          'Com o passar dos anos, os assuntos mudavam:',
          'casamentos, filhos, empregos, uma doença',
          'na família, uma mudança de cidade. Em',
          'várias cartas, a amiga perguntava pela',
          'pequena Teresa e mandava lembranças.',
        ],
        [
          'A última carta era de 1989 e terminava',
          'com a promessa de uma visita que,',
          'ao que parece, nunca aconteceu.',
        ],
        [
          'Curiosa, Teresa procurou o nome da amiga',
          'na internet e encontrou uma pessoa com o',
          'mesmo sobrenome numa cidade do interior.',
        ],
        [
          'Escreveu uma mensagem curta, explicando quem',
          'era e o que tinha encontrado. A resposta',
          'chegou dois dias depois. Era a neta da',
          'amiga, que contou que a avó ainda estava',
          'viva, lúcida e com saudade de conversar.',
        ],
        [
          'Na semana seguinte, as duas senhoras',
          'conversaram por vídeo durante quase duas',
          'horas, e Teresa ficou na sala, só ouvindo.',
        ],
        [
          'Depois da chamada, Teresa guardou as',
          'cartas de volta na lata e prometeu a',
          'si mesma que, no próximo verão, faria a',
          'viagem que a mãe nunca chegou a fazer.',
        ],
      ],
    ),
  },
}

/** Longest line allowed per set, in characters (shorter lines for younger readers). */
export const MAX_CHARS: Record<TextSetId, number> = { grade3: 26, grades4to5: 32, teens: 40, adults: 44 }
