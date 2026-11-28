# H1. What does Brazilian data-protection law (LGPD) require for children's data and for webcam-derived data about health or the body, including consent?

Answered by: Claude Code research session (for Lucas Rabay) · Date: 2026-11-28 · Confidence: medium

> This is a careful reading of primary sources, not legal advice. Nobody with legal training has reviewed it. Before running sessions with children, have it checked by a lawyer or by the research ethics committee (CEP) that reviews the study.

## Answer

For a child, the LGPD requires that every use of the data serve the child's best interest and, when consent is the legal basis, that at least one parent or guardian consents "de forma específica e em destaque". For this team, consent is in practice the only basis available, because the reading measures, the voice and the questionnaire are best treated as sensitive data. Whether webcam gaze estimates and a voice recording count as "biometric" data is not settled in Brazil: the LGPD has no definition, ANPD documents disagree with each other, and the ANPD's rule on biometrics is still being written. Data that can reveal a reading disorder, and the vision and family-history answers, are very probably "dado referente à saúde". Separately, collecting data from children to measure or validate anything is research with human beings. It needs approval from a research ethics committee (CEP) **before** the first session, a consent form signed by a guardian (TCLE) and the child's own agreement (assent). That rules out sessions with children this weekend.

### Point by point

1. **Art. 14.** Best interest always applies (caput). The parental-consent rule in §1 names only "crianças", meaning under 12 (ECA art. 2), but the ANPD's age-assurance study says only parental consent is valid for adolescents too. The Código Civil treats under-16s as unable to act alone and 16- to 17-year-olds as acting with assistance. Under Enunciado CD/ANPD nº 1/2023, any basis in art. 7 or art. 11 may be used for children "desde que observado e prevalecente o seu melhor interesse". The ANPD (Paraná note, 2026) treats art. 14 as an added condition of validity, not as a legal basis of its own. A regulation on children's data was opened for input in June 2024; I found no published regulation since.
2. **Sensitive data.** The ANPD's Nota Técnica 17/2025 describes biometric data with the GDPR test (it allows or confirms unique identification). By that test, gaze estimates used only to place the eyes on a line are not biometric. Against that, the ANPD's Radar 5 (2025) calls a face image or voice used to *estimate age* "dados biométricos", with no identification involved. The ANPD's summary of public input (NT 23/2025) asks specifically about "movimento ocular" as behavioural biometrics and records that contributors disagreed. The biometrics regulation is "em andamento", and the concept of health data is also an open item on the ANPD's agenda. Two points do not depend on that outcome. Art. 11 §1 applies the sensitive-data regime to any processing that "revele dados pessoais sensíveis e que possa causar dano", and Lei 14.254/2021 calls dyslexia a "transtorno de aprendizagem". So treat reading measures, voice and questionnaire answers as sensitive (health) data even though the product makes no health claim.
3. **On-device processing is still processing.** "Tratamento" includes "coleta", "utilização", "processamento" and "avaliação" (art. 5 X), and storage is not required. Whether the team is the *controller* of processing that runs in a user's browser and never reaches the team is not addressed by any ANPD document I found. The ANPD's controller test is who decides "as finalidades e os elementos essenciais", which points to the team. That question is open.
4. **Research bases.** A student team is not an "órgão de pesquisa": the ANPD says the definition "não alcança: (i) pessoas naturais". A public university, or a non-profit with research in its statutes, can be one. A body that is not an órgão de pesquisa may still do research, but with sensitive data legitimate interest is excluded, so consent is usually needed. The academic exemption in art. 4 II b is to be read "restritivamente" and still requires an art. 7 or art. 11 basis; a product prototype does not obviously fit it. Pseudonymised data is still personal data; anonymised data stops being personal data only if re-identification takes more than reasonable effort (art. 12). A small sample of classmates or relatives is easy to re-identify.
5. **ECA Digital (Lei 15.211/2025).** Signed 17/09/2025 and in force since 17/03/2026 (art. 41-A, as worded by Lei 15.352/2026). It applies to IT products "direcionado a crianças e a adolescentes ... ou de acesso provável por eles", whatever their commercial nature. Dyssolution declares children as users, so it is "direcionado" and needs no "acesso provável" test. Obligations scale with size and risk (arts. 34 §2 and 39), and the ANPD says purely educational or non-profit services can get "tratamento diferenciado". What matters here:
   - the most protective settings by default (art. 7);
   - risk management (art. 8);
   - public information for parents and children, plus an impact report when data is used beyond what the service strictly needs (art. 16);
   - an impact assessment on children's safety and health, with a public summary (Decreto 12.880/2026 art. 47);
   - no manipulative design, including "inferências emocionais" (Decreto art. 10);
   - no profiling or emotion analysis for advertising (arts. 22 and 26).

   The law bans profiling only for advertising, not in general, and it says nothing specific on biometrics. Age *verification* is required only for content improper for under-18s (art. 9), so not here. Decreto 12.880/2026 gives the ANPD, now the Agência Nacional de Proteção de Dados, the job of regulating and enforcing the law.
6. **Research ethics.** Lei 14.874/2024 (in force since August 2024) and Decreto 12.651/2025 created a national ethics system with a new national body (INAEP). CNS norms stay valid until that body publishes its own (Decreto art. 39), so CEP approval is still required.
   - Every study needs prior ethical review (Lei art. 6), a dated and signed TCLE (art. 18) and, for children, assent (art. 2 II; Res. 466 II.24; Res. 510 art. 12).
   - For vulnerable participants, art. 24 adds that the research must be essential and that data of comparable validity cannot be obtained from adults. It also says the researcher and the child's representative co-sign a notice to the Ministério Público (§2). I could not check how CEPs apply §2 to low-risk studies.
   - Testing only on the team members is not covered by the norms. Res. 510 defines a participant as someone "que não sendo membro da equipe de pesquisa". I found no route to approve data already collected.
7. **"Caso Paraná": confirmed.** On 04/08/2026 the ANPD's Superintendência de Fiscalização ordered the Paraná state education department to stop, immediately, using facial recognition of children and adolescents to record school attendance (Despacho Decisório 2/2026/SFI, based on Nota Técnica 4/2026). The grounds were:
   - no valid art. 11 basis;
   - no showing of necessity or of the child's best interest;
   - a risk assessment that did not cover risks to rights;
   - a "Termo de Consentimento" asked of parents although the department relied on another basis.

## What it changes in the product

### The consent flow to build

**Who consents.** For anyone under 18, a parent or legal guardian consents. This goes beyond the literal text of art. 14 §1, and it follows the ANPD's Radar 5, the Código Civil and the research norms. The child or adolescent is then asked separately and can refuse; a refusal ends the session. An adult reader (18+) consents for themselves on the same screen in the first person.

**How.**
- One checkbox per purpose, all unticked by default (LGPD art. 8 §4 forbids generic authorisations; ECA Digital art. 7 requires the most protective default).
- The reading must work without the optional items (art. 14 §4).
- The adult declares their relationship to the child (art. 14 §5: "esforços razoáveis para verificar").
- In in-person sessions a team member confirms it.
- Withdrawal is one button and deletes what is stored (art. 8 §5).
- Use one legal basis per purpose and say which. The Paraná note treats a consent form used alongside a different basis as misleading parents.

**Adult screen (Portuguese, as it should appear):**

> **Autorização do responsável**
>
> O Dyssolution mostra como uma pessoa leu um texto: o tempo de leitura de cada linha e quantas vezes os olhos voltaram. Não é uma ferramenta de diagnóstico e não diz se alguém tem dislexia ou qualquer outra condição.
>
> Responsáveis por estes dados: [equipe ou instituição], contato: [e-mail]. Quais dados usamos, para quê e como pedir acesso ou exclusão: [link para a página de privacidade].
>
> ☐ Autorizo o uso da câmera deste computador para estimar para onde [nome] olha durante a leitura. As imagens são analisadas neste computador, não são enviadas a ninguém e não são gravadas. *(necessária para a leitura)*
>
> ☐ Autorizo o uso do microfone enquanto [nome] lê em voz alta, para medir a velocidade de leitura. O som é analisado neste computador e apagado assim que a medida é calculada. Nenhuma gravação é guardada ou enviada. *(opcional)*
>
> ☐ Autorizo responder a perguntas sobre a visão de [nome] e sobre dificuldades de leitura na família. Essas respostas são informações sobre saúde. Responder é opcional e não muda a leitura. *(opcional)*
>
> ☐ Autorizo guardar neste computador as medidas desta sessão, sem imagens, sem som e sem nome, por até 30 dias. *(opcional)*
>
> ☐ Declaro que sou mãe, pai ou responsável legal por [nome].
>
> Você pode retirar esta autorização quando quiser, sem dar motivo, pelo botão "Apagar meus dados" ou falando com a equipe. Tudo o que foi guardado será apagado.

Only inside a CEP-approved study, add:

> ☐ Autorizo enviar as medidas desta sessão, sem nome, à equipe do estudo "[título]", aprovado pelo Comitê de Ética em Pesquisa [nome], parecer nº [número].

The signed TCLE required by the CEP is a separate document, normally on paper, with its own required content (Res. 466 IV.3). The app screen does not replace it.

**Child screen (assent), shown after the adult's and read aloud by the adult if needed** (art. 14 §6: information "adequada ao entendimento da criança"):

> Oi! Agora você vai ler um texto na tela.
>
> A câmera vai acompanhar para onde seus olhos olham enquanto você lê. Ninguém vai guardar o vídeo.
>
> *(se o microfone foi autorizado)* Depois, você pode ler um pedaço em voz alta. O computador escuta para contar o tempo e depois apaga o som.
>
> Isso não é prova, não vale nota e ninguém vai achar ruim se você errar.
>
> Você pode parar quando quiser: é só apertar "Parar" ou falar com o adulto.
>
> Você quer ler?  **[Quero ler]**  **[Agora não]**

"Agora não" or "Parar" ends the session and nothing is kept.

### What may be stored, where, and for how long

- **Video:** never stored and never sent (privacy rules 1 and 2 stand). Per the ANPD's Paraná note, hashing or templating face data "não descaracteriza o tratamento de dados biométricos", so no face landmarks, meshes or templates leave memory either.
- **Session record:** measures only; no name, no raw gaze samples, no audio, no transcript. It stays in the browser. By default it is deleted when the session screen closes; it is kept up to 30 days only if the adult ticked the box. The 30 days is a team choice, not a legal figure: the law says "eliminados após o término de seu tratamento" (art. 16).
- **Server:** nothing until a decision record allows it. Even then, only pseudonymised records from a CEP-approved study. The key linking a code to a person is kept apart from the records (the pseudonymisation definition in art. 13 §4), preferably on paper with the signed TCLEs.
- **Research data,** once a study is approved: the researcher must keep it for 5 years after the study ends (Res. 466 XI.2 f). Keeping it for that purpose is allowed by art. 16 I. Plan for that, and plan who holds it.

### Audio

Process on the device and discard the recording once the measure is computed. Keep the reading rate (and, if it is built, the alignment result as numbers), never the sound or a transcript. If forced alignment or speech recognition needs a model, ship it with the app. A cloud speech service would break privacy rule 6, would send a child's voice (possibly biometric, possibly revealing health) to a third party, and would raise international transfer.

### The questionnaire

- **Vision questions (2):** they have a product purpose, because glasses and uncorrected vision affect measurement quality. Suggested wording: "[Nome] usa óculos ou lentes para ler?" and "Algum profissional de saúde já disse que [nome] tem um problema de visão que os óculos não corrigem?" (Sim / Não / Não sei). The answers may feed the "could not be measured reliably" check only.
- **Family-history questions (about 5):** the product makes no use of them, so the necessity principle (art. 6 III) says build them only as part of a CEP-approved study.
- **Rules for both:**
  - Ask about "família próxima" as a group. Never name a relative or ask which relative, because those answers are health data about people who did not consent.
  - Always offer "Prefiro não responder".
  - Store answers only with their own consent, in the same pseudonymous record and with the same retention.
  - Never use them to compute, change or interpret any result shown to anyone (`docs/claims.md`).

### Before any session with a child

1. Find a responsible researcher with an institution, such as a professor at a university that has a CEP. Without one, Res. 466 VII.2.2 says CONEP points the project to a CEP; how that works under the new INAEP is not verified. Decide who the LGPD controller is.
2. Write the protocol and get CEP approval. It must justify including children rather than adults (Res. 466 IV.6 a; Res. 510 art. 12; Lei 14.874 art. 24 II). The CEP has up to 10 working days to accept the file and 30 more to give its opinion (Lei 14.874 art. 14), so plan for weeks.
3. Prepare the TCLE for guardians, the Termo de Assentimento for the child, and the notice to the Ministério Público if the CEP says art. 24 §2 applies.
4. Write a short impact report covering risks to the child's rights, not only leaks (the Paraná note's main criticism). Include the ECA Digital assessment (Decreto 12.880 art. 47) with a public summary.
5. Publish a privacy page: data types, uses, and how to exercise rights (art. 14 §2; ECA Digital art. 16).
6. Build the consent and assent screens and the delete button, and record the data decision in `docs/decisions/`.

Classmates' or relatives' children are not an exception. Assent must be free of "dependência, subordinação ou intimidação" (Res. 466 II.2), which is harder to ensure when the researcher is family.

### What the team may do this weekend

- Run sessions on the four team members themselves to develop and debug.
- Demonstrate the app to consenting adults, using the adult consent screen, with measures shown on screen and then discarded, and nothing exported.
- Any number in the pitch should come from the team's own sessions and be labelled that way ("sessões da própria equipe; não é um estudo").
- Do not use these sessions later as study data without asking a CEP. I found no route to approve data already collected.

### What must not be built

- Face or voice recognition, or any matching of a person across sessions.
- Storage or upload of frames, face landmarks, audio or transcripts.
- Cloud speech or vision services.
- Any score, label or "risk", any interpretation of the questionnaire, or anything that invites self-diagnosis (ECA Digital art. 6 III lists "autodiagnóstico").
- Emotion inference.
- Analytics, advertising or profiling.
- Accounts for children.
- Pre-ticked boxes, or consent screens that push toward "yes" (Decreto 12.880 art. 10).
- Making the reading depend on the questionnaire.
- Sharing results with a school without the guardian's decision.

## Evidence

| Source (with link) | Type | Date and status | What it says (article, quote in Portuguese) |
|---|---|---|---|
| Lei 13.709/2018 (LGPD), [planalto](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) | law | 14/08/2018, in force; compiled text includes changes up to Lei 15.352/2026 | Art. 5 II: "dado pessoal sensível: dado pessoal sobre origem racial ou étnica, [...] dado referente à saúde ou à vida sexual, dado genético ou biométrico, quando vinculado a uma pessoa natural". Art. 5 X: "tratamento: toda operação [...] como as que se referem a coleta, [...] utilização, acesso, [...] processamento, arquivamento, armazenamento, eliminação, avaliação ou controle da informação". Art. 5 XVIII: órgão de pesquisa is a public body "ou pessoa jurídica de direito privado sem fins lucrativos [...] que inclua em sua missão institucional [...] a pesquisa básica ou aplicada". Art. 4 II b: law does not apply to processing "acadêmicos, aplicando-se a esta hipótese os arts. 7º e 11". Art. 11 I: "quando o titular ou seu responsável legal consentir, de forma específica e destacada, para finalidades específicas"; II c: "realização de estudos por órgão de pesquisa, garantida, sempre que possível, a anonimização"; §1: applies "a qualquer tratamento de dados pessoais que revele dados pessoais sensíveis e que possa causar dano ao titular". Art. 12 §2: data "utilizados para formação do perfil comportamental de determinada pessoa natural, se identificada" may count as personal data. Art. 13 §4: pseudonymisation definition. Art. 14 caput: "deverá ser realizado em seu melhor interesse"; §1: "O tratamento de dados pessoais de crianças deverá ser realizado com o consentimento específico e em destaque dado por pelo menos um dos pais ou pelo responsável legal"; §2: keep public "os tipos de dados coletados, a forma de sua utilização e os procedimentos para o exercício dos direitos"; §3: collection without consent only to contact parents, once, no storage, or for protection; §4: no conditioning participation "ao fornecimento de informações pessoais além das estritamente necessárias"; §5: "todos os esforços razoáveis para verificar que o consentimento [...] foi dado pelo responsável"; §6: information "simples, clara e acessível [...] adequada ao entendimento da criança". Art. 8 §4: "autorizações genéricas [...] serão nulas"; §5 revocation "a qualquer momento". Art. 16: data "serão eliminados após o término de seu tratamento", with exceptions (I legal obligation, II research body, IV anonymised exclusive use). |
| ANPD, Conselho Diretor, Circuito Deliberativo 11/2023, [votes](https://www.gov.br/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/cds-ano-2023/cd-11-2023-votos.pdf) and [minutes](https://www.gov.br/anpd/pt-br/assuntos/deliberacoes-do-conselho-diretor/cds-ano-2023/cd-11-2023-ata.pdf) | official guidance (approval of the Enunciado) | 19–22/05/2023; approved 4–0 | Enunciado text as amended by the rapporteur: "O tratamento de dados pessoais de crianças e adolescentes poderá ser realizado com base nas hipóteses legais previstas no art. 7º ou, no caso de dados sensíveis, no art. 11 [...], desde que observado e prevalecente o seu melhor interesse, a ser avaliado no caso concreto". Records the three readings considered (consent as the only basis; art. 11 only; arts. 7 and 11 with best interest) and that the ANPD "poderá estabelecer restrições [...] em situações concretas específicas". The Enunciado binds the ANPD itself ("efeito vinculativo à Autoridade", RIANPD art. 51 II). |
| ANPD, Nota Técnica 210/2024/CON2/CGN, [PDF](https://www.gov.br/anpd/pt-br/acesso-a-informacao/participacao-social/outras-acoes/ts-04-2024-nota-tecnica-210-de-abertura.pdf) | official guidance (opening of public input) | signed 17/06/2024 | Opens input "referente ao regulamento sobre o tratamento de dados pessoais de crianças e adolescentes"; confirms "Enunciado CD/ANPD nº 01, de 22 de maio de 2023". No resulting regulation found. |
| ANPD, Nota Técnica 4/2026/CPDP/CGF/SFI (Paraná), [PDF](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/nota_tecnica_4_versao_publica-educacao_parana.pdf) | enforcement (technical note) | 2026 (public version undated; adopted by the Despacho below) | 5.44: "o art. 14 da LGPD [...] não é uma hipótese legal, mas um parâmetro normativo de validade e legitimidade do tratamento". 5.45: asking parents for a "Termo de Consentimento" while relying on another basis "descumpre o dever de lealdade"; "o cumprimento das obrigações de transparência [...] não deve se confundir com a hipótese legal do consentimento". 5.64: pseudonymisation by hash "não descaracteriza o tratamento de dados biométricos". 5.113: the controller must show the technology is "efetivamente necessária, adequada e proporcional" and "que inexistem alternativas menos intrusivas". 4.3: children's biometrics are among the priorities of the ANPD's "Mapa de Temas Prioritários do biênio 2024-2025". (6.1.4 cites "Enunciado CD/ANPD nº 1/2021", apparently a typo for 2023.) |
| ANPD, Despacho Decisório 2/2026/SFI, [PDF](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/despacho-decisorio-2-2026-sfi_educacao_parana.pdf) | enforcement (preventive measure) | signed 04/08/2026; Boletim de Serviço 06/08/2026; later appeal status not found | "DETERMINAR [...] a suspensão imediata do tratamento de dados pessoais biométricos de crianças e adolescentes da rede pública de ensino do Estado do Paraná [...] realizado para a finalidade de verificação e registro de frequência escolar mediante a utilização de tecnologia de reconhecimento facial". Proof of compliance within 10 working days. |
| ANPD, Radar Tecnológico nº 2, "Biometria e reconhecimento facial", [PDF](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/radar-tecnologico-biometria-anpd-1.pdf) | official guidance (non-binding study) | June 2024 | "A biometria é a análise técnica, realizada por meios matemáticos e estatísticos, das características fisiológicas (tais como impressão digital, face, íris, [...] e voz) ou comportamentais (voz, expressão facial, assinatura, modo de andar etc.) de um indivíduo." "Uma imagem bruta de uma biometria facial pode revelar informações de saúde". |
| ANPD, Nota Técnica 17/2025/CON1/CGN, [PDF](https://www.gov.br/anpd/pt-br/acesso-a-informacao/participacao-social/outras-acoes/ts-01-2025-nota-tecnica-17-de-abertura.pdf) | official guidance (opening of public input on biometrics) | signed 27/05/2025 | 4.1: "Embora a Lei não tenha trazido uma definição específica, a doutrina e [...] (GDPR) [...] descrevem dados biométricos como dados pessoais resultantes de tratamento técnico específico relativo às características físicas, fisiológicas ou comportamentais de uma pessoa natural, que permitam ou confirmem a identificação única dessa pessoa." Cites GDPR Recital 51 (photographs are biometric only with specific technical means for unique identification). |
| ANPD, Nota Técnica 23/2025/CON1/CGN (summary of public input on biometrics), [PDF](https://www.gov.br/anpd/pt-br/acesso-a-informacao/participacao-social/outras-acoes/ts-01-2025/nota-tecnica-no-23-2025-con1-cgn-anpd.pdf) | official guidance (summary of contributions, not an ANPD position) | signed 21/11/2025 | Question 3 asks about "biometria comportamental (por exemplo, reconhecimento de voz, padrões de digitação, movimento ocular)". Convergence: "uma foto simples ou gravação de voz [...] não é biométrica por si só"; uses "para fins estatísticos, analíticos ou de pesquisa, sem a respectiva individualização, não configura tratamento de dados biométricos". Divergence: some contributors hold that "a mera possibilidade técnica de vinculação à identidade já seria suficiente"; some ask for restriction "em contextos como educação, saúde". |
| ANPD, Agenda Regulatória 2025–2026, [page](https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1) | regulation (agenda) | read 28/11/2026 | Item "Dados Pessoais Sensíveis – Dados Biométricos": "Em andamento", input taken June–August 2025. Item 12 "Dados pessoais sensíveis: dados de saúde" will address "(i) o conceito de dado pessoal sensível referente à saúde": "Não realizada até o momento". Item 18 "Hipótese Legal – Consentimento": internal drafting. |
| ANPD, Radar Tecnológico nº 4, "Neurotecnologias", [PDF](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/radar-tecnologico-4-neurotecnologias.pdf) | official guidance (non-binding study) | 2025 | "entende-se como dado referente à saúde aquele que revele informação sobre a saúde física ou mental do titular no passado, no presente ou no futuro". Mentions recognising affective states from "voz e fala, e até rastreamento de movimento das pálpebras e do olhar". |
| ANPD, Radar Tecnológico nº 5, "Mecanismos de aferição de idade", [PDF](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/radar-tecnologico-5-mecanismos-de-afericao-de-idade.pdf) | official guidance (non-binding study) | October 2025 | "A estimativa de idade por biometria consiste no uso de dados biométricos (por exemplo, a imagem da face ou a voz do usuário)". "No caso de usuários crianças e adolescentes, o consentimento válido é somente aquele fornecido por um de seus pais ou responsável legal segundo a LGPD (Brasil, 2018, art. 14)." |
| ANPD, "Mecanismos confiáveis de aferição de idade: orientações preliminares", [PDF](https://www.gov.br/anpd/pt-br/assuntos/eca-digital/mecanismos-confiaveis-de-afericao-de-idade-orientacoes-preliminares.pdf) | official guidance | March 2026, v1.0, preliminary | Biometric data in age assurance "tende a exigir fundamentação mais robusta [...] especialmente quando existirem alternativas menos intrusivas"; recommends "Evitem o armazenamento de dados pessoais biométricos, imagens"; RIPD under LGPD art. 38 and ECA Digital art. 16. |
| ANPD, Guia "Tratamento de dados pessoais para fins acadêmicos e para a realização de estudos e pesquisas", [PDF](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/web-guia-anpd-tratamento-de-dados-para-fins-academicos.pdf) | official guidance | June 2023, v1.0 | "O afastamento parcial da lgpd deve ser interpretado restritivamente, limitando-se às situações em que o tratamento [...] esteja estritamente vinculado ao exercício da liberdade acadêmica." "A definição de órgão de pesquisa não alcança: (i) pessoas naturais; (ii) pessoas jurídicas de direito privado com fins lucrativos". For non-research bodies with sensitive data, "não se admite o recurso à hipótese legal do legítimo interesse", which may require consent "de forma específica e destacada". Researchers must also go to "Comitês de Ética em Pesquisa (cep) ou da Comissão Nacional de Ética em Pesquisa (Conep)". |
| ANPD, Guia orientativo agentes de tratamento e encarregado, [PDF](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_agentes_de_tratamento_e_encarregado___defeso_eleitoral.pdf) | official guidance | April 2022, v2.0 | Natural persons are controllers "quando atuarem de acordo com os próprios interesses, com poder de decisão sobre as finalidades e os elementos essenciais de tratamento". Says nothing on processing the controller never accesses. |
| Lei 15.211/2025 (ECA Digital), [planalto](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm) | law | 17/09/2025; in force 17/03/2026 | Art. 1: applies to every IT product or service "direcionado a crianças e a adolescentes no País ou de acesso provável por eles, independentemente de sua [...] oferta, comercialização". Art. 2 V: "perfilamento" includes inferences about "saúde". Art. 6 III: prevent inducing "autodiagnóstico e automedicação". Art. 7: "garantir, por padrão, a configuração no modelo mais protetivo disponível". Art. 9 §1: age verification "vedada a autodeclaração", only for content improper for under-18s. Art. 16 p.u.: for processing beyond "os estritamente necessários", map risks and prepare an impact report. Art. 22: no profiling "para direcionamento de publicidade comercial [...] bem como o emprego de análise emocional". Art. 34 §2: "tratamento diferenciado e proporcional". Art. 39: obligations of arts. 6, 17–20, 27–29, 31, 32, 40 scaled to "o número de usuários e o porte do fornecedor". Art. 41-A: "Esta Lei entra em vigor em 17 de março de 2026. (Incluído pela Lei nº 15.352, de 2026)". |
| Decreto 12.880/2026, [planalto](https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2026/decreto/D12880.htm) | regulation | 18/03/2026, in force on publication | Art. 1 p.u.: "Competem à Agência Nacional de Proteção de Dados – ANPD a regulamentação e a fiscalização do disposto na Lei nº 15.211". Art. 2 IV: age assurance may use "análise documental, biométrica e de padrões de uso". Art. 10 p.u. II: bans exploiting vulnerabilities through "inferências emocionais". Art. 47: suppliers "deverão realizar avaliação de impacto à segurança e à saúde de crianças"; §1 public summary. |
| ANPD, guide "Fornecedores de produtos ou serviços de tecnologia da informação: escopo e obrigações gerais do ECA Digital", [PDF](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-fornecedores-de-produtos-ou-servicos-de-tecnologia-da-informacao.pdf), and the ANPD [ECA Digital page](https://www.gov.br/anpd/pt-br/assuntos/eca-digital/eca-digital-english) | official guidance | October 2026 | "Acesso provável" extends the law beyond services "direcionados – isto é, declaradamente voltados"; its three requirements are cumulative. "A ênfase, portanto, não recai sobre a natureza econômica da atividade". "Podem receber tratamento diferenciado, por exemplo, plataformas de natureza estritamente educativa". The ECA Digital page names Decreto 12.622/2025 (ANPD's role) and Lei 15.352/2026 (ANPD becomes an agency). |
| Lei 14.874/2024 (research with human beings), [planalto](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/L14874.htm) | law | 28/05/2024; in force 90 days after publication on 29/05/2024 | Art. 2 II: assent "sem prejuízo do necessário consentimento dos responsáveis legais"; XXXIV: research includes "o manejo de seus dados". Art. 6: "sujeitar-se-á a análise ética prévia". Art. 14: CEP accepts in "até 10 (dez) dias úteis" and opines within "30 (trinta) dias úteis". Art. 18: participation "condicionada à autorização expressa [...] mediante assinatura do TCLE"; §1 valid only "datado e assinado". Art. 24 II: research "essencial [...] e não ser possível obter dados de validade comparável mediante a participação de indivíduos adultos"; §2: "O pesquisador responsável e o representante do incapaz coassinarão comunicação ao Ministério Público". Art. 59: breach is "infração ética". Art. 61: participants' data protection governed by this law, LGPD "subsidiariamente". |
| Decreto 12.651/2025, [planalto](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12651.htm) | regulation | 07/10/2025, in force on publication | Art. 32 §1 I: "crianças e adolescentes" are a "grupo especial". Art. 35 §2: low-risk social-science research may get "procedimento de notificação [...] ou de análise simplificada" (norm pending). Art. 39: "permanecem válidas as normas do Conselho Nacional de Saúde que não contrariem" the law. Art. 40: CONEP remains the appeal body until INAEP members take office. |
| INAEP, Voto nº 3/2026, [PDF](https://www.gov.br/saude/pt-br/composicao/orgaos-colegiados/inaep/reunioes/votos/voto-no-3-2026-inaep-decit-sctie-ms.pdf) | official (ethics system) | signed 26/02/2026 | The new national body is working under provisional internal rules. |
| CNS Resolução 466/2012, [BVS](https://bvsms.saude.gov.br/bvs/saudelegis/cns/2013/res0466_12_12_2012.html) | regulation (ethics norm) | 12/12/2012; valid in the transition (Decreto 12.651 art. 39) | II.2: assent "livre de vícios [...], dependência, subordinação ou intimidação". II.24: "Termo de Assentimento - documento elaborado em linguagem acessível para os menores [...] sem prejuízo do consentimento de seus responsáveis legais". IV.6 a: including children needs "justificativa clara de sua escolha, especificada no protocolo e aprovada pelo CEP". VII.2.2: researcher "sem vínculo institucional": CONEP indicates a CEP. XI.2 a: submit "antes de iniciar a pesquisa"; f: keep data "por um período de 5 anos". VI: "A Plataforma BRASIL é o sistema oficial". |
| CNS Resolução 510/2016, [BVS](https://bvsms.saude.gov.br/bvs/saudelegis/cns/2016/res0510_07_04_2016.html) | regulation (ethics norm) | 07/04/2016; valid in the transition | Art. 1 p.u. (item printed "III" on the BVS page): exempts "atividade realizada com o intuito exclusivamente de educação, ensino ou treinamento sem finalidade de pesquisa científica"; §2: if the intent arises "de incorporação dos resultados dessas atividades em um projeto de pesquisa", submission is mandatory. Art. 2 XIII: participant is someone "que não sendo membro da equipe de pesquisa". Art. 12: justify choosing children; obtain "o assentimento do participante e o consentimento [...] dos representantes legais". Art. 15: consent may be recorded "sob a forma escrita, sonora, imagética". |
| Lei 8.069/1990 (ECA), [planalto](https://www.planalto.gov.br/ccivil_03/leis/l8069.htm); Código Civil, [planalto](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm) | law | in force | ECA art. 2: "criança [...] a pessoa até doze anos de idade incompletos, e adolescente aquela entre doze e dezoito anos". CC art. 3: "absolutamente incapazes [...] os menores de 16 (dezesseis) anos"; art. 4 I: relatively incapable "os maiores de dezesseis e menores de dezoito anos". |
| Lei 14.254/2021, [planalto](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14254.htm) | law | 30/11/2021, in force | Art. 1: "educandos com dislexia, Transtorno do Deficit de Atenção com Hiperatividade (TDAH) ou outro transtorno de aprendizagem"; p.u.: "encaminhamento do educando para diagnóstico [...] apoio terapêutico especializado na rede de saúde". Supports treating reading-disorder information as health-related. |
| GDPR art. 4(14)–(15), [gdpr-info.eu](https://gdpr-info.eu/art-4-gdpr/) `[SECONDARY]` (unofficial mirror; EUR-Lex returned an empty page) | law (EU, comparison only) | 2016/679 | (14) biometric data "resulting from specific technical processing relating to the physical, physiological or behavioural characteristics of a natural person, which allow or confirm the unique identification of that natural person". (15) health data "related to the physical or mental health of a natural person [...] which reveal information about his or her health status". |

## Limits

- **Not legal advice,** and not reviewed by anyone with legal training. ANPD Radars, guides and technical notes do not bind controllers. The Enunciado binds the ANPD itself. The Paraná decision is a preventive measure in one case.
- **Unsettled points, reported rather than resolved:**
  - whether gaze estimates and voice are biometric data (the ANPD regulation is pending, and NT 17/2025 and Radar 5 point different ways);
  - the meaning of "dado referente à saúde" (ANPD agenda item not started);
  - whether adolescents may consent alone (the text of art. 14 §1 against Radar 5);
  - whether the team controls processing that never leaves the user's browser;
  - whether an in-person prototype counts as a service "fornecido a distância" under ECA Digital art. 2 I;
  - how CEPs apply Lei 14.874 art. 24 §2 (notice to the Ministério Público) to low-risk studies with children;
  - whether Res. 466 or Res. 510 governs this study (that is for the CEP).
- **Not verified:** whether INAEP has yet issued norms replacing Res. 466/510; whether Plataforma Brasil is still the submission system; who indicates a CEP for researchers without an institution under the new system; whether the Paraná department appealed and what followed; the DOU original of the Enunciado (I quote it from the ANPD's own vote and the Paraná note, which differ only in the words "no caso de dados sensíveis").
- **Searched and not found:** an ANPD regulation on children's data under LGPD art. 14 after the June 2024 input; any ANPD statement on processing done only on the user's device; any CNS/CONEP provision allowing ethical approval after data collection; ANPD guidance specific to eye tracking or reading-aloud voice analysis.
- **Not consulted:** case law, journals' editorial requirements on CEP approval, and the Lei 15.352/2026 text itself (its effects are read from the planalto compiled texts and the ANPD page).

## Proposed change to docs/privacy.md (needs a reviewer from each pair)

Not applied. Written against `docs/privacy.md` as it stands after decision 0004, which already covers audio in rules 1 to 3. The text below changes rules 2, 3 and 6, adds rules 7 to 12, and replaces the "Not decided yet" section. It should land with a decision record in `docs/decisions/`, because it covers data leaving the browser.

### Rules

1. **Video and audio stay in the browser.** *(unchanged)*
2. **Video and audio are never stored.** No frames, screenshots, images, recordings, **transcripts, face landmarks or face templates** of the person are written to disk, in the browser or elsewhere. **A recording is discarded as soon as its measures are computed.**
3. **The session record holds measures only.** `SessionRecord` has no video, no audio, no raw gaze samples **and no name**. Raw samples stay in the browser's memory for the length of the session.
4. **The server learns as little as possible.** *(unchanged)*
5. **Real recordings stay out of git.** *(unchanged)*
6. **The browser talks only to its own address.** No third-party scripts, fonts, analytics or model downloads at run time. **Speech and vision models ship with the app.**
7. **Consent comes first, one purpose at a time.** Before the camera, the microphone, the questionnaire or any storage is used, an adult gives a separate, specific consent for each. For a reader under 18 that adult is a parent or legal guardian, who declares the relationship. Nothing is pre-ticked. The reading works without the optional items. Withdrawing consent is one button and deletes what was stored.
8. **The child is asked too.** After the adult consents, the child is told in plain words what will happen and asked whether they want to read. "No" or "stop" at any point ends the session and nothing is kept.
9. **Questionnaire answers are health data.** Vision questions may be asked to judge measurement quality. Family-history questions are asked only inside an approved study. No relative is named or singled out, and "prefer not to answer" is always offered. Answers are stored only with their own consent, in the same record, and are never used to compute, change or interpret a result. *(Decision 0007, if approved, uses family history as an indicator. This rule would then read: "used in a result only with the adult's consent to that use, stated on the consent screen".)*
10. **No session with a child outside an approved study.** Until a research ethics committee (CEP) approves a protocol, sessions run only with team members and consenting adults, and nothing from them is used as study data. Data from a child collected without that approval is never used.
11. **Records are pseudonymous and short-lived.** By default a session record is deleted when the session screen closes. With the adult's consent it is kept on that device for at most 30 days. Inside an approved study, records carry a code instead of a name, and the key linking codes to people is kept apart from the records.
12. **No identification and no inference about the person.** Face and voice are never used to recognise or match a person, to infer emotions, or to build a profile.

### Not decided yet

| Question | Who answers it |
|---|---|
| What Brazilian data-protection law (LGPD) requires for children's data and for data derived from a webcam or a microphone, including consent | Answered by H1 (`research/findings/H1-lgpd-children-webcam-voice.md`); rules 7 to 12 follow from it |
| Whether session records are stored on the server at all, for how long, and tied to what identity | A decision record. H1 limits it to pseudonymised records from a CEP-approved study, with the identity key kept apart |
| Who is the legal controller of the data (the team, or a university that hosts the study) and who is the responsible researcher | The core pair, before any study with children |
| Whether gaze estimates and voice count as biometric data under the LGPD | The ANPD's pending rule on biometric data; until then, treat them as sensitive |
| What the language-model provider keeps of the text requests | Product, when the text route is built |

Until the second and third rows are answered, session records are not sent to the server.
