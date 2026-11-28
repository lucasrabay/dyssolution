# Evidence cheat sheet (pitch + Q&A)

Distilled from the research dossiers (27/11/2026). Tags: [TC] full text read, [R] abstract/official page, [S] secondary — confirm before citing. Source dossiers live in `research/sources/`. Literature only: none of this is a finding until it has a file in `research/findings/`.

> **Checked 28/11/2026:** 25 of the numbers below are wrong, overstated or unsourced. Before quoting any of them, see the corrections table in [`sources/README.md`](sources/README.md#corrections-to-researchevidencemd).

## Problem size (Brazil)

- Prevalence: **7,5%** reading impairment (Fortes et al. 2016, 1.618 students, 4 regions) and **7,10%** world meta-analysis (Yang et al. 2022, *Brain Sci*). Portugal 5,4% (Vale 2011).
- ~14,5M students in anos iniciais → **~2,9M per grade/year → ~210k with dyslexia per cohort** (own estimate).
- Indicador Criança Alfabetizada: 56% (2023), 59,2% (2024), **66% (2025)**; Ceará 85,3%. → 34–44% not literate at end of 2º ano: **lack of instruction is the main confounder**.
- Mean age at diagnosis **8,6 anos**; 31,8% of adults diagnosed after 30; avg cost **R$ 1.000**, 34,3% of families travel; neuropsych eval has no SIGTAP code (Instituto ABCD 2021, convenience sample n=304).
- **61.054 fonoaudiólogos**; Norte/Nordeste ~1 per 5.000 hab; SUS waits **18–20 months** (Canoas, Campinas).
- Only **35%** of 483 dyslexia suspects confirmed (FMABC 2019–2024) → "1 em cada ~3 crianças com esse perfil recebe diagnóstico".

## "Why early" lines

- Juel 1988: **88%** of poor readers at end of 1º ano still poor in 4º.
- Ferrer 2015 (*J Pediatr*): gap already **1,5 DP no 1º ano**, 1 DP at 12º ano, persists into adulthood.
- Interventions K–1: 0,31–0,84 vs 2º–3º: 0,23–0,27 (Wanzek & Vaughn 2007); grades 4–12: 0,21 on standardized tests (Scammacca 2015). Hall 2023 found grade not a significant moderator — say "evidence leans toward earlier".
- Phonics is the intervention with evidence: g = 0,32 (Galuschka 2014).

## Reference bars to beat / compare

- **ROAR-Word** (Stanford): 2–3 min browser lexical decision, r = 0,91 with WJ, AUC ~0,90 vs WJ <p25; spec 0,59–0,74 at sens 0,90. **ROAR-BR** adapted by UFMG + Stanford (2026): 60 words, 60 pseudowords, 140 sentences, content validity only, no AUC yet.
- **ROAR-PA**: touch-only phonological awareness, r = 0,80 with CTOPP-2.
- **ROAR-RAN**: wav2vec2 auto-scoring r > 0,95 with manual.
- **PARC / CAEd (SBIE 2024)**: wav2vec2 + text-restricted LM, **680.991** 2º-ano students on teacher phones, 97% agreement (97,94% with ~9% gray zone); most big disagreements were human-grader errors.
- Oral reading speed alone, Brazil: AUC **0,849–0,970** (Cogo-Moreira 2023, *CoDAS*).
- Transparent-language digital screeners: sens ~90% / spec 60–76% (Lexiland, ROAR-Palabra).
- FDA precedent (autism, not dyslexia): EarliPoint eye-tracking cleared with **sens 71% / spec 81%** + repeatability study; Canvas Dx cleared with **68% indeterminate**.

## Eye-tracking reality check

- Lab studies 80–97%, almost all internal CV, small n, indirect labels; only 2/14 ML studies externally validated (Dutta 2026 review).
- Per-child honest numbers: ETDD70 **82,6%** (sens 80,6 / spec 84,6); cross-dataset Serbian↔Swedish 82,9–85,6% (Vajs 2023); n=307 Russian lab study: gaze-only **AUC 0,758**, combined 0,983 → **0,786** on independent test.
- **Time-only = 95,67%** vs full CNN 96,6% (Nerušil 2021, Benfatto cohort). Gaze is largely redundant with reading time.
- vs other complaints (no typical controls): specificity ~33–36% (El Hmimdi & Kapoula 2025). TDAH-only looks typical in reading gaze (Caldani 2022).
- Lexplore 2026 independent "validation": t-test, 29 kids, 16/48 beginners produced no gaze data.
- Akshar Mitra (2025): MediaPipe+Whisper, but 92% is on lab ETDD70 with per-record split (leak) — **don't cite as webcam evidence**.
- PPV at 7% prevalence: sens/spec 90/90 → **PPV 40%** (60% of positives false); 80,6/84,6 → 28%. NPV ~98–99%.

## Webcam numbers

- WebGazer ~4°; kids: error ~38% of screen, ~10 Hz, 300–600 ms lag, 27–41% samples off-AOI (Kandel & Snedeker 2024). Online toddler exclusion 42% vs 10% lab.
- Labvanced 1,4° (vendor COI), Chiasm ~2,3° (505 people), MediaPipe pipelines ~2°. Effective rate typically 12–30 Hz (Prystauka: 19,7 Hz mean).
- Sampling: fixation duration 177 → 175 ms from 1250 → 50 Hz; gaze duration & total time survive 31,25 Hz, first fixation doesn't (Angele 2025). Vajs: 60→30 Hz cost ~1 pt.
- Line assignment at 30 Hz + noise: attach 67,4%, CONF-LA 78,5% (68,8% real-time); kids ~88% vs adults ~95% even in lab data.
- Return sweeps: corrective saccade 52% adults / 68% kids; 4–10% of sweeps <25 chars (undercount risk).
- Brazilian precedent: webcam in classroom, 22 kids 10–12 a, Vitória da Conquista (*einstein* 2025) — feasible, notable data loss.
- RealEye vendor data: error 5,3% (white) → 9,1% (Black) of screen diagonal (~70% worse); glasses worsen accuracy. Brazil: 55,5% preto/pardo → stratify.
- No published webcam reading test-retest → measuring it is a contribution. Tablet SeeSo ICC 0,72–0,83 (Park 2024, 200 kids).

## Strongest signals by modality

- Word-length effect slope (time per word vs letters): dominant in ETDD70, larger in PT-speaking dyslexics even in lexical decision (*Dyslexia* 2014).
- RAN: r = 0,43 with reading (137 studies); separates persistent vs transient difficulty in PT.
- Phonemic awareness: d = −1,37 (Melby-Lervåg 2012).
- Eye-voice span ~2× smaller in dyslexics (De Luca 2013, 16+16); reliability 0,77 in kids (Bournemouth thesis).
- Pseudoword dictation best discriminator in 75 Brazilian kids (UNESP).
- Family history: 34–54% of children of dyslexic parents [S]; 5-item ARHQ explains 5–10% of child variance.
- Teacher + test combined beats either alone; school identified 13,6% boys vs 3,2% girls despite similar true prevalence (Shaywitz 1990) → equity argument.

## Regulatory / legal

- Lei 14.254/2021 (identificação precoce, art. 5º teachers), Lei 15.247/2025 (CNCA), Lei 15.211/2025 ECA Digital + Decreto 12.880/2026, LGPD arts. 5º II & 14, ANVISA RDC 657/2022 + 751/2022 (SaMD class II if diagnostic), PL 2338/2023 (education+health = high risk), ANPD Paraná decision (2026). State bills: SC, SP PL 501/2024, MT PL 1249/2025. Model: Netherlands PDDB 3.0 (school documents intervention; 6,7% / 10% severity cutoffs).
- US: 43 states mandate screening; Hu, Sayeski & Morgan: reading improved in only 4/47 states → "screening without intervention doesn't work".

## Competitors

Neuroverse (Ilhas Littera; 40 MA municipalities; no published validation), EduEdu (CoDAS: "sem validação científica apropriada"), ROAR-BR (UFMG/Stanford, no accuracy yet), PARC (fluency only), Lexplore/Optolexia (Tobii hardware), Dytective, Amira, Akshar Mitra. **Nobody has webcam + PT-BR + published per-child validation.**

## Do NOT cite

"15% dos brasileiros" (ABD, no method); Gomolka 2024 97,7% (R² 0,992, likely leakage); Akshar Mitra 92% as webcam; Cogan 88,58% (Provo has no dyslexia labels); Svaricek 86,11% cross-dataset [S, unverified]; Pavlidis test (refuted 1983); BCG 800–2000% ROI (advocacy); science-fair 90%.

## Judges' rubric answers

1. Evidence: this literature + our own degradation experiment on open data.
2. Who pays: secretarias de educação (CNCA, Lei 14.254), PSE channel.
3. Why better: multimodal, validatable, on-device, integrated with CNCA, honest numbers.
4. Risks & mitigations: false positives (3 levels, "apoio" framing, staged screening), LGPD/ECA Digital, CEP, ANVISA (educational positioning), equity (DIF, skin tone, accent, sex).

## Open gaps = original contributions

Webcam dyslexia classifier with published accuracy; PT eye-tracking in dyslexia; gaze value beyond speed+RAN+phonology; webcam reading test-retest; return sweep & eye-voice span in dyslexic children; degradation-to-webcam AUC curve; LLM-generated PT children's texts.
