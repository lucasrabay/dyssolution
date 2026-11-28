# Privacy, regulation and validation

Bottom line: gaze data is not harmless. The literature shows that eye movements can identify a person, recorded while reading, from a few seconds of data. They can also reveal age, gender, health conditions and cognitive traits. Brazilian law treats biometric and health data about a child as sensitive (LGPD arts. 5º II, 11, 14). In August 2026 the ANPD ordered Paraná to stop facial recognition in its schools. The grounds were a missing legal basis, no necessity test and no evidence of best interest. So keeping video in the browser, storing only derived reading measures and minimising what is kept is the right design, and the team has to be able to defend it in writing.

Since 17 March 2026, the ECA Digital (Lei 15.211/2025, regulated by Decreto 12.880/2026 with the ANPD as enforcer) has applied to any product "de acesso provável" by children. It requires privacy by default and, where data goes beyond what the service strictly needs, a risk mapping and an impact report.

On medical-device regulation, the deciding factor is intended use. ANVISA classes software that informs diagnostic decisions as class II or higher (RDC 751/2022, Rule 11). Its own Q&A calls even an online hearing self-test used "a título de triagem" a class II SaMD. Any screening, risk or diagnosis claim would therefore pull Dyssolution into ANVISA's scope. PL 2338/2023 (the AI bill) is still a bill, waiting for a committee report in the Câmara as of 13 Nov 2026. It does not make "education + health" high-risk wholesale; its art. 14 targets determinant decisions.

On validation: with a small number of readers, the evaluation has to be split by person (record-wise CV inflates accuracy). It should use nested CV or a held-out set, report wide intervals (about ±10% at n=100), run a label-permutation test and report results per subgroup. At 7% prevalence even a 90/90 classifier is right only 40% of the time it flags someone, so any "positive" wording would mostly be wrong.

None of this is legal advice. The points marked "lawyer" below need a qualified reading, ideally a data-protection lawyer and a CEP.

## A1. What gaze data reveals, and privacy-preserving eye tracking

- **Kröger, Lutz & Müller 2020 — What does your gaze reveal about you? On the privacy implications of eye tracking.** *Privacy and Identity Management (IFIP AICT 576), Springer, pp. 226–241; open access CC BY.* [link](https://doi.org/10.1007/978-3-030-42504-3_15) [R]
  - What: a structured literature review. Eye-tracking data "may implicitly contain information about a user's biometric identity, gender, age, ethnicity, body weight, personality traits, drug consumption habits, emotional state, skills and abilities, fears, interests, and sexual preferences". Certain measures "can be used to diagnose various physical and mental health conditions." The authors present it as a basis for privacy impact assessments.
  - Backs: video stays in the browser; no raw gaze samples stored; treat derived measures as potentially sensitive personal data; write an impact assessment (RIPD).
  - Limits: a review of lab studies, mostly with research-grade trackers. How much each inference transfers to noisy webcam gaze is unknown. The abstract came from the Semantic Scholar and OpenAlex records because the Springer page redirected to a login.

- **Liebling & Preibusch 2014 — Privacy considerations for a pervasive eye tracking world.** *UbiComp Adjunct 2014 (PETMEI workshop), ACM, pp. 1169–1177.* [link](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/eyetracking-privacy-cameraready.pdf) [TC]
  - What: they predict that gaze trackers "will follow the path of webcams". Gaze privacy loss is "more opaque" than a webcam's, so gaze data "should be protected by both policy and good data hygiene". The remedies they propose:
    - Store fixations or regions of interest rather than "the raw tracker output at each timestamp".
    - Add noise ("fuzzing").
    - Give users dashboards of the data collected and of what can be inferred from it.
    - Do not expect users to understand "the mapping of raw data to sensitive attributes"; developers must explain it.
  - Backs: no raw samples stored; keep only aggregated reading measures; tell the reader in plain language what is kept.
  - Limits: a position paper, not empirical; pre-dates modern ML.

- **Lohr & Komogortsev 2022 — Eye Know You Too: a DenseNet architecture for end-to-end eye movement biometrics.** *arXiv 2201.02110 (later IEEE T-BIOM).* [link](https://arxiv.org/abs/2201.02110) [TC]
  - What: on GazeBase (322 participants, EyeLink 1000 at 1000 Hz), the model reached 3.66% equal error rate. It enrolled and authenticated people "with just 5 s of eye movements during a reading task". With 30 s of reading, it reached an estimated 5% false rejection rate at a false acceptance rate of 10⁻⁴. Identification stayed better than chance with data degraded to 50 Hz.
  - Backs: **eye movements recorded during reading are a behavioural biometric.** Do not keep raw gaze traces. Under Decreto 10.046/2019 art. 2º II, behavioural traits used for automated recognition count as "atributos biométricos" (see B1). Session measures should be aggregates that cannot be replayed into a trace.
  - Limits: research-grade tracker. Webcam gaze is far noisier, so re-identification from webcam data is likely much weaker, but no one has shown it is impossible.

- **Katsini, Abdrabou, Raptis, Khamis & Alt 2020 — The role of eye gaze in security and privacy applications: survey and future HCI research directions.** *CHI 2020, ACM.* [link](https://doi.org/10.1145/3313831.3376840) [R]
  - What: 20 years of gaze-security research, sorted into authentication, privacy protection, and gaze monitoring during security-critical tasks. It names "understanding the privacy implications of pervasive eye tracking" as an open direction.
  - Backs: gaze works as an authentication and identification signal; treat it as identifying.
  - Limits: a survey; no new quantitative evidence.

- **Steil, Hagestedt, Huang & Bulling 2019 — Privacy-aware eye tracking using differential privacy.** *ETRA 2019, ACM.* [link](https://arxiv.org/abs/1812.08000) [R]
  - What: an online survey (N=124) asked with whom users would share gaze data. A differential-privacy method, tested on a new 20-participant dataset, "can prevent user re-identification and protect gender information" while still classifying document type well.
  - Backs: if aggregated measures ever leave the device (for example to train a model), there are established privacy techniques for gaze; noise helps against re-identification.
  - Limits: VR headset data; small sample. Differential privacy costs accuracy, which would hurt a small-n study.

- **Bozkir, Özdel, Wang, David-John, Gao, Butler, Jain & Kasneci 2023/2026 — Eye-tracked virtual reality: a comprehensive survey on methods and privacy challenges.** *Proceedings of the IEEE (2026), DOI 10.1109/JPROC.2026.3653661; arXiv preprint 2023.* [link](https://arxiv.org/abs/2305.14080) [R]
  - What: covers eye-tracking, VR and privacy work from 2012 to 2022. Gaze "reveals users' privacy-sensitive attributes when combined with the information about the presented stimulus". It reviews eye-based authentication and privacy-preserving methods.
  - Backs: the stimulus (the reading text) plus gaze is the sensitive pair. The text stays fixed and public; only per-session summaries are kept.
  - Limits: VR focus. Cite it as Proceedings of the IEEE 2026, not only "2023".

- **Presidência da República 2019 — Decreto nº 10.046, art. 2º II (definition of biometric attributes).** *Planalto.* [link](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/decreto/D10046.htm) [TC]
  - What: "atributos biométricos - características biológicas e comportamentais mensuráveis da pessoa natural que podem ser coletadas para reconhecimento automatizado, tais como a palma da mão, as digitais dos dedos, a retina ou a íris dos olhos, o formato da face, a voz e a maneira de andar". Gloss: biometric attributes are measurable biological *and behavioural* traits that can be collected for automated recognition, such as the iris, the face, the voice or the gait. The ANPD quotes this definition in Nota Técnica 4/2026 (see B1).
  - Backs: face video, and possibly raw gaze traces, fall under "dado biométrico", which is sensitive data under LGPD art. 5º II. This supports keeping video in the browser and not storing raw samples.
  - Limits: the decree governs data sharing in the federal administration and is subject to ADI 6649. Whether it applies to a private web app, and whether aggregated reading measures count as biometric, needs a lawyer's reading.

## A2. Webcam proctoring and school surveillance as cautionary precedents

- **U.S. District Court, N.D. Ohio (Judge J. Philip Calabrese) 2022 — Ogletree v. Cleveland State University, No. 1:21-cv-00500, Opinion and Order (Doc. 37, filed 22 Aug 2022).** *Federal court opinion.* [link](https://epic.org/wp-content/uploads/2022/08/ogletree-v-cleveland-state-university.pdf) [TC]
  - What: a public university had a student scan his bedroom on webcam before a remote exam. The court held: "Mr. Ogletree's privacy interest in his home outweighs Cleveland State's interests in scanning his room… Cleveland State's practice of conducting room scans is unreasonable under the Fourth Amendment." The court also weighed how effective the scans were and what alternatives existed (FPF summary: [link](https://fpf.org/blog/federal-court-deems-universitys-use-of-room-scans-within-the-home-unconstitutional/)).
  - Backs: camera images of a home are highly sensitive. Never send or store video; show the camera preview only locally.
  - Limits: a US constitutional ruling about a public university and an adult student; not Brazilian law. It shows the public and legal mood, not a binding standard.

- **Coghlan, Miller & Paterson 2021 — Good proctor or "Big Brother"? Ethics of online exam supervision technologies.** *Philosophy & Technology 34.* [link](https://doi.org/10.1007/s13347-021-00476-1) [R]
  - What: an ethical analysis of AI webcam proctoring covering fairness, non-maleficence, transparency, privacy, autonomy, liberty and trust. Students saw these tools as a "Big Brother-like" threat.
  - Backs: be transparent about what the camera does; no hidden inference; local-only processing.
  - Limits: philosophical analysis; no empirical outcome data.

- **Human Rights Watch 2022 — "How dare they peep into my private life?" Children's rights violations by governments that endorsed online learning during the Covid-19 pandemic.** *HRW report, 25 May 2022.* [link](https://www.hrw.org/report/2022/05/25/how-dare-they-peep-my-private-life/childrens-rights-violations-governments) [R]
  - What: 145 of the 163 EdTech products reviewed (89%) "appeared to engage in data practices" that risked or infringed children's rights. The sample covered 49 governments, Brazil among them (São Paulo and Minas Gerais).
  - Brazil-specific findings: Stoodi used key logging to capture children's names and searches and sent them to an advertising firm. Descomplica, Mangahigh and others ran session recorders (Hotjar). Centro de Mídias SP and Explicaê had SDKs with camera access.
  - Backs: no third-party requests at run time; no analytics or session-replay SDKs; audit the network tab before every demo.
  - Limits: technical analysis done in 2021; some products may have changed since. I read about half the report, including the Brazil tables.

## B1. Brazil: data protection, children, education and AI

- **Congresso Nacional 2018 — Lei nº 13.709/2018 (LGPD), arts. 5º, 6º, 11, 14, 16, 20, 38, 46.** *Planalto.* [link](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) [TC]
  - Art. 5º II: "dado pessoal sensível: dado pessoal sobre … dado referente à saúde ou à vida sexual, dado genético ou biométrico, quando vinculado a uma pessoa natural". Gloss: data about health, or genetic or biometric data, is sensitive when linked to a natural person.
  - Art. 5º III and art. 12: anonymised data is not personal data, but under art. 12 §2º data used "para formação do perfil comportamental de determinada pessoa natural, se identificada" can still count as personal data. Gloss: data used to build a behavioural profile of an identified person stays personal data.
  - Art. 6º III, necessidade: "limitação do tratamento ao mínimo necessário para a realização de suas finalidades". Gloss: processing limited to the minimum its purpose requires.
  - Art. 11 I: sensitive data only "quando o titular ou seu responsável legal consentir, de forma específica e destacada, para finalidades específicas". Gloss: specific, highlighted consent for specific purposes. Art. 11 II c allows "realização de estudos por órgão de pesquisa, garantida, sempre que possível, a anonimização". Gloss: studies by a research body, anonymised where possible.
  - Art. 14 caput: "O tratamento de dados pessoais de crianças e de adolescentes deverá ser realizado em seu melhor interesse". Gloss: in their best interest.
  - Art. 14 §1º: "O tratamento de dados pessoais de crianças deverá ser realizado com o consentimento específico e em destaque dado por pelo menos um dos pais ou pelo responsável legal." Gloss: for *children*, specific consent from at least one parent or guardian; the paragraph does not mention adolescents.
  - Art. 14 §4º: participation may not be conditioned on giving more data than strictly necessary. §6º: information must be "simples, clara e acessível", suited to the child.
  - Art. 16: data must be deleted "após o término de seu tratamento" (once processing ends); research is an exception.
  - Art. 20: right to review decisions taken solely by automated processing, including profiling.
  - Art. 38: the ANPD may require a data protection impact report (RIPD), including for sensitive data.
  - Art. 46: technical and administrative security measures.
  - Backs: video stays in the browser and is never stored (necessity); only reading measures kept; consent screen (TCLE/TALE plus LGPD wording); deletion once a session ends; no "diagnosis" from automated output.
  - Limits: whether derived gaze measures are biometric or health data is not settled; lawyer. The page text has encoding errors, so I restored the accents.

- **ANPD Conselho Diretor 2023 — Enunciado CD/ANPD nº 1/2023 (legal bases for children's data).** *Quoted in full in ANPD Nota Técnica nº 4/2026, §5.43.* [link](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/nota_tecnica_4_versao_publica-educacao_parana.pdf/@@display-file/file) [TC]
  - What: "O tratamento de dados pessoais de crianças e adolescentes poderá ser realizado com base nas hipóteses legais previstas no art. 7º ou no art. 11 da Lei Geral de Proteção de Dados Pessoais (LGPD), desde que observado e prevalecente o seu melhor interesse, a ser avaliado no caso concreto, nos termos do art. 14 da Lei." Gloss: any legal basis in arts. 7 or 11 may be used, provided the child's best interest prevails case by case. The ANPD adds (NT 4/2026 §5.44) that art. 14 "não é uma hipótese legal, mas um parâmetro normativo de validade e legitimidade do tratamento". Gloss: art. 14 is not a legal basis but a test of whether the processing is valid. Commentators date it 22 May 2023, published in the DOU 24 May 2023.
  - Backs: parental consent is not the only route. For sensitive data, art. 11 still applies, and a documented best-interest assessment is needed in every case.
  - Limits: I read the text as the ANPD quotes it, not the DOU original. Pick the legal basis with a lawyer.

- **ANPD Superintendência de Fiscalização 2026 — Despacho Decisório nº 2/2026/SFI (Processo 00261.007049/2024-06), Secretaria de Educação do Paraná.** *ANPD; signed 04 Aug 2026, published in the Boletim de Serviço 06 Aug 2026.* [link](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/despacho-decisorio-2-2026-sfi_educacao_parana.pdf/@@display-file/file) [TC]
  - What: it orders "a suspensão imediata do tratamento de dados pessoais biométricos de crianças e adolescentes da rede pública de ensino do Estado do Paraná … para a finalidade de verificação e registro de frequência escolar mediante a utilização de tecnologia de reconhecimento facial". Gloss: immediate suspension of the processing of children's biometric data for school attendance by facial recognition. Other terms:
    - The order reaches operators and sub-operators.
    - Compliance must be proved within 10 working days.
    - It is a "medida preventiva" (preventive measure).
    - The file goes to the sanctions unit and to the Ministério Público do Paraná.
  - Nota Técnica 4/2026 §6.1, the basis: no adequate legal basis under art. 11. The processing was "desnecessário, desproporcional e excessivo" (art. 6º III), "tendo em vista a existência de meios menos invasivos". The RIPD was insufficient. Still unproven were "a confiabilidade e não discriminação do algoritmo, a avaliação de alternativas menos invasivas e o atendimento concreto ao melhor interesse dos estudantes" (the reliability and non-discrimination of the algorithm, the assessment of less invasive alternatives, and actual service of the students' best interest).
  - Backs: this is the closest Brazilian precedent, a school camera system used on children. It supports: video never leaves the browser; a written necessity and proportionality analysis; a less-invasive fallback (voice-only or touch-only mode); fairness testing; an RIPD.
  - Limits: a preventive measure by a superintendency, not a final sanction or a Board decision; appeal is possible. The facts (identification for attendance at scale, stored templates) differ from on-device reading measures.

- **Congresso Nacional 2025 — Lei nº 15.211, de 17 de setembro de 2025 (Estatuto Digital da Criança e do Adolescente, "ECA Digital").** *Planalto.* [link](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm) [TC]
  - What:
    - Scope (art. 1): IT products "direcionado[s] a crianças e a adolescentes" or "de acesso provável" by them.
    - In force since 17 Mar 2026 (art. 41-A, inserted by Lei 15.352/2026).
    - Art. 5º: duties of prevention, protection, information and security, "em conformidade com o princípio do melhor interesse".
    - Art. 7º: by default, "no modelo mais protetivo disponível em relação à privacidade e à proteção de dados pessoais". Gloss: the default settings must be the most protective available.
    - Art. 16: inform parents and children of risks and privacy measures "em conformidade com o disposto no art. 14 da [LGPD]". Its parágrafo único: where processing goes beyond what is "estritamente necessários para a operação do produto", the controller must "mapear os riscos" and "elaborar relatório de impacto". Gloss: map the risks and write an impact report.
    - Art. 22: bans profiling and "análise emocional" for advertising to children.
    - Art. 34: an autonomous administrative authority enforces the law.
  - Backs: privacy by default; no analytics or advertising; parent and child information screens; an impact report if session measures are ever kept for model training.
  - Limits: written mainly for platforms, app stores and social networks. How it applies to a free assessment tool is untested; lawyer.

- **Presidência da República 2026 — Decreto nº 12.880, de 18 de março de 2026 (regulates the ECA Digital).** *Planalto.* [link](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/Decreto/D12880.htm) [TC]
  - What: it creates the Política Nacional de Promoção e Proteção dos Direitos da Criança e do Adolescente no Ambiente Digital.
    - Art. 1º p.u.: "Compete à Agência Nacional de Proteção de Dados – ANPD a regulamentação e a fiscalização". Gloss: the ANPD regulates and enforces.
    - Art. 4º VII: privacy and data protection as a principle.
    - Art. 24: data collected for age checks may not be reused for another purpose.
    - Art. 47: an impact assessment "com identificação e análise de riscos", with a public summary.
    - The decree does not explicitly address educational or school technology.
  - Backs: the ANPD is the single enforcer for both LGPD and ECA Digital, so one privacy story covers both.
  - Limits: most of it concerns age verification, content and advertising.

- **Congresso Nacional 2021 — Lei nº 14.254, de 30 de novembro de 2021 (follow-up for learners with dyslexia, ADHD or other learning disorders).** *Planalto.* [link](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/L14254.htm) [TC]
  - What:
    - Art. 1º p.u.: the programme "compreende a identificação precoce do transtorno, o encaminhamento do educando para diagnóstico, o apoio educacional … bem como o apoio terapêutico especializado na rede de saúde". Gloss: the programme covers early identification, referral *for diagnosis*, educational support and therapy in the health network.
    - Art. 4º p.u.: therapeutic intervention takes place "em serviço de saúde em que seja possível a avaliação diagnóstica". Gloss: in a health service able to diagnose.
    - Art. 5º: education systems must give teachers "formação continuada para capacitá-los à identificação precoce dos sinais relacionados aos transtornos de aprendizagem". Gloss: in-service training to recognise early signs.
  - Backs: not a diagnostic tool. The law itself separates school-side early identification of signs from diagnosis in health services. Dyssolution fits on the school side, supporting teachers' observation and referral, never replacing diagnosis.
  - Limits: the law says nothing about technology or software.

- **Congresso Nacional 2025 — Lei nº 15.247, de 31 de outubro de 2025 (Compromisso Nacional Criança Alfabetizada, CNCA).** *Planalto; DOU 03 Nov 2025.* [link](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15247.htm) [TC]
  - What:
    - Art. 5º I: the goal is literacy "ao final do segundo ano do ensino fundamental".
    - Art. 11 IV: the Union applies an "avaliação diagnóstica no início e no final do ciclo de alfabetização".
    - Art. 11 V: results are published, broken down by race and sex.
    - It does not mention dyslexia or learning disorders. The nearest provisions are individualised follow-up and learning recovery (art. 4º I) and inclusive special education as a funding criterion (art. 9º §1º III).
  - Backs: a policy hook for reading-fluency measures in grades 1–3. Note that its "avaliação diagnóstica" means *literacy-level* assessment, not clinical diagnosis. Do not borrow the word for the product.
  - Limits: Dyssolution is not part of CNCA's instruments; any integration is speculative.

- **Senado Federal / Câmara dos Deputados 2023–2026 — PL nº 2.338/2023 (AI framework bill), text sent to the Câmara.** *Câmara; inteiro teor received 17 Mar 2025.* [link](https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=2868197) [TC]
  - What:
    - Status: approved by the Senate in Dec 2024 and sent to the Câmara on 17 Mar 2025. The Câmara open-data API ([link](https://dadosabertos.camara.leg.br/api/v2/proposicoes/2487262)) shows "Aguardando Parecer" in the special committee, last step 13 Nov 2026. **Not law.**
    - Art. 14 II, high risk: systems used "como fator determinante na tomada de decisões de seleção de estudantes … ou para avaliações determinantes no progresso acadêmico ou monitoramento de estudantes". Gloss: high risk when the system is the determining factor in admitting students, or in assessments that determine academic progress or monitoring of students.
    - Art. 14 VIII, high risk: "aplicações na área da saúde para auxiliar diagnósticos e procedimentos médicos, quando houver risco relevante à integridade física e mental das pessoas". Gloss: health applications that assist diagnosis, when there is relevant risk to physical or mental integrity.
    - Art. 14 XI, high risk: biometric systems "para o reconhecimento de emoções".
    - Parágrafo único: not high risk when the system is "tecnologia intermediária que não influencie ou determine resultado ou decisão". Gloss: an intermediate technology that neither influences nor determines an outcome or decision.
  - Backs: not a diagnostic tool and no decisions. Measures that inform a teacher, without deciding placement or progression, sit closest to the exemption in the parágrafo único. No emotion inference.
  - Limits: the Câmara will rewrite it; the final wording and numbering will change.

## B2. Medical-device regulation (Brazil and comparators) and the EU AI Act

- **ANVISA 2022 — RDC nº 751, de 15 de setembro de 2022 (risk classification of medical devices), art. 2º and Annex I, Rule 11.** *ANVISA, DOU 21 Sep 2022; in force since 1 Mar 2023.* [link](https://cbr.org.br/wp-content/uploads/2024/02/RDC-ANVISA-de-2022-no-751_Classificacao-de-risco-regimes-de-notificacao-e-registro-os-requisitos-de-rotulagem-e-instrucoes-de-uso-de-dispositivos-medicos.pdf) [TC]
  - Art. 2º X: a medical device includes "software … destinado pelo fabricante a ser usado … para … diagnóstico, prevenção, monitoramento, tratamento (ou alívio) de uma doença" or "diagnóstico … de uma lesão ou deficiência". Gloss: software intended by the manufacturer for diagnosis, prevention or monitoring of a disease, or diagnosis of an injury or disability.
  - Art. 2º XXI: "finalidade pretendida": the use the device is intended for, "de acordo com a informação declarada pelo fabricante". Gloss: as declared by the manufacturer.
  - Art. 2º XLIII: SaMD runs "em uma plataforma computacional de propósito geral". Gloss: on a general-purpose platform.
  - Rule 11: "O software destinado a prestar informações utilizadas para a tomada de decisões com fins terapêuticos ou de diagnóstico é classificado na classe II", or class III or IV if the decisions could cause serious deterioration or death. Gloss: software that informs therapeutic or diagnostic decisions is class II at minimum. "Qualquer outro [SaMD] é classificado na classe I." Gloss: any other SaMD is class I.
  - Backs: not a diagnostic tool. Intended use, as stated in UI text, docs and the pitch, decides whether ANVISA applies. Any "rastreio / triagem / risco de dislexia" claim makes it a device.
  - Limits: the copy is a professional association's mirror of the ANVISA compiled text, because ANVISA's server returned 403. Whether "learning disorder" counts as "doença … deficiência" is for a regulatory lawyer.

- **ANVISA 2022 — RDC nº 657/2022 (SaMD) and the official Q&A "Perguntas & Respostas RDC nº 657" (01 Sep 2022).** *ANVISA, GGTPS/GQUIP.* [link](https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2022/software-como-dispositivo-medico-perguntas-e-respostas/perguntas-respostas-rdc-657-de-2022-v1-01-09-2022.pdf/@@download/file) [TC for the Q&A; R for the RDC itself]
  - What: RDC 657 governs SaMD regularisation; art. 1º §2º excludes, among others, wellness software and purely administrative software. From the Q&A:
    - Q37, an online self-test for hearing loss "a título de triagem" with no diagnosis or report: "se enquadra na classe de risco II … e deve ser regularizado … antes de ser disponibilizado ao público". Gloss: class II, must be regularised before release.
    - Q64: software "com indicação de uso para triagem, classificando risco do paciente … podem ser [SaMD], a depender do uso". Gloss: screening or risk-classifying software can be SaMD, depending on use.
    - Fitness-only exercise software "será considerado um software para bem-estar e não será considerado SaMD". Gloss: wellness software, not SaMD.
  - Backs: **the strongest Brazilian evidence for the "no screening, no risk" wording rule.** A consumer screening self-test with no diagnosis was still class II.
  - Limits: the Q&A predates RDC 751 and cites the old RDC 185/2001 rules. The RDC 657 text itself could not be opened (403 or Cloudflare). A revision of RDC 657 for AI-based SaMD is on ANVISA's agenda; its status is unverified.

- **IMDRF SaMD Working Group 2014 — N12 "Software as a Medical Device": possible framework for risk categorization and corresponding considerations (as summarised by FDA).** *FDA page "Global approach to SaMD".* [link](https://www.fda.gov/medical-devices/software-medical-device-samd/global-approach-software-medical-device) [R]
  - What: two axes, the state of the healthcare situation (critical, serious, non-serious) and the significance of the information (treat or diagnose, drive clinical management, inform clinical management), giving categories I–IV. For a non-serious condition: II for treat or diagnose, I for drive or inform.
  - Backs: even "inform" software is in scope as SaMD if it has a medical purpose. Staying out of SaMD altogether requires no medical intended use.
  - Limits: a harmonisation framework, not law; imdrf.org timed out, so I used FDA's summary.

- **FDA 2026 — General Wellness: Policy for Low Risk Devices (issued 6 Jan 2026, supersedes 27 Sep 2019).** *FDA guidance.* [link](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices) [TC]
  - What: wellness claims include "Claims to enhance learning capacity" and claims to improve "mental acuity, … concentration". Out of scope: "A claim that a computer game will diagnose or treat autism".
  - Backs: a US comparator for the rule: reading *practice and feedback* framing is allowed; disorder *detection* framing is not.
  - Limits: US, non-binding guidance; no Brazilian equivalent beyond RDC 657's wellness exclusion.

- **FDA 2026 — Clinical Decision Support Software (issued 29 Jan 2026, supersedes the 6 Jan 2026 version).** *FDA guidance.* [link](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software) [TC]
  - What: criterion 1 for non-device CDS is that it is "not intended to acquire, process, or analyze a medical image or a signal from an in vitro diagnostic device or a pattern or signal from a signal acquisition system". A "pattern" is "multiple, sequential, or repeated measurements of a signal". Software "that assess[es] or interpret[s] the clinical implications" of a signal fails criterion 1.
  - Backs: a webcam gaze stream used to infer a clinical condition would be device software in the US even with a clinician in the loop. This is another reason to keep outputs as reading measures, not clinical inferences.
  - Limits: US only.

- **FDA / EarliTec 2022 — 510(k) K213882, EarliPoint System (clearance letter 8 Jun 2022; 510(k) summary).** *FDA.* [link](https://www.accessdata.fda.gov/cdrh_docs/pdf21/K213882.pdf) [TC]
  - What: an eye-tracking aid "in the diagnosis and assessment of ASD patients ages 16 months through 30 months", for use "in specialized developmental disabilities centers". Class II, 21 CFR 882.1491. Pivotal study: 500 enrolled across 6 sites, 475 evaluable.
    - All evaluable: sensitivity 71.0% (157/221, 95% CI 64.6–76.9) and specificity 80.7% (205/254, 75.3–85.4).
    - Clinician-certain subgroup: 78.0% and 85.4%.
    - Uncertain-reference subgroup: 56.3% sensitivity and 68.1% specificity.
    - Repeatability: device-attributable variance 6.18%.
    - "There was evidence of EarliPoint device performance differences across subjects based on sex, race/ethnicity."
  - Backs: the bar for a cleared eye-tracking diagnostic is a clinic setting, a dedicated tracker, n≈475 and a prospective blinded multi-site design. A hackathon webcam tool cannot claim anything comparable. It also shows that subgroup gaps appear even in cleared devices.
  - Limits: autism, not dyslexia; toddlers; a research-grade tracker, not a webcam.

- **FDA / Cognoa 2021 — De Novo DEN200069, Cognoa ASD Diagnosis Aid (now Canvas Dx), decision summary.** *FDA.* [link](https://www.accessdata.fda.gov/cdrh_docs/reviews/DEN200069.pdf) [TC]
  - What: for ages 18–72 months, "not intended for use as a stand-alone diagnostic device". Inputs are a caregiver questionnaire, **home videos uploaded and reviewed by remote analysts**, and an HCP questionnaire, so there is no eye tracking. Of 425 subjects, 32% got a determinate result and "No Result" was 68%. On determinate results: PPV 80.77% (63/78), NPV 98.25% (56/57), sensitivity 98.44%, specificity 78.87%.
  - Backs: a precedent for abstaining with "no result" on low-quality data, and for reporting PPV and NPV. It is also the opposite of Dyssolution's privacy model, since its videos leave the home.
  - Limits: it is not an eye-tracking device; do not cite it as one.

- **European Parliament & Council 2024 — Regulation (EU) 2024/1689 (AI Act): art. 3(34), 3(39), art. 5(1)(f), Annex III points 1 and 3, recital 44, art. 113.** *EUR-Lex, OJ L 12.7.2024.* [link](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) [TC]
  - What:
    - Art. 5(1)(f) prohibits AI "to infer emotions of a natural person in the areas of workplace and education institutions, except … for medical or safety reasons". In force since 2 Feb 2025.
    - Art. 3(34): "biometric data" means data from processing of "physical, physiological or behavioural characteristics".
    - Annex III 3(b): high risk includes AI "to evaluate learning outcomes, including when those outcomes are used to steer the learning process". Annex III 3(c): "assessing the appropriate level of education".
    - Recital 44 cites the "limited reliability, the lack of specificity and the limited generalisability" of emotion inference.
  - Backs: no emotion, attention or "stress" inference from the face. If ever deployed in the EU in schools, measures that steer learning would make the tool high-risk under Annex III.
  - Limits: EU, not Brazil. Gaze-based reading measures are not emotion recognition, but any "engagement" or "anxiety" feature would be.

- **European Parliament & Council 2026 — Regulation (EU) 2026/1744 (Digital Omnibus on AI), of 8 July 2026.** *EUR-Lex, OJ 24.7.2026.* [link](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202601744) [R]
  - What: moves the start of high-risk obligations to **2 December 2027** for Annex III systems and 2 August 2028 for Annex I systems (originally 2 Aug 2026).
  - Backs: dates to quote correctly in the pitch.
  - Limits: I read the recital setting the dates, not the whole amending act.

## B3. Research ethics with children in Brazil

- **Conselho Nacional de Saúde 2012 — Resolução CNS nº 466/2012.** *BVS/MS.* [link](https://bvsms.saude.gov.br/bvs/saudelegis/cns/2013/res0466_12_12_2012.html) [TC]
  - What:
    - II.2, assent: "anuência do participante da pesquisa, criança, adolescente ou legalmente incapaz, livre de vícios". Gloss: the child's own agreement, free of coercion.
    - II.23: the TCLE is the consent document.
    - II.24: the Termo de Assentimento is "elaborado em linguagem acessível para os menores". Gloss: written in language minors can understand.
    - IV.5 c: the TCLE must be "aprovado pelo CEP … e pela CONEP, quando pertinente". Gloss: approved by the ethics committee, and by CONEP where relevant.
    - IV.6 a: research with children needs explicit justification.
  - Backs: no data collection from real children for training without CEP approval, a TCLE from a parent and a TALE from the child.
  - Limits: written for biomedical research; Res. 510/2016 may govern instead.

- **Conselho Nacional de Saúde 2016 — Resolução CNS nº 510/2016 (human and social sciences).** *BVS/MS.* [link](https://bvsms.saude.gov.br/bvs/saudelegis/cns/2016/res0510_07_04_2016.html) [TC]
  - What:
    - Art. 1: applies to "pesquisas em Ciências Humanas e Sociais"; p.u. V excludes research on aggregated databases "sem possibilidade de identificação individual".
    - Art. 2 I defines assent.
    - Art. 12: "Deverá haver justificativa da escolha de crianças, de adolescentes". Gloss: choosing children as participants must be justified. Art. 12 p.u.: "deverão ser obtidos o assentimento do participante". Gloss: the participant's assent must be obtained.
    - Art. 15: consent and assent may be recorded in other media, such as audio.
  - Backs: a possible lighter route if the study is framed as education research, but it still needs a CEP.
  - Limits: which resolution applies (466 or 510) is the CEP's decision.

- **Congresso Nacional 2024 — Lei nº 14.874, de 28 de maio de 2024 (research with human beings; Sistema Nacional de Ética em Pesquisa).** *Planalto.* [link](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/L14874.htm) [R]
  - What:
    - Art. 6º: "A pesquisa com seres humanos sujeitar-se-á a análise ética prévia". Gloss: prior ethical review.
    - Art. 2º II: assent of the child "sem prejuízo do necessário consentimento dos responsáveis legais". Gloss: without prejudice to the guardians' consent.
    - Art. 24 §1º: participants are informed "na medida de sua capacidade de compreensão". Gloss: to the extent they can understand.
    - Art. 63: applies "em todas as áreas do conhecimento, no que couber". Gloss: to all fields of knowledge, where applicable.
  - Backs: CEP review is now required by statute, not only by CNS resolution.
  - Limits: how it interacts with the CNS resolutions after its regulation is not settled; check with the CEP.

## C1. Validation methodology for small-sample ML on people

- **Saeb, Lonini, Jayaraman, Mohr & Kording 2017 — The need to approximate the use-case in clinical machine learning.** *GigaScience 6(5).* [link](https://doi.org/10.1093/gigascience/gix019) [R]
  - What: compared record-wise and subject-wise CV. "Record-wise CV often massively overestimates the prediction accuracy". In their systematic review, almost half the sensor and smartphone studies used it.
  - Backs: **split by person.** No reader's sessions, windows or texts may appear in both train and test.
  - Limits: wearables data, but the mechanism is the same: identity leaks through repeated measures, and Lohr & Komogortsev show gaze identifies people.

- **Varoquaux 2018 — Cross-validation failure: small sample sizes lead to large error bars.** *NeuroImage (2018).* [link](https://arxiv.org/abs/1706.07581) [R]
  - What: "sample sizes of many neuroimaging studies inherently lead to large error bars, eg ±10% for 100 samples. The standard error across folds strongly underestimates them."
  - Backs: bootstrap or binomial intervals over *people*, not the fold-to-fold standard deviation. With about 20–40 readers, expect intervals of roughly ±15–20 points; extrapolated, not stated in the paper.
  - Limits: neuroimaging setting.

- **Vabalas, Gowen, Poliakoff & Casson 2019 — Machine learning algorithm validation with a limited sample size.** *PLoS ONE 14(11): e0224365.* [link](https://doi.org/10.1371/journal.pone.0224365) [R]
  - What: in autism-classification studies (eye-tracking among them), smaller samples went with higher reported accuracy. "K-fold Cross-Validation (CV) produces strongly biased performance estimates with small sample sizes", and the bias was still evident at n=1000. "Nested CV and train/test split approaches produce robust and unbiased performance estimates". Feature selection on pooled data was the largest source of bias.
  - Backs: nested CV; all feature selection, scaling and threshold tuning inside the training fold.
  - Limits: simulations; the real-data review is autism, not dyslexia.

- **Cawley & Talbot 2010 — On over-fitting in model selection and subsequent selection bias in performance evaluation.** *JMLR 11: 2079–2107.* [link](https://www.jmlr.org/papers/v11/cawley10a.html) [R]
  - What: "the degradation in performance due to over-fitting the model selection criterion can be surprisingly large". "Some common performance evaluation practices are susceptible to a form of selection bias."
  - Backs: nested CV; report the outer-loop estimate only; do not try many models and report the best.
  - Limits: general ML; no human-subject specifics.

- **Ojala & Garriga 2010 — Permutation tests for studying classifier performance.** *JMLR 11: 1833–1863.* [link](https://www.jmlr.org/papers/v11/ojala10a.html) [R]
  - What: test 1 estimates the null "by permuting the labels in the data" (is there any class structure at all?). Test 2 permutes "the features within classes" (does the classifier use dependencies between features?).
  - Backs: **permutation test.** Permute labels *at the reader level* and rerun the whole subject-wise nested pipeline, then report the p-value next to accuracy.
  - Limits: a significant result means better than chance, not useful; always pair it with intervals.

- **Kapoor & Narayanan 2023 — Leakage and the reproducibility crisis in machine-learning-based science.** *Patterns (2023), 100804.* [link](https://doi.org/10.1016/j.patter.2023.100804) [R]
  - What: leakage was found in 17 fields and 294 papers. They give a taxonomy of eight leakage types and propose "model info sheets".
  - Backs: fill in a model info sheet (or the TRIPOD+AI checklist) before any accuracy claim.
  - Limits: not specific to gaze.

- **Collins et al. 2024 — TRIPOD+AI statement: updated guidance for reporting clinical prediction models that use regression or machine learning methods.** *BMJ 385: e078378.* [link](https://doi.org/10.1136/bmj-2023-078378) [TC]
  - What: a 27-item checklist that supersedes TRIPOD 2015. Item 23a: "Report model performance estimates with confidence intervals, including for any key subgroups (eg, sociodemographic)." Fairness is "embedded throughout the checklist".
  - Backs: bootstrap intervals; subgroup reporting; a written report template for the research pair.
  - Limits: written for clinical prediction models. Use it as a reporting discipline, not as a sign that the product is clinical.

- **Bossuyt et al. 2015 — STARD 2015: an updated list of essential items for reporting diagnostic accuracy studies.** *BMJ 351: h5527.* [link](https://doi.org/10.1136/bmj.h5527) [R]
  - What: 30 essential items for reporting diagnostic accuracy studies.
  - Backs: if the team ever compares measures with a reference assessment, report it STARD-style (flow diagram, reference standard, indeterminate results).
  - Limits: applies only to accuracy-against-reference studies, which the hackathon will not run.

- **Wolff et al. 2019 — PROBAST: a tool to assess the risk of bias and applicability of prediction model studies** (*Annals of Internal Medicine*, [link](https://doi.org/10.7326/M18-1376)) **and Moons et al. 2025 — PROBAST+AI** (*BMJ* 388: e082505). [link](https://doi.org/10.1136/bmj-2024-082505) [R]
  - What: PROBAST+AI has 16 development and 18 evaluation signalling questions across 4 domains: participants and data sources, predictors, outcome, analysis. It "may replace the original PROBAST".
  - Backs: a self-audit of the small-sample model before presenting it.
  - Limits: designed for systematic reviewers.

- **Riley et al. 2020 — Calculating the sample size required for developing a clinical prediction model.** *BMJ 368: m441.* [link](https://doi.org/10.1136/bmj.m441) [R]
  - What: many models are developed on datasets "too small for the total number of participants or outcome events", which "leads to inaccurate predictions". The paper gives a calculation method.
  - Backs: be explicit that the small-n model is exploratory; with a few readers, the honest output is intervals and a permutation p-value, not a deployable classifier.
  - Limits: I did not apply the formulas here.

- **Trevethan 2017 — Sensitivity, specificity, and predictive values: foundations, pliabilities, and pitfalls in research and practice.** *Frontiers in Public Health 5:307.* [link](https://doi.org/10.3389/fpubh.2017.00307) [R]
  - What: "predictive values are more appropriate and informative in actual screening contexts". Researchers "should provide information about all four metrics".
  - Backs: report PPV and NPV at a stated prevalence, never sensitivity alone.
  - **PPV arithmetic (computed here), at 7% prevalence:**

    | Sensitivity / specificity | PPV | NPV | Per 1,000 readers |
    |---|---|---|---|
    | 90% / 90% | 0.063 / (0.063 + 0.093) = **40.4%** | 0.837 / 0.844 = **99.2%** | 156 flagged: 63 true, 93 false; 7 missed |
    | 80.6% / 84.6% | **28.3%** | **98.3%** | |
    | 71% / 80.7% (EarliPoint-level) | **21.7%** | **97.4%** | |

  - Limits: the 7% prevalence is the team's assumption (from research/evidence.md), not verified here. PPV is very sensitive to prevalence: in a referred population it rises, in a general classroom it falls.

## C2. Fairness evaluation

- **Obermeyer, Powers, Vogeli & Mullainathan 2019 — Dissecting racial bias in an algorithm used to manage the health of populations.** *Science (2019), issue p. 447.* [link](https://doi.org/10.1126/science.aax2342) [R]
  - What: at the same risk score, Black patients were sicker. Fixing the bias would raise the share of Black patients receiving extra help "from 17.7 to 46.5%". The cause was using cost as a proxy label: "the choice of convenient, seemingly effective proxies for ground truth can be an important source of algorithmic bias".
  - Backs: be careful with the training label. A prior school or clinical diagnosis is a proxy shaped by access, so diagnosed children skew richer and more often male. Test calibration per subgroup.
  - Limits: US health insurance setting.

- **Baker & Hawn 2022 — Algorithmic bias in education.** *International Journal of Artificial Intelligence in Education (online 2021; 2022 issue).* [link](https://doi.org/10.1007/s40593-021-00285-9) [R]
  - What: reviews documented bias in educational algorithms by race and ethnicity, gender and nationality, plus less-studied groups (socioeconomic status, disability). It proposes moving "from unknown bias to known bias and from fairness to equity".
  - Backs: report results by sex, age band, school type (public or private) and, for the camera, glasses, lighting and skin tone. State which subgroups could not be tested.
  - Limits: mostly US data.

- **FDA / EarliTec 2022 — subgroup finding in K213882** (see B2). [link](https://www.accessdata.fda.gov/cdrh_docs/pdf21/K213882.pdf) [TC]
  - What: performance differences by sex and race/ethnicity appeared in both EarliPoint and Canvas Dx.
  - Backs: subgroup gaps are expected even in cleared devices, so a webcam tool must test for them before claiming anything.
  - Limits: the size of the differences is not given in the summary.

## Could not verify

- **Zwick 2012, "A review of ETS differential item functioning assessment procedures" (ETS RR-12-08, DOI 10.1002/j.2333-8504.2012.tb02290.x).** The ETS page failed to load and no abstract was available. DIF methods (Mantel-Haenszel) remain the standard way to check whether a *reading text* behaves differently across groups, but I have no opened source to cite.
- **RDC 657/2022, full original text.** ANVISA's compiled PDF returned 403 or a Cloudflare challenge, and in.gov.br timed out. Its content is known only through the official ANVISA Q&A.
- **IMDRF N12 PDF itself.** imdrf.org timed out; I used FDA's summary of the matrix.
- **Altman & Bland 1994, "Diagnostic tests 2: predictive values" (BMJ 309:102).** The PMC record opened, but the article is a scanned image. I replaced it with Trevethan 2017 and my own arithmetic.
- **GDPR art. 4(14) and recital 51 (biometric data definition).** EUR-Lex returned empty responses. Not cited.
- **The state bills the team lists (SC; SP PL 501/2024; MT PL 1249/2025) and the Netherlands PDDB 3.0 protocol.** Not checked in this pass; verify before citing.
- **Whether the ANPD Paraná order has been complied with or appealed.** No source found after 6 Aug 2026.
- **The DOU original of Enunciado CD/ANPD nº 1/2023.** I read the text as quoted in the ANPD's Nota Técnica 4/2026, not the DOU publication.

## Corrections to the team's existing notes

The notes are in `research/evidence.md`, lines 29, 39 and 64.

- **PL 2338/2023 "education + health = high risk":** too broad, and it is not law.
  - It remains a bill, "Aguardando Parecer" in the Câmara special committee as of 13 Nov 2026.
  - Art. 14 II covers AI used as a *determining factor* in student selection or in *determinant* assessments of academic progress or monitoring.
  - Art. 14 VIII covers health applications assisting diagnosis only "quando houver risco relevante à integridade física e mental".
  - The parágrafo único exempts intermediate technology that does not influence or determine a decision.
- **"ANVISA RDC 657/2022 + 751/2022 (SaMD class II if diagnostic)":** correct, with two clarifications.
  - The classification rule is RDC 751/2022 Annex I, **Rule 11**: class II, or III or IV if the decisions could cause serious deterioration or death.
  - ANVISA's Q&A treats even a consumer *screening* self-test without diagnosis as class II. So "triagem" or "rastreio" wording, not only "diagnóstico", triggers regulation.
- **"LGPD art. 14 (consent by a parent)":** art. 14 §1º requires parental consent for *crianças* only.
  - Adolescents are covered by the caput (best interest).
  - Enunciado CD/ANPD 1/2023 lets the controller use any art. 7º or 11 basis if the best interest prevails.
  - Because the data may be biometric or health data, **art. 11** (specific, highlighted consent, or another art. 11 basis) is the operative rule, alongside art. 14.
- **"ANPD Paraná decision (2026)":** confirmed. It is **Despacho Decisório nº 2/2026/SFI**, signed 4 Aug 2026 by the ANPD Superintendência de Fiscalização. It is a *preventive measure* (immediate suspension), not a final sanction or a Board decision, and it concerns facial recognition for school attendance. The ANPD is now styled "Agência Nacional de Proteção de Dados".
- **"Lei 15.211/2025 ECA Digital + Decreto 12.880/2026":** confirmed.
  - The law dates from 17 Sep 2025 and has been in force since **17 Mar 2026** (date set by Lei 15.352/2026).
  - The decree dates from 18 Mar 2026 and names the **ANPD** as regulator and enforcer.
  - The law is aimed mainly at platforms, but covers any product "de acesso provável" by children.
- **"Lei 15.247/2025 (CNCA)":** confirmed. It is the Compromisso Nacional Criança Alfabetizada, dated 31 Oct 2025.
  - It does not mention dyslexia.
  - Its "avaliação diagnóstica" means literacy-level assessment, so do not quote it as support for clinical identification.
- **"Lei 14.254/2021 (identificação precoce, art. 5º teachers)":** confirmed. Art. 5º is about *teacher training* to identify early signs.
  - Add art. 1º p.u. and art. 4º p.u.: the law routes *diagnosis* to health services. This supports the "not a diagnostic tool" position.
- **"EarliPoint sens 71% / spec 81%":** correct.
  - Exact figures: 71.0% (157/221) and 80.7% (205/254), n=475 evaluable, ages 16–30 months, specialised centres, dedicated eye tracker.
  - Add that performance fell to 56.3% and 68.1% when the reference diagnosis was uncertain, and that subgroup differences by sex and race/ethnicity were reported.
- **"Canvas Dx cleared with 68% indeterminate":** correct (68% "No Result", 290/425).
  - Canvas Dx is **not** an eye-tracking device: it uses questionnaires plus uploaded home videos reviewed remotely.
  - Do not group it with eye-tracking precedents.
- **"PPV at 7% prevalence: 90/90 → 40%; 80.6/84.6 → 28%; NPV ~98–99%":** arithmetic confirmed (40.4%, 28.3%; NPV 99.2%, 98.3%).
- **"Bozkir et al. 2023 survey":** now published in *Proceedings of the IEEE* (2026, DOI 10.1109/JPROC.2026.3653661). Cite the journal version.
- **EU AI Act dates, if used in the pitch:** emotion inference in education has been prohibited since 2 Feb 2025. Annex III high-risk obligations now start **2 Dec 2027**, not 2 Aug 2026 (Regulation (EU) 2026/1744).
