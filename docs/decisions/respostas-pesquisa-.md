# DysDetect — respostas da pesquisa, revisão sob o escopo atual

> Substitui o relatório anterior de 13 perguntas (trilhas A, B, C) e integra os
> blocos D, E e G e as 88 rodadas de aprofundamento.
> Revisão em 28/11/2026, após três decisões de escopo.

---

## 0. Decisões de escopo que governam tudo abaixo

| Decisão | Valor |
|---|---|
| **Público** | Pessoa **plenamente alfabetizada** — criança ou adulto. Para criança, o **adulto faz o onboarding** (consentimento, questionários, calibração) |
| **Sensores** | **Olhar por webcam + voz por microfone** |
| **Entregável** | **Protótipo funcional + número** da ablação |

### O que a decisão de público faz com a pesquisa anterior

Criança está de volta. Com ela voltam, e precisam ser reincorporados:

- Lei 14.254/2021 (educação básica) — o argumento de posicionamento revive
- ECA Digital (Lei 15.211/2025, em vigor desde 17/03/2026), LGPD art. 14,
  escrutínio da ANPD sobre biometria infantil, caso Paraná
- Resoluções CNS 466/2012 e 510/2016: **CEP, TCLE dos responsáveis, TALE da criança**
- Qualidade ruim de webcam em criança (§4.4)
- Os concorrentes infantis inteiros: Lexplore, Dytective, ROAR-BR, Amira,
  Lexiland, EduEdu, Neuroverse
- Resposta à intervenção ao longo do tempo — a única solução conhecida para o
  problema de especificidade (§3.4)

### A tensão que o escopo cria, e que o pitch precisa resolver

**Exigir "plenamente alfabetizada" entra em conflito direto com o argumento de
identificação precoce.** Não dá para afirmar ao mesmo tempo "pegamos cedo" e
"só testamos quem já lê bem". Os números do argumento precoce — 88% dos maus
leitores do 1º ano seguem maus no 4º (Juel 1988); diferença de 1,5 DP já no 1º
ano, persistindo em 1 DP no 12º (Ferrer et al. 2015) — **jogam contra o produto
sob este escopo**, não a favor. Escolham um dos dois argumentos.

### A pergunta-gargalo que o escopo abre e ninguém respondeu

**Quem certifica que a pessoa está "plenamente alfabetizada", e com quê?**

O critério está fazendo trabalho pesado: é ele que remove o maior confundidor
(falta de ensino) e sustenta quase toda a especificidade que o produto vai
reivindicar. Mas:

- 34–44% das crianças brasileiras não estão alfabetizadas ao fim do 2º ano
  (ICA: 56% em 2023, 59,2% em 2024, 66% em 2025)
- Se a verificação for autodeclarada ou feita pelo professor, o filtro vaza —
  a escola identifica só 1 em 4 meninos e 1 em 7 meninas com dificuldade de
  leitura (Quinn & Wagner) `[FONTE SECUNDÁRIA]`
- Se for um teste dentro do app, ele compete com o próprio produto: um teste de
  alfabetização plena **é** uma medida de leitura, e provavelmente a mais forte
  que vocês terão

**Sem resposta a isso, o filtro é retórico e a especificidade volta ao problema
original.** Está listado como pergunta aberta P0 na §7.

---

## 1. Como ler este documento

- Toda afirmação traz fonte. Números tirados do texto dos artigos.
- Marcações: `[PREPRINT]` · `[WHITE PAPER DE EMPRESA]` · `[DISSERTAÇÃO]` ·
  `[FONTE SECUNDÁRIA]` · `[CONFLITO DE INTERESSE]` · `[INFERÊNCIA]` · `[VERIFICAR]`
- Nível de evidência: **forte / moderada / fraca / inexistente**
- Quando não há estudo, está escrito **"nenhuma evidência encontrada"**. Isso é
  resultado, não falha de busca.

---

## 2. Triagem das 29 perguntas sob o escopo atual

| ID | Status | Por quê |
|---|---|---|
| A1 | **Viva, reforçada** | Com voz no produto, agora há **dois** cronômetros competindo com o olhar |
| A2 | **Viva, é a tese** | Troca de linha segue sem medição em disléxicos, criança ou adulto |
| A3 | **Viva, dobrada** | Precisa de tamanhos de efeito separados para criança e adulto |
| A4 | **Parcialmente resolvida pelo filtro** | Depende inteiramente da P0 acima |
| A5 | **Morta** | Pavlidis refutado em 1983; ηp² = 0,006 com N=377; não mensurável a 30 Hz |
| B1 | **Viva, define o piso etário** | Separação demonstrada a partir do 3º ano |
| B2 | **Viva, crítica** | Normas por série voltam a ser obrigatórias |
| B3 | **Viva** | Adultos e crianças precisam de **modelos separados** |
| B4 | **Viva, é o maior risco operacional** | Webcam em criança é pior do que parece |
| C1 | **Viva** | Português é ortografia profunda, não transparente |
| C2 | **Viva, com lacuna** | Corpora PT-BR existem, mas só de adultos |
| C3 | **Viva** | Precisa de controle de texto infantil **e** adulto |
| C4 | **Viva, revivida** | Lei 14.254 volta; caminho diagnóstico volta |
| D1 | **Viva** | Texto corrido > pseudotexto; combinar não melhora |
| D2 | **Viva, reforçada** | 3 textos, não 1 |
| D3 | **Viva, conflito não resolvido** | Layout de webcam reduz parte da diferença entre grupos |
| D4 | **Viva, virou central** | A voz entrou no produto |
| D5 | **Viva como baseline** | Linha a linha sem câmera |
| E1–E3 | **Vivas** | Personalização custa comparabilidade |
| E4–E6 | **Vivas, com criança de volta** | Viés e revisão humana voltam ao escopo |
| G1 | **Viva** | Teto realista de acurácia |
| G2 | **Viva, é a pergunta do projeto** | O olhar ganha das medidas baratas? |
| G3 | **Viva, revivida** | Concorrentes infantis voltam |
| G4 | **Viva, muda com o filtro** | VPP depende da prevalência pós-filtro |
| G5 | **Viva, mas contra vocês** | Ver a tensão na §0 |

---

## 3. Bloco A — o sinal

### A1 · O que sobrevive a 30 Hz e nível de linha

**Resposta.** Sobrevivem tempo total, tempo por linha, contagem de fixações e
duração média de fixação; morrem amplitude e duração de sacada. De 1250 para
50 Hz a duração média de fixação cai de **177 para 175 ms** e a contagem sobe
**1,5%** (Andersson, Nyström & Holmqvist 2010, *JEMR* 3(3):6). Duração do olhar
(~30–40 ms de efeito) e tempo total (~60–80 ms) **sobrevivem a 31,25 Hz**;
primeira fixação não, porque a menor diferença detectável nessa taxa é de 32 ms
(Angele, Ozkan, Serrano-Carot & Duñabeitia 2025, *Behav Res Methods* 57(7):195).
O achado desconfortável: **tempo total de leitura isolado classifica a 95,67%**,
contra 96,6% do melhor modelo completo, e **adicionar o eixo y não melhorou nada**
(Nerušil et al. 2021, *Sci Rep* 11:15687).

**Nível de evidência: MODERADA.** A invariância a downsampling vem de um estudo
com n=10 e decimação simples, que não simula jitter nem erro espacial. A força
do tempo de leitura vem de **um único coorte** (185 crianças suecas) reutilizado
por dois artigos. Nenhuma ablação com erro espacial foi publicada.

**Mudança sob o escopo atual.** Com a voz dentro do produto, agora são **dois**
baselines sem olhar competindo: tempo total medido pelo olho e velocidade de
leitura oral medida pelo microfone. A ablação tem que reportar os dois.

**Implicação.** Os 30 Hz não são o gargalo; os ~2° são. Amplitude sacádica está
fora de alcance: diferença de grupo de **0,57°** (meta-análise) a **0,33–0,63°**
(italiano), 3 a 6× menor que o erro do protótipo.

---

### A2 · Troca de linha, releitura e pulo de linha — a tese do projeto

**Resposta.** **Nenhuma evidência encontrada** para a pergunta direta: ninguém
quantificou taxa de pulo ou releitura de linha em leitores com dislexia, criança
ou adulto. A lacuna é confirmada em duas revisões independentes. O que existe
são três fatos adjacentes que apertam o método de vocês: 52% dos adultos e
**68% das crianças** fazem sacada corretiva após o retorno de linha (Parker,
Kirkby & Slattery 2020, *JECP*); em outra medição, 57–71% dos return sweeps em
adultos típicos têm correção; e adultos com dislexia **perdem o lugar com mais
frequência, olhando para baixo**, com número de regressões parecido com controles.

**Nível de evidência: INEXISTENTE** para a pergunta; **moderada** para os fatos
adjacentes (amostras de 47–48 por grupo, um laboratório, adultos e crianças
típicas).

**O risco que isso cria.** Desvios verticais atípicos são ~2× mais frequentes na
dislexia, **predominantemente para baixo** (Franzen, Stark & Johnson 2021,
*Sci Rep* 11:6449). O contador quebra **preferencialmente no grupo de interesse**
— viés estruturado, não ruído. O modo de falha característico é **sub-contagem**,
que desalinha todo o texto a partir do ponto da falha.

**Implicação.** É simultaneamente o maior risco técnico e a melhor contribuição
original disponível. Contador probabilístico com confiança por fixação, ancorado
no número conhecido de linhas, marcando linha como **"não atribuível"**.
Teto publicado sob degradação a 30 Hz: entre **67,4%** (*attach*) e **78,5%**
(CONF-LA) `[PREPRINT · VERIFICAR: outra leitura da mesma fonte deu 68,8%]`.

---

### A3 · Tamanhos de efeito — agora em duas populações

**Crianças** (Nilsson Benfatto et al. 2016, *PLoS ONE* 11(12):e0165508; sueco,
9–10 anos, n=185, Ober-2 100 Hz, texto de 8 linhas) `[CONFLITO DE INTERESSE:
equity na Optolexia]`: acurácia 95,6% ± 4,5; features mais discriminativas foram
fixações mais longas, sacadas progressivas mais curtas e **dispersão vertical**.
Os próprios autores admitem que a dispersão vertical **não tem explicação** no
enquadramento que adotam.

**Adultos** (Franzen et al. 2021; inglês, universitários, n=35+32, EyeLink
1000 Hz), em Hedges g: fixações por palavra **1,27** · duração de fixação **1,07**
· amplitude de sacada **1,15** · regressões por texto **0,82** · **probabilidade
de regressão 0,05 (n.s.)** · **fixação inicial de linha 0,81** · velocidade
`[VERIFICAR: duas leituras divergem — 178 vs 248 ppm com g=1,67, e 171,3 (38,4)
vs 254,8 (47,9) ppm com d≈1,9]`.

**Meta-análise** (Martinez-Perez, Oliveira & Baltazar 2026, 26 estudos
caso-controle, 8–124 por grupo): nº de fixações **+21,7** (I²=94%) · duração de
fixação **+0,09 s** (I²=**99%**) · regressões **+10,2** (I²=74%) · amplitude
**−0,57°** (I²=97%). **GRADE baixa a muito baixa**, funnel plot assimétrico,
nenhuma moderação por idade testada. A diferença média de 90 ms em duração é
inutilizável para dimensionar poder — um estudo mediu 13 ms de diferença real.

**Nível de evidência: MODERADA para crianças, MODERADA para adultos, FRACA para
a meta-análise.** I² de 94–99% significa que o tamanho da diferença depende da
tarefa, língua e idade; um modelo treinado numa população **não transfere** sem
revalidação.

**Ordem de prioridade das medidas:** tempo total e por linha → contagem de
fixações → duração média → fixação inicial de linha. **Descartar amplitude
sacádica** (fora de alcance) e **não construir sobre taxa de regressões**
(g = −0,05, IC cruzando zero).

**Dimensionamento independente `[INFERÊNCIA]`:** ~50–70 participantes por grupo
para detectar d=0,5 com poder razoável. Não 15.

---

### A4 · Especificidade — parcialmente resolvida pelo filtro, e só por ele

**Resposta.** A especificidade que o produto precisa **nunca foi medida**: nenhum
classificador de eye-tracking foi testado contra maus leitores **não disléxicos**.
Os 95,7% de Benfatto vieram de controles com leitura média ou acima, pareados
1:1, com rótulo de "alto risco" definido por percentil 5 de decodificação — não
diagnóstico. No teste mais honesto disponível — validação **por paciente** e
**sem grupo típico** — a especificidade cai para **33–36%**, com sensibilidade
67–75% e F1 macro 38–49% (El Hmimdi & Kapoula 2025, *Bioengineering* 12(7):737;
355 pessoas em sacada, 454 em vergência, 20 centros europeus).

**O detalhe que mais incomoda:** em Benfatto, uma baseline com **atributos
aleatórios** alcançou 95,3% contra 95,6% da seleção otimizada. O sinal é difuso e
redundante, compatível com um proxy de "lê devagar".

**Nível de evidência: FORTE para o problema, INEXISTENTE para a solução.**

**O que o filtro de alfabetização plena resolve.** Remove o maior confundidor
brasileiro — falta de ensino. Isso é real e é a melhor decisão de escopo que
vocês tomaram. **Mas só vale se a alfabetização for verificada** (ver P0, §7).

**O que ele não resolve.** Continuam dentro: leitura em segunda língua
(+9% duração, +13% fixações, −12% amplitude, +17% tempo — descrito pelos autores
como *child-like*; Cop, Drieghe & Duyck 2015, *PLoS ONE* 10(8):e0134008); TDAH;
visão não corrigida; e sobreposição com a cauda lenta do normal.

**Nota favorável sobre TDAH:** duração de fixações, tempo total e número de
sacadas foram **iguais** entre os grupos dislexia e TDAH+dislexia, e o grupo
**só TDAH se pareceu com o típico** (Caldani et al. 2022, *Annals of Dyslexia*
72:552–565, 96 crianças, 24 por grupo, pareadas por QI e idade). Na leitura, o
olhar capta dislexia, não TDAH. Amostra pequena.

**Aritmética de falsos positivos `[CÁLCULO PRÓPRIO]`.** Com prevalência 10% e um
classificador de 90%/90% — acima do que 30 Hz e nível de linha permitem — o VPP
é **50%**. Com 80% de especificidade, ~33%. E as fontes de erro são viés
correlacionado com velocidade de leitura, não ruído aleatório.

**Implicação travada.** "Dificuldade de leitura", nunca "risco de dislexia".
Precedente: a FDA advertiu o RightEye (dez/2022) por promover para leitura um
produto autorizado só para rastreio visual. A declaração conjunta AAP/AAO (2009,
reafirmada 2014) registra que as sacadas atípicas são **"o resultado, não a
causa"** da dificuldade de leitura.

---

### A5 · Tarefas sem texto — morta

**Resposta.** Teste de Pavlidis refutado em 1983 (Olson, Kliegl & Davidson,
*JEPHPP* 9(5):816–825, n=34+36, 60 Hz): sacadas totais F(1,68)=0,006, p=0,93;
regressões 19% vs 20%; duração da primeira fixação com tendência **invertida**.
Sem replicação positiva desde então. No maior estudo com poder (N=377 crianças
de 6–13 anos, Tobii Pro Fusion 120/250 Hz, calibração ≤0,5°): pursuit gain
p=0,086, estabilidade de fixação p=0,266, antissacada com **ηp² = 0,006**.

**Nível de evidência: FORTE para o resultado negativo.** N=377 com equipamento
de laboratório e calibração melhor que a de vocês.

**Mensurabilidade a 30 Hz/2°: nenhuma.** Quantização de 33,3 ms contra efeitos de
0–4 ms; erro angular de perseguição medido em webcam de **8,09°**.

**Corolário de design que fecha com A4:** adicionar tarefas sacádicas
não-linguísticas **não aumenta a especificidade** — é exatamente onde os grupos
não diferem. Calibração e ponto móvel ficam como **controle de qualidade do
sinal**, reportados como covariáveis.

---

## 4. Bloco B — idade, e a qualidade do dado

### B1 · A partir de que idade

**Resposta.** Separação demonstrada a partir do **3º ano** (Benfatto, 9–10 anos;
ETDD70, 9–10 anos; RADAR, 8,5–12,5). No 1º e 2º ano há sinal forte, mas de
**nível de leitura**, não de diagnóstico: movimentos oculares explicaram ~60% da
variância da leitura de palavras no mesmo momento e ~48% um ano depois (estudo
sueco, 164 crianças do 1º ano e 206 do 2º, Tobii T120 120 Hz, sem restrição de
cabeça, dentro da escola) — mas **178 de 561 registros foram descartados por
ruído**, com rastreador dedicado.

**"Idade de efeito máximo": nenhuma evidência encontrada.** Nenhuma meta-análise
testou idade como moderadora.

**Nível de evidência: MODERADA.** Convergência de três coortes independentes na
faixa 9–10 anos, mas nenhuma comparação direta entre faixas.

**Encaixe com o escopo.** "Plenamente alfabetizada" coloca o piso em torno do
3º–4º ano, que é exatamente onde as bases abertas estão. Boa notícia: ETDD70,
RADAR e Benfatto voltam a ser diretamente relevantes.

---

### B2 · Normas por série — obrigatórias, e vocês não as têm

**Resposta.** O salto é brutal do 1º ao 3º ano e quase plano depois. Duração da
fixação inicial em leitura silenciosa, do 1º ao 5º ano: **333 / 289 / 282 / 256 /
265 ms**; amplitude de sacada: **5,52 / 6,19 / 6,53 / 7,01 / 6,89 caracteres**;
proporção de regressões entre palavras **0,18 / 0,19 / 0,19 / 0,21 / 0,22** —
**sobe** com a série, contraintuitivamente (Vorstius, Radach & Lonigan 2014,
*Visual Cognition*, inglês, **n=596**, EyeLink1000 500 Hz).

**O número que decide o desenho:** dentro do 4º ano, a duração de fixação vai de
**352 ms no quartil inferior a 269 ms no superior** — 83 ms de amplitude, que
**excede a diferença entre séries adjacentes** (Spichtig et al. 2017, *JEMR*
10(4), n=2.009, Visagraph 60 Hz; única tabela normativa grande, estratificada por
quartil dentro da série).

**Nível de evidência: FORTE para inglês, INEXISTENTE para português.**

**Implicação.** Comparar dentro de **1 série até o 3º ano, 1–2 do 4º ao 6º, 2 a
partir do 7º** — e sempre estratificando **também por nível de leitura**, porque
a variação dentro de uma série supera a variação entre séries. **Não existe
norma por série em português.** Vocês vão ter que construir a de vocês ou
comparar a criança com a própria turma.

---

### B3 · Adultos, inclusive compensados

**Resposta.** Sim, efeitos grandes persistem em universitários, mas **o padrão
muda**: o que sobrevive é **velocidade e tempo total**; duração de fixação e
regressões são **inconsistentes entre os três estudos de adultos**. Em Franzen
2021, tempo e velocidade com g em torno de 1,0–1,7. Em Rossier-Bisaillon et al.
2025/2026 (*Behav Sci* 16(1):18, francês, n=24): tempo total g=1,04 e
**eye-voice span espacial g=−1,33**, enquanto contagem de fixações (g=−0,08),
regressivas (0,16) e primeira fixação (0,11) deram **todos nulos**. Em Premeti,
Isel & Bucci 2025 (*Brain Sci* 15(7):693, francês, n=40): tempo 124,7 vs 92,1 s,
mas **duração de fixação e amplitude sem diferença**.

**Nível de evidência: MODERADA.** Três estudos pequenos (n=24–67), línguas
diferentes, e **nenhum distingue compensados de não compensados** — um dos
autores declara status desconhecido.

**Implicação direta.** **Modelos separados para criança e adulto**, com pesos de
feature diferentes, não só interceptos diferentes. E o eye-voice span é o maior
efeito em adultos — o que justifica a decisão de incluir voz.

---

### B4 · Qualidade de webcam, criança vs adulto — o maior risco operacional

**Resposta.** Com tracker infravermelho idêntico, escolares de 8–11 anos ficam a
**0,15° dos adultos** (0,93° vs 0,78°, n.s.), mas entregam **2 a 5 de 5 ensaios
válidos contra 5/5 dos adultos**. O problema é conformidade e movimento de
cabeça, não óptica. Com **webcam** em criança, porém, o quadro piora muito:
olhar estabilizou a **~38% da distância da tela** em relação ao alvo; erro
vertical maior que o horizontal (0,27 vs 0,21, t(44)=5,55, p<0,0001); qualidade
de calibração variando de **2% a 80%**; **27–41% das amostras fora de qualquer
área de interesse**; intervalo médio entre amostras de **96 ms (~10 Hz)**; e
efeitos aparecendo **300–600 ms mais tarde** que na anotação de vídeo
(Kandel & Snedeker, *J Child Language* 52(3):675–708; 64 crianças de 5–6 anos e
45 de 4–12 anos sem supervisão, em casa).

**A armadilha metodológica.** Webcam teve **1,76% de amostras faltantes contra
23,13% do infravermelho** — porque continua estimando sem olhos válidos.
**"% de amostras recebidas" não serve como métrica de qualidade.**

**A decisão mais consequente.** Exclusão em sessões remotas vai de **10% a 73%**
conforme o rigor do limiar de calibração, não conforme a biologia. 73% enviesa
contra quem tem hardware pior.

**Precedente brasileiro, e é favorável.** Nascimento et al. 2025, *einstein (São
Paulo)*: 22 crianças de 10–12 anos, 6º ano, Vitória da Conquista (BA),
GazeRecorder em notebooks vs Tobii Glasses Pro II. Erro espacial de **11,58% com
webcam contra 11,29% com infravermelho**; a webcam **detectou efeito de leitura
em sala de aula real** (2,916 vs 1,962 palavras/s entre lados do quadrinho).
Limitação declarada: perda de dados significativa por gravações de baixa qualidade.

**Nível de evidência: FORTE.** Múltiplos estudos independentes, incluindo um
brasileiro com a população e o dispositivo certos.

**Equidade — requisito, não extra.** Erro **~70% maior** em pele negra
(5,3% brancos → 9,1% negros) `[WHITE PAPER DE EMPRESA, sem teste estatístico,
sem auditoria independente]`; óculos foram o único fator com efeito significativo
numa validação independente. 55,5% da população brasileira se declara preta ou
parda. E a compressão vertical típica de webcam ataca justamente a atribuição de
linha.

**Implicação de desenho.** Calibração em jogo de 5 pontos com alto contraste +
3 de validação; limiar de exclusão **pré-definido** (referência: 30%);
recalibração entre textos; **taxa de perda reportada**; 3–5 linhas por tela com
entrelinha de ~3 cm; sessão de no máximo ~10 minutos por pessoa.

---

## 5. Bloco C — português e Brasil

### C1 · Ortografia

**Resposta.** O português **não** é ortografia transparente na principal
taxonomia europeia: Seymour, Aro & Erskine (2003) o colocam na célula de
ortografia **profunda**, junto com francês e dinamarquês. Precisão de leitura de
palavras familiares ao fim do 1º ano: >95% na maioria das ortografias,
**~75–80% em português, francês e dinamarquês**, 34% em inglês. **A premissa
"lenta mas correta" não é importável do espanhol ou do italiano.**

**Nível de evidência: FORTE para a classificação, FRACA para o PT-BR.** O estudo
usou português **europeu**; não há equivalente que posicione o brasileiro.

**O que vale do inglês.** Ordem de peso das medidas, com suporte convergente:
**velocidade/tempo total > número de fixações > regressões**. Em italiano,
velocidade de leitura silenciosa η²=0,222 (maior efeito do estudo) > nº de
fixações 0,107 > regressões 0,095.

**Implicação.** Em português, medir **tempo e erro**, não só tempo. A voz dá os
dois; o olhar dá só o tempo. É mais um argumento para o microfone.

---

### C2 · Corpora em português

**Resposta.** Existem dois abertos, ambos de **adultos**:
**RastrOS** (Leal, Lukasova, Carthery-Goulart & Aluísio 2022, *Lang Resources &
Eval* 56:1333–1372; 37 leitores, EyeLink 1000 Hz, 120 sentenças, 36 métricas,
normas cloze com 393 respondentes; `osf.io/9jxg3`) e **MECO Wave 2 amostra "bp"**
(Siegelman et al. 2025; n=56, coleta UFC e UFMG, EyeLink 1000 Hz, 18–30 anos;
`osf.io/3527a`). PT-PT não aparece em nenhuma onda.

**Nenhum corpus de dislexia em português. Nenhum corpus de criança em português.**
O único estudo de eye-tracking com crianças disléxicas brasileiras que foi aberto
é uma `[DISSERTAÇÃO]` (FOB-USP, 2021) com **7 vs 7**, ASL Mobile Eye-5 a 60 Hz —
e nela as diferenças apareceram na leitura **oral** (velocidade 1,60 vs 1,15
palavras/s, p=0,01), não na **silenciosa** (p=0,10–0,31). Há ainda um estudo da
UNESP com 15+15 crianças e filtros coloridos, em que os disléxicos precisaram de
mais tempo, mais fixações e mais sacadas, e **os filtros não mudaram nada**.

**Nível de evidência: FORTE para a existência dos corpora adultos, INEXISTENTE
para criança disléxica em português.**

**Alerta de desenho.** Se o produto mede leitura **silenciosa**, mede justamente a
condição onde o único dado brasileiro com crianças disléxicas **não achou efeito**.
n=7 não decide nada, mas com a voz no produto vocês têm como medir as duas.

**Colaboradores com vínculo verificado:** UFABC/CMCC — Katerina Lukasova e
Maria Teresa Carthery-Goulart (coautoras do RastrOS); USP/ICMC NILC — Sandra
Aluísio e Sidney Leal; UFC e UFMG (sítios de coleta do MECO-bp); UNIFESP —
ambulatório de transtornos de leitura e escrita, grupo de Paulo Schor, única base
brasileira com rótulo de dislexia que apareceu.

---

### C3 · Controle de texto

**Resposta.** Para igualar dificuldade entre textos é preciso controlar
**comprimento, frequência e previsibilidade** das palavras — comprimento e
frequência afetam o tempo de inspeção; previsibilidade afeta sobretudo a
probabilidade de fixar. **Igualar legibilidade não basta**: textos "equivalentes"
pela legibilidade deram escores de fluência sistematicamente diferentes
(Francis et al. 2008, 134 alunos do 2º ano), e indicadores de legibilidade
diferentes nem concordam na ordem de dificuldade.

**Recursos PT-BR efetivamente disponíveis:**
- **NILC-Metrix** — 200 métricas, 14 categorias, AGPLv3, `github.com/nilc-nlp/nilcmetrix`.
  Ressalva: parsers Palavras e LX **não redistribuíveis**, o que inviabiliza parte
  das métricas sintáticas numa instalação limpa. Validado contra **proxies**, não
  contra compreensão: macro F1 0,704 com todas as features vs **0,635 só com
  fórmulas de legibilidade** — o ganho marginal das 200 métricas é pequeno.
- **Léxico psicolinguístico de Santos et al. (2017)** — 26.874 palavras com idade
  de aquisição, concretude, imageabilidade e frequência subjetiva. É o recurso
  mais diretamente útil.
- **LexPorBR Infantil** — legendas infantis, textos escritos e lidos por crianças;
  subconjunto de livros com 134 obras, 13.184 tipos, 178.839 ocorrências.
  **Use esta frequência, não a de adultos**, para textos infantis.
- **SUBTLEX-pt-BR** — 61.609.241 tokens, 136.147 types. Validado só contra outro
  corpus (r = 0,54 / 0,50), nunca contra dados comportamentais em PT-BR.
- **RastrOS** — normas cloze de previsibilidade. Único precedente metodológico de
  igualar dificuldade para eye-tracking em PT-BR; **replique o método deles**.

**Resultado negativo relevante.** **Não há, na evidência aberta, nenhuma fórmula
de leiturabilidade do português brasileiro validada contra compreensão de
leitores.** O Flesch adaptado (Martins et al. 1996) não foi aberto. Declarem isso.

**Nível de evidência: MODERADA para as ferramentas, FRACA para a validade delas.**

---

### C4 · O caminho diagnóstico no Brasil — revivido pelo escopo

**Resposta.** **Lei 14.254/2021** (verificada no Planalto) obriga programa de
acompanhamento integral com identificação precoce, encaminhamento, apoio
educacional e terapêutico; o **art. 5º atribui aos professores o dever de
identificar precocemente sinais** e exige formação continuada. **A lei não usa a
palavra "rastreamento" e não define nenhum protocolo** — é exatamente o nicho do
produto, e é o argumento de posicionamento mais forte e verificável disponível.

**O padrão de referência na prática** (Pinheiro, Marques & Leite 2018,
*Paidéia*/Fumec): diagnóstico multidisciplinar **por exclusão, em três triagens**,
6–16 anos, com EACOL, WISC-IV, TDE, TELCS, Cloze, consciência fonológica, leitura
de palavras e pseudopalavras e **RTI como confirmação**. Em 2017: 55 atendidos,
31 diagnósticos fechados — **38,7% explicados por inteligência geral, 35,5%
suspeita de dislexia, 19,3% causa pedagógica/sociocultural, 6,5% TDAH isolado**.
**Os próprios autores declaram o protocolo não validado.**

**Confirmação independente do teto:** núcleo da FMABC (Santo André), 2019–2024:
**483 suspeitas atendidas, 171 diagnosticados — 35%**. `[nota institucional, sem
metodologia detalhada]`

**Custo e acesso** `[Instituto ABCD 2021, 304 respondentes, amostra de
conveniência]`: idade média ao diagnóstico **8,6 anos**; processo de 4–6 sessões,
custo médio **R$ 1.000**, 47% das famílias acima de R$ 2.000; **34,3% precisaram
viajar**. A avaliação neuropsicológica **não tem código próprio no SIGTAP**.
Filas estudadas no SUS para fonoaudiologia: **18–20 meses**. Densidade de
fonoaudiólogos: **1 para ~5.200 habitantes no Norte**, ~2.800 no Sudeste
`[cálculo próprio sobre CFFa 2026 + Censo IBGE 2022]`.

**Nível de evidência: MODERADA.** A lei é fonte primária verificada; os dados de
caminho vêm de amostras de conveniência e notas institucionais.

**Implicação dura.** O gold standard é uma bateria por exclusão não validada, e
a maioria das crianças com queixa **não** tem dislexia. Isso limita o teto de
sensibilidade/especificidade reivindicável e define o ponto de entrada: **antes
da primeira triagem**. E cada falso positivo alonga uma fila de 18 meses.

**Prevalência: use 7,5%** (Fortes et al. 2016, 1.618 alunos, 4 regiões, critérios
DSM-5) e **7,10%** (IC 6,27–7,97; Yang et al. 2022, meta-análise mundial).
**Não use os "15%" da ABD** — sem método público.

---

## 6. Blocos D, E e G — tarefa, texto e validação

### D1 · Que material separa melhor

Texto corrido **83,14%** (AUC 0,936) · pseudotexto **81,43%** · sílabas **77,71%**
· as três combinadas **82,57%** — ETDD70, 70 crianças tchecas de 9–10 anos,
validação cruzada **por participante** (Khaldi & Alshammari 2026). **Combinar o
pseudotexto não acrescentou nada.** O sinal dominante nas três tarefas foi o
**efeito de comprimento da palavra**.

**Evidência: MODERADA** — um estudo, uma base, uma faixa etária.

**Discordância registrada:** El Hmimdi et al. 2021 encontrou **81,25% tanto para
texto de decodificação sem sentido quanto para sacadas a alvos de LED sem
leitura**, e apenas 70,2% para texto com significado — ordem oposta à da ETDD70.
Amostra pequena, validação interna, adolescentes franceses. A melhor tarefa muda
com língua, idade e equipamento.

**Implicação sob restrição de 2°:** o efeito de comprimento exige tempo por
palavra, que vocês não resolvem. Ver P6 na §7.

---

### D2 · Quanto texto

O estudo de referência usou **um parágrafo de 8 linhas, 10 frases, ~46 palavras,
menos de 1 minuto** de registro. Confiabilidade teste-reteste de medidas globais
em tablet com câmera frontal, 200 crianças coreanas de 8–13 anos: frequência de
fixações **0,83**, tempo médio de fixação **0,82**, velocidade pelo olhar **0,76**,
taxa de regressões **0,75**, comprimento de sacadas **0,72** `[FONTE SECUNDÁRIA]`.

**O número que decide:** o erro padrão de medida de **um texto** é de **12–18
palavras por minuto**; com **3 textos**, cai para **5–7**. No Brasil, a diferença
média entre o 2º e o 3º ano é de ~14 ppm — **um único texto tem erro do tamanho
de um ano escolar**.

**Evidência: FORTE** para fluência oral; **moderada** para o olhar.

**Implicação: 3 textos curtos fixos, mediana.** Nenhum estudo definiu texto
mínimo para classificar um indivíduo, nem teste-reteste de um classificador.

---

### D3 · Layout — conflito não resolvido

Disléxicos têm **tamanho crítico de impressão maior**: precisam de letra maior
para atingir a própria velocidade máxima. Legibilidade e compreensão melhoram
continuamente **até 18 pt**. Espaçamento extragrande deu **+13% de velocidade em
disléxicos contra +5% em não disléxicos** (Stagg & Kiss 2021, 59 alunos de 11–15
anos, 6 escolas inglesas) — ou seja, **reduz a diferença entre grupos em ~8
pontos percentuais**.

Fontes "para dislexia" **não funcionam**: g = **−0,04** (IC −0,15 a 0,07; p=0,5),
15 estudos, 91 tamanhos de efeito, N=688 (Azzarello et al. 2026, *Annals of
Dyslexia*). Filtros coloridos **não funcionam** — confirmado em revisão
sistemática, em ensaio duplo-cego, no estudo da UNESP e pela declaração da AAP.

**Evidência: FORTE para o que não funciona, MODERADA para o efeito do layout.**

**Implicação, e aqui há uma boa notícia:** o layout que a webcam exige (letra
grande, linhas curtas, entrelinha ampla) é **o mesmo** recomendado por evidência
para leitores com dislexia. O conflito é menor do que parecia. Mas o efeito
colateral permanece: **o layout grande esconde parte do sinal**. Nenhum estudo
mediu quanto isso custa em acurácia de classificador. Fixem **um único layout**
para todos.

---

### D4 · A voz — agora central

**Velocidade de leitura oral sozinha**, contra classificação do professor, em
147 crianças de São Paulo do 3º ao 5º ano (Cogo-Moreira et al. 2023, *CoDAS*):
AUC **0,970** (3º ano, corte 65,7 ppm), **0,866** (4º, corte 70,9), **0,849**
(5º, corte 91,4). `[A tabela publicada rotula como "especificidade" valores que
correspondem a 1 − especificidade; conferir no original.]`

**Viabilidade em escala no Brasil, já provada:** o PARC corrigiu leitura em voz
alta de **680.991 alunos** do 2º ano com wav2vec 2.0 + modelo de língua restrito
ao texto do item, gravado no **celular do professor em sala ruidosa**: acurácia
de **97,07%** sem filtro e **97,94%** com zona cinzenta de ~9% para revisão
humana. E a revisão manual de 400 discordâncias graves mostrou que **só 6,5% eram
erro do sistema** — ~86% eram erro do corretor humano.

**O padrão ocular muda com o modo de leitura:** leitura oral tem sacadas mais
curtas, menos releitura e menos regressões entre palavras que a silenciosa
(Vorstius et al. 2014, 632 crianças). **Não misture os modos no mesmo modelo.**

**Evidência: FORTE.**

**Implicação técnica.** Use **alinhamento forçado contra o texto esperado**
(UFPAlign, ~87% das fronteiras com erro <25 ms), nunca transcrição livre — o
Whisper tende a transcrever o que **deveria** ter sido dito, "corrigindo" o erro
da criança. A ~25 ms, **o gargalo da sincronização é o olho, não a voz**.
Risco de equidade: modelos de ASR em PT-BR vão até **~34% de WER** em alguns
sotaques regionais. Meça **tempo**, não acerto por palavra; valide por região.

---

### D5 · Linha a linha como baseline sem câmera

Paradigmas autocadenciados dão efeitos parecidos com eye-tracking, mas diferentes
em magnitude, momento e localização, e a leitura autocadenciada tem efeito de
transbordamento causado pelo próprio ato de apertar a tecla. **Nenhuma validação
em dislexia. Nenhuma validação em crianças.**

**Evidência: FRACA.**

**Implicação.** É baseline defensável e barato. Atenção: **elimina as regressões
entre linhas**, que são justamente um dos sinais que vocês querem. Rode em
paralelo — se o tempo por linha classificar tão bem quanto o olhar, isso responde
G2 com os dados de vocês.

---

### E1–E3 · Personalização custa comparabilidade

Interesse se correlaciona com aprendizagem do texto em r = **0,27** (individual)
e **0,33** (situacional), 36 estudos; conhecimento prévio reduz tempo total de
fixação e palavras puladas. **Nenhuma evidência encontrada** de que o tema de
interesse reduza a diferença **ocular** entre disléxicos e típicos.

**O alerta mais importante:** a divagação produz **fixações mais longas e menos
sensíveis à frequência e ao comprimento das palavras** — ou seja, **imita um
sinal de dislexia**. Um texto chato gera falso positivo. E divagação × compreensão
dá r = −0,21 (25 estudos), com o interesse no texto **não** sendo moderador
significativo.

**Evidência: MODERADA para o efeito do interesse, INEXISTENTE para o efeito ocular
em dislexia.**

**Implicação.** **Personalize para engajar; meça com texto fixo e igual para
todos.** Se quiserem personalizar no teste, exige texto âncora comum e equalização
estatística — inviável no prazo. Opção barata: deixar a pessoa **escolher entre
2 ou 3 textos pré-validados**. Incluam perguntas de compreensão e checagem de
atenção.

---

### E4–E6 · LLM gerando texto, com criança de volta no escopo

LLMs **erram o nível de leitura e escrevem acima do alvo**: histórias infantis
geradas tiveram Flesch médio **74,2 contra 89,4** das escritas por pessoas, e
**nenhuma das 750** ficou na faixa de 6 anos ou menos. Em português, a evidência
é de simplificação de frases e de textos jurídicos — **nenhum estudo avaliou LLM
gerando texto para crianças brasileiras**.

**Viés documentado:** quando a protagonista é menina, atributos de aparência
aumentam **55,26%**; histórias com crianças não ocidentais enfatizam
desproporcionalmente herança cultural e tradição.

**Evidência: FORTE para o desvio de nível, MODERADA para o viés, INEXISTENTE em PT-BR.**

**Implicação.** Texto do teste é **fixo**, gerado e validado **antes**, com revisão
humana e checklist de viés. Nunca geração em tempo real com a criança na frente.
Meça cada texto com NILC-Metrix + frequência do LexPorBR Infantil e rejeite
automaticamente o que sair da faixa.

---

### G1 · Teto realista de acurácia

| Estudo | n | População | Validação | Resultado |
|---|---|---|---|---|
| Benfatto 2016 `[COI]` | 185 | sueco 9–10 | CV interna | 95,6% ± 4,5 |
| Nerušil 2021 | 185 (mesma base) | sueco | CV interna | 96,6% |
| Khaldi & Alshammari 2026 | 70 (ETDD70) | tcheco 9–10 | **por participante** | **82,6%** (IC 75,5–92,8) |
| Shalileh 2023 | 307 | russo 1º–6º | CV + teste externo | **AUC 0,758** só olhar; 0,983 → **0,786** no teste externo |
| Rello & Ballesteros 2015 `[FONTE SECUNDÁRIA]` | 97 | espanhol 11–54 | interna | 80,18% |
| Vajs 2023 `[FONTE SECUNDÁRIA]` | 30 + 185 | sérvio ↔ sueco | **entre bases** | 85,6% / 82,9% |
| El Hmimdi & Kapoula 2025 | 355/454 | europeu, sem grupo típico | **por paciente** | **espec. 33–36%** |

**Revisão sistemática de 2026** (Dutta et al., *Front Med*, PRISMA, 23 estudos):
apenas **2 de 14** estudos de ML relatam algo além de validação interna; rótulos
diagnósticos indiretos; a base de Benfatto foi **reutilizada por 4 grupos**;
**nenhum estudo usou webcam**.

**Evidência: FORTE para o diagnóstico do problema.**

**Meta realista: 80–85%** com validação por participante em amostra nova.
Com webcam, **abaixo disso**. Os 95%+ são validação interna numa única coorte e
**não devem ser prometidos**.

Com ~100 amostras, a validação cruzada tem **erro de ±10%**, e o desvio entre
folds **subestima** essa incerteza. Estudos caso-controle com casos graves contra
controles saudáveis superestimam o desempenho por um fator de **3,0** na razão de
chances diagnóstica (Lijmer et al. 1999, *JAMA* 282:1061).

---

### G2 · A pergunta do projeto

**Resposta.** **Nenhuma evidência encontrada** de que o olhar acrescente predição
além de medidas baratas combinadas. A comparação direta mais honesta disponível:
na ETDD70 com validação por participante, só tempo por palavra **82,0%**, modelo
completo de olhar **82,6%**, descritores globais com regressão logística
**84,3%** — **nenhuma diferença significativa**. E tempo total isolado dá 95,67%
no coorte sueco contra 96,6% do modelo completo.

As medidas baratas entregam: RAN × leitura r = **0,43** (137 estudos, 28.826
participantes); consciência fonêmica com **d = −1,37** em disléxicos; velocidade
de leitura oral com AUC **0,849–0,970** no Brasil.

**Evidência: FORTE para a ausência de ganho demonstrado.**

**Implicação, e é a instrução mais importante deste documento.** Reportem sempre
três números lado a lado: **(1) só tempo total pelo olhar · (2) só velocidade de
leitura oral pela voz · (3) modelo completo.** Se (3) não superar (1) e (2), o
produto deve usar a medida barata — e vocês publicam esse resultado.

O que o olhar pode oferecer, se oferecer algo: **não exigir resposta verbal** e
**localizar onde a leitura trava**. A segunda é a aposta em A2 e P6.

---

### G3 · Concorrentes — todos de volta

| Produto | Método | Evidência independente |
|---|---|---|
| **Lexplore** | Tobii + ML | Validação independente de 2026: **29 crianças**, só teste t, sem sens./espec.; **16 de 48** leitores iniciantes não geraram dado |
| **Optolexia** | Tobii, textos curtos | Empresa do conflito de interesse de Benfatto |
| **Dytective** | Jogo, sem olhar | 3.644 participantes, recall >80% |
| **ROAR-BR** | Decisão lexical, sem câmera | **Adaptado ao PT-BR por UFMG + Stanford (2026)**: 60 palavras, 60 pseudopalavras, 140 frases, 5–10 min. Validação de conteúdo 100%; **sem dados de acurácia ainda** |
| **PARC** | Voz, celular | **680.991 alunos**, ~97% de concordância |
| **Neuroverse / EduEdu** | Jogo / app | Triagem sem validação publicada |

**Evidência: FORTE.** **Nenhum concorrente brasileiro publicou sensibilidade e
especificidade.** E ninguém publicou "webcam + português + validação".

**Posicionamento honesto:** não "somos a primeira triagem digital de leitura em
português" — isso é falso e a banca pode saber. Mas sim: **"o ROAR-BR mede
reconhecimento de palavras e o PARC mede fluência; nós testamos o que o olhar e
a voz acrescentam a isso, e publicamos o número mesmo que seja zero."**

---

### G4 · Validação e falsos positivos

**Desenho exigido:** coorte prospectiva consecutiva, **não** caso-controle;
padrão de referência cego à triagem; separação **por participante** e idealmente
por escola; validação externa; pré-registro da métrica e do corte.
Normas: STARD 2015, **TRIPOD+AI** (2024), QUADAS-2, PROBAST.

**Tamanho de amostra** `[cálculo próprio, fórmula de Buderer]`: para estimar
sensibilidade de 0,90 com ±5%, ~**139 casos**; com prevalência de 7%, ~**1.990
triados**. Com ±10%, ~35 casos, ~500 triados.

**Falsos positivos, prevalência 7%, por 1.000 triados** `[cálculo próprio]`:

| Cenário | Sens. | Espec. | VPP | % dos positivos que são falsos |
|---|---|---|---|---|
| Benfatto (otimista) | 95,5% | 95,7% | 62,6% | 37% |
| Meta plausível | 90% | 90% | **40,4%** | **60%** |
| ETDD70 por participante | 80,6% | 84,6% | 28,3% | 72% |

O **valor preditivo negativo** é alto em todos os cenários (~98–99%): um negativo
é tranquilizador.

**Como o filtro de alfabetização plena muda isso `[INFERÊNCIA]`.** Ao remover
crianças não alfabetizadas, a prevalência de dislexia **entre os testados sobe**,
e o VPP sobe junto. É o mesmo mecanismo dos 35% confirmados entre encaminhados.
**Mas a magnitude depende inteiramente de como a alfabetização é verificada.**

**Evidência: FORTE para a aritmética, INEXISTENTE para o efeito do filtro.**

---

### G5 · Identificar cedo — o argumento que agora joga contra

Intervir cedo tem suporte: efeitos de **0,31–0,84** na educação infantil e 1º ano
contra 0,23–0,27 no 2º e 3º; ganhos quase o dobro para quem recebeu intervenção
no 1º ou 2º ano em relação ao 3º `[FONTE SECUNDÁRIA]`. **Mas** a meta-análise mais
recente de 40 anos de intervenções **não encontrou o ano escolar como moderador
significativo**, e só o ensino fônico teve efeito significativo em ensaios
randomizados (**g = 0,32**, caindo para ~0,20 após correção de viés de publicação).

**Evidência: MODERADA, com discordância aberta.**

**Implicação sob o escopo atual.** Exigir alfabetização plena coloca vocês depois
da janela de maior retorno. **Não usem o argumento de identificação precoce.**
O argumento que resta e que é verificável: a idade média ao diagnóstico no Brasil
é **8,6 anos**, contra recomendação internacional de encaminhar aos 6–7 — vocês
não encurtam essa janela, mas podem **baratear e organizar** o que hoje custa
R$ 1.000 e exige viagem para 34,3% das famílias.

---

## 7. Perguntas abertas criadas por este escopo

### P0 · Quem certifica "plenamente alfabetizada", e com quê? `[GARGALO]`
Decide se o filtro é real ou retórico, e com ele quase toda a especificidade
reivindicável. Se a verificação for um teste dentro do app, ele compete com o
próprio produto. **Nenhuma evidência. Decisão de produto, não de pesquisa.**

### P1 · O onboarding por adulto é vantagem ou confundidor?
Adulto conduzindo a sessão da criança melhora calibração e reduz perda de dados,
mas introduz variabilidade de aplicador. **Nenhum estudo encontrado** sobre efeito
do aplicador em eye-tracking por webcam com criança. Mitigação conhecida:
gamificar a bateria reduziu perda de dados no 1º e 2º quartos do teste e 11 de 14
crianças preferiram a versão gamificada (n=25, não era teste de leitura).

### P2 · Qual é o fluxo quando criança e adulto usam o mesmo produto?
B3 diz que precisam de **modelos separados**. Isso significa dois conjuntos de
normas, dois limiares e dois relatórios. Decidam se o fim de semana comporta os
dois ou se um é demo e o outro é promessa.

### P3 · Prevalência pós-filtro
Sem isso o VPP é indeterminado. Âncoras: 7,5% (Fortes 2016), 7,10% (Yang 2022),
35% entre encaminhados (FMABC).

### P4 · Documento de saída — o que a escola ou a universidade aceita?
LBI (Lei 13.146/2015), política do INEP para atendimento especializado, núcleos
de acessibilidade. Se só laudo de profissional habilitado serve, o relatório do
produto é informativo e nada mais.

### P5 · Teste-reteste por webcam
**Lacuna confirmada: nenhum estudo, em nenhuma idade.** Duas sessões, 1–7 dias,
ICC das medidas por linha. Barato, inédito, e a FDA exigiu isso do EarliPoint.

### P6 · Efeito de comprimento em resolução de linha `[IDEIA NÃO PUBLICADA]`
O efeito de comprimento é o marcador mais consistente, e vocês não resolvem
palavra. Contorno possível: linhas que variem sistematicamente no comprimento
médio das palavras, com tempo por linha normalizado por caractere.
**Confiança baixa. Verifiquem se alguém já fez antes de investir.**

---

## 8. Discordâncias entre as fontes — não resolvidas

1. **Velocidade de leitura em Franzen 2021**: duas leituras divergem — "178 vs
   248 ppm, g=1,67" e "171,3 (38,4) vs 254,8 (47,9) ppm, d≈1,9". `[VERIFICAR]`
2. **CONF-LA sob degradação a 30 Hz**: 78,5% ou 68,8%? `[VERIFICAR]`
3. **Regressões**: Franzen (adultos, 1000 Hz) encontra probabilidade de regressão
   **sem diferença** (g=−0,05); Bonifacci (crianças, 120 Hz) encontra diferença
   significativa em contagem bruta; a meta-análise dá +10,2. Contagem e taxa podem
   ser compatíveis, mas ninguém resolveu.
4. **Amplitude de sacada**: meta-análise dá −0,57°; em italiano é o **maior**
   efeito do estudo (η²=0,150). Ambos fora do alcance de 2°.
5. **Melhor tarefa**: ETDD70 dá texto corrido (83,1%) acima de pseudotexto
   (81,4%); El Hmimdi dá texto **sem significado** e sacadas a LED empatados em
   81,25%, com texto significativo em 70,2%.
6. **ETDD70, mesma base, três resultados**: 82,6% (por criança), 92–93%
   (Akshar Mitra, divisão por registro — vazamento provável), 92–96% (Mahmoud
   2026, por criança, mas o resumo diz 94,3% e a média da tabela é ~93,1%).
7. **GraphoGame**: ensaio dos desenvolvedores acha benefício; avaliação
   independente do NFER/EEF **não acha**. Apresentem os dois.
8. **Independência aparente da literatura**: Benfatto e Nerušil são o **mesmo
   coorte**; 4 grupos reutilizaram essa base. O "estado da arte" de 95–97%
   repousa sobre ~200–300 crianças em três coortes, sem validação cruzada.

---

## 9. O que isso significa para o fim de semana

Entregável decidido: **protótipo funcional + número**.

**O número** é a ablação na ETDD70: degradar 250 → 30 Hz com ~2° de ruído,
validação por participante, teste de permutação, IC por bootstrap, e os **três
baselines lado a lado** (tempo pelo olhar, velocidade pela voz, modelo completo).

**O protótipo** entrega: 3 textos fixos · layout único grande com 3–5 linhas por
tela e entrelinha de ~3 cm · calibração de 5 pontos gamificada + 3 de validação ·
leitura silenciosa e leitura oral separadas · alinhamento forçado contra o texto
esperado · **três saídas** (baixo risco / elevado / inconclusivo) · rejeição
automática de sessão com calibração ruim · onboarding do adulto com histórico
familiar (5 perguntas), 2 perguntas de visão e consentimento.

**O que não entra:** tarefa oculomotora sem texto · taxa de regressões como
feature principal · amplitude sacádica · texto gerado por LLM na hora · qualquer
tela que diga "dislexia" · coleta com criança sem CEP.

**O slide que vocês não podem esquecer:** o baseline. Se o modelo completo não
superar os dois cronômetros, esse é o resultado e ele vai no pitch como está.
Não existe nenhum estudo de leitura por webcam publicado, e as recomendações
formais dizem para não usar webcam em leitura — medir isso com rigor e reportar
honestamente já está acima do padrão do campo.
