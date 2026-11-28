# Literature dossiers

Searched 28/11/2026. 279 cited sources in seven dossiers, about 110 read in full. Every source was opened before it was cited and is tagged [TC] (full text read), [R] (abstract or official page only), [G] (grey literature) or [N] (news). All 165 DOIs resolve, and each one matches the authors it is cited under (checked against Crossref and DataCite). Anything that could not be opened is listed in each dossier under "Could not verify".

This is literature only. None of it is a finding until a file in `research/findings/` says what it changes.

| Dossier | Questions | What it answers |
|---|---|---|
| [1. Eye movements in dyslexia](1-dyslexia-eye-movements.md) | A1, A4, G1 | What differs in dyslexic readers, why it is not an eye defect, how honest the ML accuracies are |
| [2. Webcam eye tracking for reading](2-webcam-eye-tracking.md) | A1, A2, B1, C1 | Accuracy, sample rate, which measures survive, line assignment, fairness, reliability |
| [3. Brazilian Portuguese reading and open data](3-portuguese-reading-and-data.md) | A1, E1 | Reading-rate norms by school year, PT dyslexia markers, open eye-tracking datasets, readability of generated texts |
| [4. Reading-screen layout and communicating results](4-layout-and-communication.md) | H3 | Font, size, spacing, overlays; labelling effects; wording results without harm |
| [5. Privacy, regulation and validation](5-privacy-regulation-validation.md) | H1, H2, G2 | What gaze reveals, LGPD, ECA Digital, ANPD, ANVISA, the AI bill; how to validate with few readers |
| [6. Undiagnosed dyslexia in Brazil](6-underdiagnosis-brazil.md) | pitch | Prevalence, the missing official count, path and cost to diagnosis, access, the literacy confounder |
| [7. What early identification and intervention change](7-early-identification-benefits.md) | pitch | Persistence without help, intervention effects, life outcomes, what a diagnosis does and does not change |

## The studies that matter most

| Study | What it shows | What it backs | Dossier |
|---|---|---|---|
| Rayner 2009, *QJEP* | Dyslexic readers fixate more and longer; beginners and anyone reading hard text do the same | Fixed text and layout; the pattern is not specific to dyslexia | 1 |
| Hutzler & Wimmer 2004, *Brain Lang* | German dyslexic children: slow, many fixations, few regressions | In transparent and intermediate orthographies, measure time and fixations, not regressions | 1 |
| AAP, AAO, AAPOS & AACO 2009, *Pediatrics* | Vision problems are not the cause of dyslexia; overlays and vision therapy are not endorsed | "Where reading slowed, not an eye defect" | 1, 4 |
| Nerušil et al. 2021, *Sci Rep* | Reading time alone 95.67% vs full CNN 96.6% on the Swedish data; gaze without timing 73.5% | Show total reading time beside every gaze measure | 1 |
| Vajs et al. 2023, *Brain Sci* | Serbian: gaze features 88.9% vs reading time 74–80%; 60→30 Hz cost about 1 point | Gaze can add something beyond time; 30 Hz is workable | 1 |
| Dutta et al. 2026, *Front Med* | 12 of 14 ML eye-tracking studies tested only on their own data | Do not cite lab accuracies as what a webcam product achieves | 1 |
| Pereira, Costa & Guerreiro 2023, *JEMR* | The only Portuguese dyslexia eye-tracking study (59 4th-graders, Lisbon): fixations on long rare words separated dyslexia from ADHD-I | Portuguese evidence exists but is thin; no Brazilian study | 1, 3 |
| Kandel & Snedeker 2025, *J Child Lang* | Children on WebGazer: error about 38% of screen, vertical worse than horizontal | Assign lines by return sweeps, not by height | 2 |
| Prystauka et al. 2024, *BRM* | Webcam in the browser: 19.7 Hz mean, range 5.5–30.1 | Plan for about 20 Hz and measure it per session | 2 |
| Angele et al. 2025, *BRM*; Andersson et al. 2010, *JEMR* | Gaze duration and total time survive 31–50 Hz; first-fixation duration does not | Line- and text-level measures only | 2 |
| Carr et al. 2022, *BRM*; Špakov et al. 2019, *BRM* | Drift-correction algorithms compared; children need about five lines per screen height for line mapping | Wide line gap as a measurement requirement; a post-hoc pass after each text | 2 |
| Dunn et al. 2024, *BRM* | Minimal reporting guideline for eye tracking (replaces the retracted Holmqvist 2023) | Report accuracy and precision in degrees, effective rate, data loss | 2 |
| Alves et al. 2021, *CoDAS* | Brazilian oral reading rate by year, 2º 70.6 to 9º 168.7 wpm (n = 535, two high-scoring schools) | A first reference band, labelled optimistic | 3 |
| Leal et al. 2022 (RastrOS); Siegelman et al. 2025 (MECO Wave 2) | Two open Brazilian Portuguese eye-tracking datasets, adults, 1000 Hz, CC BY 4.0 | Degrade to webcam quality and test the pipeline on Portuguese text | 3 |
| Fortes et al. 2016, *Eur Child Adolesc Psychiatry*; Yang et al. 2022, *Brain Sci* | 7.5% reading-type learning disorder in Brazil; 7.10% dyslexia worldwide | Problem size, with the definition stated | 6 |
| Azzarello et al. 2026, *Ann Dyslexia*; Griffiths et al. 2016, *OPO* | "Dyslexia fonts" g = −0.04 over 15 studies; overlays cannot be endorsed | Ordinary font, no overlays | 4 |
| Rello et al. 2013 and 2016 (W4A, CHI) | Readability levels off at 18 pt (24 px); line spacing does not help | Size the font in px; justify line gap by the webcam | 4 |
| Gibbs & Elliott 2015, *EJSNE* | Teachers feel less able to help a child labelled "dyslexic" than one with "reading difficulties" | Describe the reading, do not label the reader | 4 |
| Balu et al. 2015, IES | Children just below an RtI cut-off did worse in grade 1 (−0.17 SD) | Cut-offs on noisy measures can harm | 4 |
| Juel 1988; Ferrer et al. 2015 and 2023 | 88% of poor first-grade readers still poor in 4th; the dyslexic gap is there in grade 1 and persists to age 42 | Why noticing early matters | 7 |
| Hall et al. 2023, *RRQ* | Reading intervention g = 0.33 over 40 years; K–2 0.36 vs 3–5 0.16, not significant | "Help works, and the evidence leans toward earlier" | 7 |
| Francis et al. 2019, *Clin Psychol Rev* | Poor readers: anxiety d = 0.41, depression d = 0.23 (association) | Life impact, stated as association | 7 |
| Lohr & Komogortsev 2022 | 5 s of reading eye movements identify a person (EER 3.66%, lab tracker) | Do not store raw gaze samples | 5 |
| ANPD Despacho Decisório 2/2026/SFI | Facial recognition for school attendance in Paraná suspended | Keep video in the browser; write the necessity case down | 5 |
| ANVISA RDC 751/2022 Rule 11 + RDC 657 Q&A | Software that informs diagnosis is class II; a screening self-test was ruled class II | The `docs/claims.md` wording keeps the app out of SaMD | 5 |
| Saeb et al. 2017, *GigaScience*; Varoquaux 2018, *NeuroImage* | Record-wise splits inflate accuracy; at n = 100 error bars are about ±10% | Split by person, permutation test, intervals | 5 |

## What the evidence changes in the repository

Applied on 28/11/2026 to `CLAUDE.md`, `docs/ux-brief.md` and `research/evidence.md`. The validation and fairness items are GitHub issues. `docs/claims.md` is unchanged: it needs a reviewer from each pair.

- **`CLAUDE.md` and `docs/ux-brief.md`, layout rules.**
  - "24pt" is ambiguous: the evidence plateaus at 18 pt = 24 px, and CSS `24pt` is 32 px.
  - "Wide line gap" has no readability benefit. Keep it, but as a webcam requirement.
  - Add "default letter spacing for the font": extra letter spacing alone slowed reading.
- **`CLAUDE.md`, "time alone nearly matched the full gaze model".** This is true for the Swedish data. In the Serbian data, gaze beat time. Keep the rule (show time beside gaze); soften the reason.
- **`docs/ux-brief.md` §2 and §6.** "Triagem", "triagem" levels and "elevado" results would make the app a class II SaMD under ANVISA's own Q&A. That is one more reason to settle the claims conflict before anything is shown.
- **Validation plan.** Use RastrOS and MECO Wave 2 to degrade lab data to webcam quality on Portuguese text. Contact the ETDD70 authors before publishing anything built on their data.
- **Fairness.** Record glasses and calibration error per session. Vendor data show worse error for darker skin, and MediaPipe's model card shows a small landmark gap.

## Corrections to `research/evidence.md`

All applied to `evidence.md` on 28/11/2026. Each dossier ends with a "Corrections" section with the detail. The ones that would have embarrassed a pitch:

| Note | Problem |
|---|---|
| ETDD70 82.6% (80.6 / 84.6) | No source found; the paper says "around 90%" |
| Sampling-rate numbers | Fixation duration 177 → 175 ms is Andersson 2010, not Angele 2025. Holmqvist 2023 is retracted; cite Dunn 2024 |
| Kandel & Snedeker "~10 Hz, 300–600 ms" | 10 Hz is derived; lag is above chance from 300 ms, settled at about 500 ms; year 2025 |
| Return sweeps 52% / 68% | The same lab cites 51.5% / 62.4% |
| CONF-LA 78.5% vs attach 67.4% | Synthetic degradation of lab data, not webcam; strict real time 68.8% |
| Cogo-Moreira AUC 0.849–0.970 | Predicts a teacher's good/poor-reader judgement, not dyslexia |
| Fortes 7.5% | DSM-5 learning disorder with reading impairment on one school test, not diagnosed dyslexia |
| Seymour: Portuguese "transparent" | Portuguese was one of the slow exceptions; say "intermediate" |
| MECO | Brazilian Portuguese is in Wave 2 |
| "Dutta 2026: 2/14 externally validated" | The review says 12/14 tested only on own data |
| El Hmimdi & Kapoula specificity 33–36% | Saccade and vergence tasks to LEDs, not reading |
| Hu, Sayeski & Morgan 4/47 | Studies dyslexia laws, not screening; 20 states declined; associational |
| Wanzek & Vaughn 0.31–0.84 vs 0.23–0.27 | Numbers unverified; keep the direction only |
| Ferrer 2015 "1.5 SD / 1 SD" | Not in the paper's abstract; probably the cohort's definition threshold |
| Instituto ABCD "31.8% diagnosed after 30" | Based on about 7 people |
| "No SIGTAP code" | From court technical opinions (NATJUS), not the ABCD report |
| SUS waits 18–20 months | General speech-therapy queues, 2018–2021, one centre of 48 people in Campinas |
| FMABC 35% confirmed | "Not confirmed" includes children told to come back later |
| Shaywitz "~4×, similar prevalence" | 4× in 2nd grade only; true prevalence is higher in boys; say schools exaggerate the gap |
| Ceará 85.3% | 2024 figure; 2025 is 84% |
| PL 2338/2023 "education + health = high risk" | Still a bill; high risk only for determining decisions |
| LGPD art. 14 parental consent | Required for children, not adolescents; art. 11 is the operative rule |
| Canvas Dx | Not an eye-tracking device |
| EU AI Act high-risk date | Moved to 2 Dec 2027 |
| "15% dos brasileiros" | Already on the do-not-cite list; confirmed there is no source |

## Gaps nobody has filled

- No eye-tracking study of Brazilian children with dyslexia, and no open dataset of Portuguese-speaking children.
- No Brazilian silent-reading norms for children.
- No published webcam reading test-retest.
- No validation of webcam line-level measures against a lab tracker in Portuguese.
- No study of LLM-generated reading passages for Brazilian children.
- No national count of diagnosed dyslexia in Brazil.
