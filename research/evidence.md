# Evidence cheat sheet (pitch + Q&A)

Distilled from the research dossiers (27/11/2026), then checked line by line against the dossiers in `research/sources/` and corrected (28/11/2026). Tags: [TC] full text read, [R] abstract/official page, [S] secondary — confirm before citing. Each number's source, and what was corrected, is in `research/sources/` (start with its `README.md`). Literature only: none of this is a finding until it has a file in `research/findings/`.

## Problem size (Brazil)

- Prevalence: **7,10%** of primary-school children worldwide meet dyslexia criteria (Yang et al. 2022, *Brain Sci*, meta-analysis, 95% CI 6,27–7,97). Brazil: **7,5%** DSM-5 specific learning disorder with reading impairment, from one school achievement test, grades 2–6, medium-sized cities in 4 regions, n = 1.618 (Fortes et al. 2016, *Eur Child Adolesc Psychiatry*). Not "diagnosed dyslexia". Portugal 5,4% (Vale 2011, conservative criteria).
- Own estimate, from IBGE 2022 single-age counts (~2,74M per age) × 5,4–7,5%: **~150k–205k children per school year**, **1,3–1,9M aged 6–14**. Label it "own estimate".
- **Brazil does not count diagnosed dyslexia.** The Censo Escolar has no category for it, and SIA/SUS data cannot be broken down by ICD code. A "diagnosed vs expected" gap cannot be computed from official data; say that instead.
- Indicador Criança Alfabetizada (public schools, end of 2º ano): 56% (2023), 59,2% (2024), **66% (2025)**; Ceará 85,3% (2024), 84% (2025). → 34–44% not literate at end of 2º ano. Dyslexia could explain at most ~16–22% of them: **lack of instruction is the main confounder**.
- Instituto ABCD 2021 (convenience sample: 137 families, 22 adults, 145 professionals): mean age at diagnosis **8,6 anos** (the families' children); 89% paid privately; avg cost **R$ 1.000** (47% spent > R$ 2.000); 34,3% of families travelled. Do not quote the "31,8% of adults diagnosed after 30": it comes from ~7 people.
- Neuropsychological evaluation has no SIGTAP code: source is court technical opinions (NATJUS, e.g. TRF2 Parecer 0075/2025), not the ABCD report.
- **61.054 fonoaudiólogos** (CFFa, Aug 2026): Norte ~1 per 5.200 hab, Nordeste ~1 per 4.600, Sudeste ~1 per 2.800, Brazil ~1 per 3.300. Registrations, not SUS supply.
- SUS waits for **speech therapy in general** (not dyslexia or neuropsychology evaluations): Canoas mean 17,9 months (2018–2021), Campinas mean 20 months (one health centre, 48 people, 2018). Say "local studies found waits of about a year and a half for speech therapy in SUS".
- FMABC 2019–2024: 171 of 483 suspected cases (35%) confirmed, via local news of a press release. "Not confirmed" includes children told to return in 12 months, so it is not a false-suspicion rate.

## "Why early" lines

The causal evidence is about early **intervention**, not early diagnosis. Claim that noticing early gets a child to evidence-based help sooner.

- Juel 1988 (*J Educ Psychol*, n = 54, one school): **88%** of poor readers at end of 1º ano still poor in 4º.
- Ferrer 2015 (*J Pediatr*): the dyslexic/typical gap is present in 1º ano and persists through adolescence; Ferrer 2023 (*npj Sci Learn*): grade-1 reading predicts reading at age 42. Do not quote SD sizes for the gap.
- Wanzek & Vaughn 2007: larger effects when intervention began in K–1 (direction only; the effect-size ranges are unverified). Hall 2023 (*RRQ*, 53 studies): overall **g = 0,33**; K–2 g = 0,36 vs 3º–5º g = 0,16, but grade was not a significant moderator (p = .11) — say "evidence leans toward earlier". Scammacca 2015: grades 4–12, 0,21 on standardized tests.
- Earlier is not always better: Suggate 2010 found larger effects for older students; Wanzek 2016 no grade differences; May 2023: Reading Recovery's grade-1 gains turned negative by grades 3–4 without follow-up support. Early help must be sustained.
- Phonics is the intervention with evidence: g = 0,32 (Galuschka 2014). No age analysis there, so it does not back a timing claim.
- Life outcomes (association, not cause): poor readers report more anxiety (d = 0,41) and depression (d = 0,23) (Francis 2019, *Clin Psychol Rev*); reading disability at age 7 predicts lower education and income in midlife (McLaughlin 2014).

## Reference bars to beat / compare

- **ROAR-Word** (Stanford): 2–3 min browser lexical decision, r = 0,91 with WJ, AUC ~0,90 vs WJ <p25; spec 0,59–0,74 at sens 0,90. **ROAR-BR** adapted by UFMG + Stanford (2026): 60 words, 60 pseudowords, 140 sentences, content validity only, no AUC yet.
- **ROAR-PA**: touch-only phonological awareness, r = 0,80 with CTOPP-2.
- **ROAR-RAN**: wav2vec2 auto-scoring r > 0,95 with manual.
- **PARC / CAEd (SBIE 2024)**: wav2vec2 + text-restricted LM, **680.991** 2º-ano students on teacher phones, 97,07% agreement (97,94% with 9,03% of records filtered). Human scoring put **86,94% in "pré-leitor"** and only 3,51% "fluente". The claim that big disagreements were human errors rests on a manual check of 400 cases; the share was not seen.
- Oral reading speed, Brazil (Cogo-Moreira 2023, *CoDAS*, n = 147, São Paulo): rate separates **teacher-identified poor readers** with AUC **0,85–0,97** (3º 0,970, 4º 0,866, 5º 0,849). Not dyslexia. The 2º-ano cut-off is extrapolated, and the printed "specificity" values look like 1 − specificity: do not quote them.
- Brazilian oral reading rate by year (Alves 2021, *CoDAS*, n = 535, two Belo Horizonte schools with Ideb ≈ 7, likely optimistic): 2º 70,6, 3º 105,6, 4º 116,6, 5º 137,0, 6º 150,4, 7º 160,5, 8º 162,7, 9º 168,7 words/min. No Brazilian silent-reading norms for children. Adults (MECO Wave 2, Brazilian university students): silent **245 wpm**, first fixation 217 ms.
- Transparent-language digital screeners: sens ~90% / spec 60–76% (Lexiland, ROAR-Palabra).
- FDA precedent (autism, not dyslexia): EarliPoint eye-tracking cleared with **sens 71,0% / spec 80,7%** (n = 475, 16–30 months, specialised centres, dedicated tracker; fell to 56,3% / 68,1% when the reference diagnosis was uncertain) + repeatability study. Canvas Dx (questionnaires + home videos, **not eye tracking**) cleared with **68% "No Result"** (290/425).

## Eye-tracking reality check

- Lab studies 80–97%, almost all internal CV, small n, indirect labels. In a 2026 systematic review (Dutta, *Front Med*), **12 of 14 ML studies were tested only on their own data**; of the other two, one claimed external validation rated high risk, one is a cross-dataset test.
- ETDD70: the authors report "around 90%" for their best model. No source found for the "82,6% (80,6 / 84,6)" per-child figure: do not cite it. The authors ask to be contacted before research use of the data.
- Cross-dataset Serbian↔Swedish 82,9–85,6% (Vajs 2023, *IEEE Access*; numbers seen only as quoted elsewhere [S]). Russian lab study (Shalileh 2023, *PLoS One*, n = 307): gaze-only **AUC 0,758**, combined 0,983 → **0,786** on an independent test of only **16 children**; the combined model's top features were IQ, gender and age (likely confounders).
- **Time-only = 95,67%** vs full CNN 96,6% (Nerušil 2021, Benfatto cohort): a single in-sample reading-time threshold, labels are screening extremes, and gaze with timing removed scored 73,5%. But in Serbian data (Vajs 2023, *Brain Sci*, 30 children, leave-one-subject-out) reading time alone scored 73,8–79,6% vs gaze features 88,9%. So: always show reading time beside gaze; do not claim gaze is redundant everywhere.
- vs other clinic referrals (no typical controls): specificity ~33–36% (El Hmimdi & Kapoula 2025) — on saccade and vergence tasks to LED targets, **not reading**. ADHD-only looks typical in reading gaze, and total reading time behaves like the gaze measures (Caldani 2022, n = 96).
- Portuguese: one European Portuguese study (Pereira 2023, *JEMR*, 59 4º-ano children, Lisbon): fixation count on long, rare words predicted dyslexia but not ADHD-I. No eye-tracking study of Brazilian children with dyslexia.
- Not a vision problem: AAP, AAO, AAPOS & AACO joint statement (2009) and technical report (2011, *Pediatrics*). A 2026 meta-analysis (Martinez-Perez) finds small binocular/vergence differences as possible added effort, not a cause: say "not an eye defect", never "vision plays no role".
- Lexplore 2026 independent "validation": t-test, 29 kids, 16/48 beginners produced no gaze data.
- Akshar Mitra (2025): MediaPipe+Whisper, but 92% is on lab ETDD70 with per-record split (leak) — **don't cite as webcam evidence**.
- PPV at 7% prevalence: sens/spec 90/90 → **PPV 40,4%** (60% of positives false), NPV 99,2%; 80,6/84,6 → PPV 28,3%, NPV 98,3%.

## Webcam numbers

- WebGazer ~4° (Papoutsaki 2016: 4,17° from a 4-person lab check; ~175 px online, n = 76). Children (Kandel & Snedeker **2025**, *J Child Lang*): settled error ~38% of screen distance (adults ~30%), vertical worse than horizontal, ~10 Hz (derived from a 96 ms mean sample interval), looks above chance from 300 ms and settled by ~500 ms; 27–41% samples off-AOI. Online toddler exclusion 42% vs 10% lab.
- Labvanced 1,4° (vendor COI), Chiasm ~2,3° (505 people, preprint), best deep webcam models ~2,4° (Saxena 2024, an empirical study). MediaPipe's technical reports give no gaze accuracy. Effective rate typically 12–30 Hz (Prystauka 2024: 19,7 Hz mean, range 5,5–30,1, after excluding sessions < 5 Hz). Stock WebGazer slows over a session (intervals from 95 ms to ~1 s; Yang & Krajbich 2021).
- Sampling: fixation duration 177 → 175 ms from 1250 → 50 Hz (**Andersson, Nyström & Holmqvist 2010**). Gaze duration & total time survive 31,25 Hz; the frequency effect on first-fixation duration is already lost at 125 Hz and below (Angele 2025, simulated downsampling of an EyeLink — a best case). Vajs: 60 → 30 Hz cost ~1 pt (88,9% → 87,8%).
- Line assignment: CONF-LA 78,5% vs attach 67,4%, 68,8% in strict real time (Kaltenberger 2026, ETRA) — on **synthetic degradation of 1000 Hz lab data**, not webcam data. Children need about five lines per screen height for proximity mapping even on a 30 Hz IR tracker (Špakov 2019). Lab drift correction reaches ~92–97% on clean data (Carr 2022). Kids ~88% vs adults ~95% even in lab data.
- Return sweeps: about half of adults' and ~60–70% of children's return sweeps are followed by a corrective saccade (Parker et al. 2019 as cited by Parker & Slattery 2021: 51,5% / 62,4%); 4–10% of sweeps < 25 chars (undercount risk).
- Brazilian precedent (*einstein* 2025): webcam (GazeRecorder) in classroom, 22 kids 10–12 a, Vitória da Conquista, on **comic strips**, not lines of text. Webcam-vs-IR check on 3 adults only; ~45% of recordings lost.
- RealEye vendor data (Webcam v3, > 5.000 sessions): median error 5,3% → 9,1% of screen diagonal from lighter to darker **machine-classified apparent skin tone** (~70% worse). Glasses, older age, men and narrower eye openings also track worse. MediaPipe Face Mesh v2 model card: landmark error 2,49–2,90% IOD across skin tones (landmarks, not gaze). Brazil: 55,5% preto/pardo → stratify.
- No published webcam reading test-retest → measuring it is a contribution. Tablet SeeSo ICC 0,72–0,83 (Park 2024, 200 kids; retest interval not reported; the paper's "screening" framing must not be repeated).
- Reporting: accuracy and precision in degrees, effective rate and data loss, per **Dunn et al. 2024** (*BRM*). Holmqvist et al. 2023 was retracted.

## Strongest signals by modality

- Word-length effect slope (time per word vs letters): dominant in ETDD70; larger in European Portuguese dyslexic children even in lexical decision (Araújo et al. 2014, *Dyslexia*), though the group × frequency interaction disappeared once general slowness was controlled.
- Slow reading with many fixations, not errors or regressions, is the sign of dyslexia in transparent and intermediate orthographies (Wimmer 1993, Ziegler 2003; German dyslexic readers made few regressions, Hutzler & Wimmer 2004). Portuguese is **intermediate** (one of Seymour 2003's slow exceptions, with French and Danish), not transparent.
- RAN: r = 0,43 with reading (137 studies); separates persistent vs transient difficulty in PT.
- Phonemic awareness: d = −1,37 (Melby-Lervåg 2012).
- Eye-voice span ~2× smaller in dyslexics (De Luca 2013, 16+16); reliability 0,77 in kids (Bournemouth thesis).
- Pseudoword dictation best discriminator in 75 Brazilian kids (UNESP).
- Family history: 34–54% of children of dyslexic parents [S]; 5-item ARHQ explains 5–10% of child variance.
- Teacher + test combined beats either alone. School referral greatly exaggerates the boy–girl gap and misses girls: 13,6% boys vs 3,2% girls in 2º ano, 10,0% vs 4,2% in 3º (Shaywitz 1990), while true prevalence is only ~1,4–3× higher in boys (Rutter 2004, Yang 2022) → equity argument.
- Labels: teachers felt less able to help a child described as "dyslexic" than one with "reading difficulties" (Gibbs & Elliott 2015); labelled children, parents and teachers expected less (Knight 2021).

## Regulatory / legal

- **Lei 14.254/2021**: art. 5º is teacher training to identify early signs; art. 1º p.u. and 4º p.u. send diagnosis to health services (backs "not a diagnostic tool").
- **Lei 15.247/2025**: Compromisso Nacional Criança Alfabetizada. Does not mention dyslexia; its "avaliação diagnóstica" is literacy-level assessment.
- **Lei 15.211/2025 ECA Digital**, in force since 17/03/2026, applies to any product "de acesso provável" by children: privacy by default, impact report when data goes beyond what the service strictly needs. **Decreto 12.880/2026** names the ANPD as regulator and enforcer.
- **LGPD**: art. 5º II (biometric and health data are sensitive), **art. 11** is the operative rule for such data, art. 14 §1º parental consent for **crianças** (adolescents: best interest, caput); Enunciado CD/ANPD 1/2023 allows other art. 7º/11 bases if best interest prevails.
- **ANPD Despacho Decisório nº 2/2026/SFI** (04/08/2026): preventive suspension of facial recognition for school attendance in Paraná — no valid art. 11 basis, no necessity analysis, weak impact report, best interest unproven.
- **ANVISA RDC 751/2022, Annex I Rule 11**: software informing diagnostic decisions is class II or higher; RDC 657/2022 Q&A calls an online hearing self-test "a título de triagem" a class II SaMD. So "triagem"/"rastreio" wording alone, not only "diagnóstico", brings the app into scope.
- **PL 2338/2023** (AI bill) is still a bill, awaiting a committee report in the Câmara (13/11/2026). Art. 14 makes education AI high risk only as a determining factor in selection or progress decisions, health AI only with relevant risk to physical or mental integrity; intermediate technology that decides nothing is exempt.
- EU AI Act: emotion inference in education prohibited since 02/02/2025; Annex III high-risk obligations start 02/12/2027 (Regulation (EU) 2026/1744).
- Gaze identifies people: 5 s of reading eye movements gave 3,66% EER (Lohr & Komogortsev 2022, lab tracker); Decreto 10.046/2019 art. 2º II counts behavioural traits used for recognition as biometric attributes → store no raw samples.
- State bills: SC, SP PL 501/2024, MT PL 1249/2025 [unverified]. Model: Netherlands PDDB 3.0 (school documents intervention; 6,7% / 10% severity cutoffs) [unverified].
- US: 43 states have dyslexia screening laws. Hu, Sayeski & Morgan 2025 (*Ann Dyslexia*): after dyslexia laws, NAEP grade-4 reading among students with SLD improved in 4 of 47 states, fell in 20, unchanged in 23 (associational) → "passing a law is not enough without implementation". Children placed in intervention just below an RtI cut-off did worse in grade 1 (−0,17 SD; Balu 2015, IES) → cut-offs on noisy measures can harm.

## Competitors

Neuroverse (Ilhas Littera; 40 MA municipalities; no published validation), EduEdu (CoDAS: "sem validação científica apropriada"), ROAR-BR (UFMG/Stanford, no accuracy yet), PARC (fluency only), Lexplore/Optolexia (Tobii hardware), Dytective, Amira, Akshar Mitra. **Nobody has webcam + PT-BR + published per-child validation.**

## Do NOT cite

"15% dos brasileiros" (ABD, no source exists; the press quotes 15–17% "of the world" unsourced); ETDD70 82,6% (no source found); Instituto ABCD "31,8% of adults after 30" (~7 people); FMABC as a false-suspicion rate; Holmqvist et al. 2023 (retracted); Gomolka 2024 97,7% (R² 0,992, likely leakage); Akshar Mitra 92% as webcam; Cogan 88,58% (Provo has no dyslexia labels); Svaricek 86,11% cross-dataset [S: appears in Dutta 2026's table, primary not opened]; Pavlidis test (refuted 1983); BCG 800–2000% ROI (advocacy); KPMG/PBE return figures (grey literature, all rest on Reading Recovery); science-fair 90%; Wilmot 2023 as a meta-analysis (it is 17 interviews).

## Judges' rubric answers

1. Evidence: this literature + our own degradation experiment on open data (RastrOS and MECO Wave 2: Brazilian Portuguese, CC BY 4.0).
2. Who pays: secretarias de educação (CNCA, Lei 14.254), PSE channel.
3. Why better: multimodal, validatable, on-device, integrated with CNCA, honest numbers.
4. Risks & mitigations: false positives (3 levels, "apoio" framing, staged screening), LGPD/ECA Digital, CEP, ANVISA (educational positioning — "triagem" wording alone counts as class II), equity (DIF, skin tone, glasses, accent, sex).

## Open gaps = original contributions

Webcam dyslexia classifier with published accuracy; eye tracking of Brazilian children with dyslexia (none exists; no open dataset of Portuguese-speaking children); Brazilian silent-reading norms for children; gaze value beyond speed+RAN+phonology; webcam reading test-retest; webcam line-level measures validated against a lab tracker in Portuguese; return sweep & eye-voice span in dyslexic children; degradation-to-webcam AUC curve; LLM-generated PT children's texts.
