# H3. How should a screening result be communicated to parents and teachers, and what harm do false positives and false negatives cause, such as labelling or missed support?

Answered by: Claude Code research session (for Lucas Rabay) · Date: 2026-11-28 · Confidence: medium. The guidance is consistent on two points: a screen is not a diagnosis, and support should not wait for a label. The evidence on exact wording is weak and indirect, because most of it comes from newborn and medical screening. Nothing was found for Brazilian families, for adults, or for webcam reading measures.

> **Wording:** decision 0007 (`docs/decisions/0007-dyslexia-screening-prototype.md`, proposed) takes a different position from this finding on "triagem", on naming dyslexia and on referring by result. If it is approved, the wording tables here are superseded on those points; the evidence is not.

## Answer

The evidence does not support handing a parent, teacher or adult reader a category such as "baixo risco / elevado / inconclusivo" from one unvalidated session. The evidence on the dyslexia label is split. It can open the door to support, and it can replace "lazy" with an explanation. In matched UK cohort data, though, it goes with lower expectations from the child, the parents and the teachers. The guidance agrees on what to do instead: describe what was observed in plain words, never present a screen as a diagnosis, and make every concern lead straight to support and monitoring rather than to a wait for a label. In school reading screening, a false positive mostly costs intervention time. In newborn screening, false positives cause parental distress, worst while families wait for confirmation, and in Brazil each one also takes a place in a long, costly diagnostic queue. A false negative costs missed support. Evidence for "false reassurance" as a separate harm is weak.

## What it changes in the product

### Replace the three outputs with a description of the reading

The results page shows **the measures themselves, in plain Portuguese, with what each one means and how good the session's data were**. It shows no category, level, score, percentile, colour scale or gauge. Four reasons:

1. **There is no cut-point to put a category on.** The Delphi consensus (Carroll et al. 2025; Holden et al. 2025) treats dyslexic difficulties as a continuum with no clear cut-off. Near any cut-point, measurement error moves people from one side to the other on retest (Wagner et al. 2023). Published school screeners rarely reach sensitivity above .90 with specificity above .80 (Edwards et al. 2022), and the product's own accuracy is unknown (`answers-2026-11-28` A4, G1).
2. **"Elevado" would usually be wrong, and the word makes it sound more certain than it is.** At the teammate's "plausible target" of 90% sensitivity and 90% specificity, about 6 in 10 "elevado" results would be false (`answers-2026-11-28` G4). In a meta-analysis of randomised trials, verbal labels led readers to overestimate probability far more than numbers did (Büchter et al. 2014).
3. **A middle "inconclusivo" category causes harm of its own.** Parents given an uncertain designation after newborn screening report lasting uncertainty, often treat the designation as a diagnosis, and in several studies see the child as more vulnerable (Loukou et al. 2024). "Inconclusivo" also mixes two different things: a session the app failed to measure, and a reading in a grey zone. The first is handled below. The second should not exist as a category.
4. **The label itself is contested (see Disagreements).** A result that sounds like the first step toward "dyslexia" brings that label's downsides without its benefits, because no assessment or support comes with it.

The evidence supports a "flag" only inside a system that acts on it: universal screening, then support, then progress monitoring, then assessment if progress stalls (Carroll et al. 2025; IES 2009). The product is not that system. The proposal section below describes what a flag would need if the team ever wants one.

### What the results page shows

- **The measures per text**, each with a one-line explanation: total reading time, time per line, how often the eyes went back within a line (only once that count passes the check F4 asks for; until then it is computed and not shown), and, once the voice task exists, words per minute read aloud and words read differently from the text.
- **Lines the app could not follow** are shown as not measured, not as "skipped" or "re-read": F3 found no method that tells those apart reliably at webcam quality.
- **Session quality**: whether the dot check passed, samples per second, and how much of the reading had usable data.
- **Comparison only with the same reader's own earlier sessions** on the same texts. Comparison with "typical readers" waits until per-age norms exist (`answers-2026-11-28` B2) and a decision record approves it.
- **What the session cannot tell**: a single session varies with tiredness, light, posture and familiarity with the text. Repeatability by webcam is unmeasured (`answers-2026-11-28` P5).
- **"Esta ferramenta não faz diagnóstico"** on every results page, as `docs/claims.md` already requires.
- **The same "if reading worries you" section on every page** (next subsection).
- **Plain language and facts about what went well**, for example "leu os três textos até o fim". Parents understand reports with less jargon better (Weddig 1984, cited by Mastoras et al. 2011), and state guidance recommends strength-based wording (Oregon 2018). No controlled study of strength-based versus deficit-based framing was found, so keep this factual, not encouraging.

### What the results page does not show

- No category ("baixo risco", "elevado", "inconclusivo", "atenção", "normal"), no traffic-light colours, no total score, no percentile, no probability.
- No "típico / atípico / abaixo do esperado para a idade": there are no norms.
- The word "dislexia" nowhere in the result, and no "sinais", "indícios" or "perfil" of anything.
- **No combination of the family-history answers with the measures.** Family history is one of the strongest single inputs to a dyslexia probability (Wagner et al. 2023). Putting the two side by side would turn a description into a risk estimate. Family-history answers stay out of the results page and are not combined with the measures anywhere.
- No percentages without a stated denominator.

### After a session whose measures are far from typical

Under the current rule the product cannot know that a session is "far from typical", because it has no norms. **Nothing on the page may change because of the values of the measures.** A message, colour or referral that appears only when the measures are extreme is a screening result in all but name. So every results page carries the same next-steps section, driven by the adult's own concern rather than by the numbers:

- Talk to the teacher or the school coordinator about reading support. Lei 14.254/2021, art. 3, gives a pupil's educators the job of following up reading and writing difficulties "da forma mais precoce possível". The Delphi panel agreed that diagnostic assessment should not be a precondition for support (Holden et al. 2025, S23).
- If difficulty continues despite targeted help, look for a specialist assessment (Holden et al. 2025, S24). In Brazil that means a fonoaudiólogo, a psicólogo, or ideally a multidisciplinary team (see the Brazil section of the Evidence).
- For an adult who has had difficulty since school: the same professionals can assess. No evidence was found on the right pathway for adults.
- The app does not send families straight to a diagnostic queue. Distress after a false positive is worst during the wait for confirmation (Chudleigh & Holder 2024). In Brazil that wait can be 18 to 20 months and cost about R$ 1,000 (`answers-2026-11-28` C4). A next step that is available now (the school, this week) is better than a distant appointment. This is an inference from those two sources, not a tested finding.
- Anyone can repeat the session on another day. Offer this to everyone, not only after unusual measures.

For a teacher, the export describes what was observed ("como [nome] leu três textos curtos em casa no dia 28/11"), says it is not an assessment, and asks that it be read alongside what the teacher sees in class. No label goes on the teacher's sheet. Teacher beliefs shift with category labels (Gibbs & Elliott 2015; Gibbs et al. 2020), and labelled children's teachers held lower expectations in matched cohort data (Knight 2021).

### When the session could not be measured

This is not a result and not a category. The page shows no measures and says, in practical terms, what probably went wrong: little light on the face, head movement, or a slow laptop. It says plainly that the session tells nothing about how the person reads, and it offers a new attempt. This follows the existing rule in `docs/claims.md`.

### Wording, in Brazilian Portuguese

| Podemos usar | Não podemos usar |
|---|---|
| "Resumo desta leitura" | "Resultado do teste", "Resultado da triagem", "Laudo" |
| "Esta ferramenta descreve como a leitura aconteceu nesta sessão. Ela não faz diagnóstico e não diz se a pessoa tem dislexia ou qualquer outra condição." | "Baixo risco de dislexia", "Risco elevado", "Resultado inconclusivo" |
| "A leitura dos 3 textos levou 6 minutos e 10 segundos." | "Leitura abaixo do esperado para a idade", "Leitura atípica", "Fora do padrão" |
| "Em média, cada linha levou 18 segundos." | "Pontuação de leitura: 62/100", "Percentil 15" |
| "Os olhos voltaram para trás na linha 4 vezes no texto 2." | "Foram encontrados sinais de dislexia", "Perfil compatível com dislexia", "Indícios de dificuldade" |
| "Comparado com a sessão de 12/11, o texto 1 foi lido 25 segundos mais rápido." | "Seu filho melhorou e já não está em risco" |
| "Uma única sessão pode variar com cansaço, luz, postura e com o quanto o texto é conhecido." | "Fique tranquilo: não há sinais de dificuldade de leitura." |
| "Se a leitura preocupa você ou a escola, converse com o professor ou a coordenação sobre apoio à leitura. O apoio na escola pode começar sem um diagnóstico." | "Os resultados indicam que você deve procurar um especialista." |
| "Se a dificuldade continuar mesmo com apoio, fonoaudiólogos e psicólogos podem fazer uma avaliação." | "Encaminhe para avaliação de dislexia." |
| "Não foi possível medir esta sessão com segurança. Isso não diz nada sobre a leitura de [nome]. Motivo provável: pouca luz no rosto. Quer tentar de novo?" | "Sessão inconclusiva", "Resultado indeterminado" |
| "Para o professor: este resumo mostra como [nome] leu três textos curtos em casa, no dia 28/11. Não é uma avaliação; leia junto com o que você observa em sala." | "Aluno com suspeita de dislexia", "Aluno de risco" |
| "As respostas sobre a família não entram neste resumo." | "Por causa do histórico familiar, a chance de dislexia é maior." |

The words "teste", "exame", "triagem", "rastreamento", "avaliação" (for what the app does), "risco", "sinais", "suspeita", "diagnóstico" (except to say the app does not make one) and "dislexia" (except in the disclaimer) stay off the results page.

### Who may communicate a diagnosis in Brazil

Diagnosis belongs to licensed professionals:

- Lei 4.119/1962, art. 13 §1º, reserves to psychologists the use of psychological methods and techniques for "diagnóstico psicológico".
- Lei 6.965/1981, art. 4, gives fonoaudiólogos participation in diagnostic teams and the "parecer fonoaudiológico" on oral and written communication.
- In the Ato Médico (Lei 12.842/2013), art. 4 I, which would have reserved "diagnóstico nosológico" to physicians, was vetoed.
- Lei 14.254/2021, art. 4, sole paragraph, places diagnostic assessment in a health service with a multidisciplinary team.
- CFP Resolution 06/2019, art. 18, requires a psychologist to deliver a report or laudo in at least one feedback interview (entrevista devolutiva).
- In 2025 the psychology and speech-therapy councils restricted even a screening test for "sinais de dislexia" (the TISD) to their two professions.

Read together, these show the professions treat finding "signs of dyslexia" as professional work: it is done with restricted instruments and the conclusion is delivered in person. An app that gave out a dyslexia risk level would sit uneasily beside that, whatever the formal legal position. This is a careful reading of these sources, not legal advice. H2 covers the medical-device question.

### Proposal, not for use now: what a flag would need

The evidence would allow the product to go further only if the team wants a conditional output and A1, A4, G1, B2 and H2 are answered with a validation study. These are conditions for a future decision record, not wording to use:

- **Two states, not three**: "seguir acompanhando com apoio" versus no message. "Could not be measured" stays separate and is never a result. The Delphi's "risk/no risk within a multi-tiered system of support" (Carroll et al. 2025) is the model, and it assumes the support exists.
- **The flag names a support that is available now.** Screening criteria since Wilson and Jungner require that facilities for diagnosis and treatment exist (Andermann et al. 2008). Without such a pathway, screening risks becoming "a source of stress rather than a step toward meaningful support" (Carroll & Hannant 2025).
- **Natural frequencies with numbers from the product's own validation**, in the form "De cada 10 pessoas que recebem este aviso, cerca de N ..." (Akl et al. 2011), never a bare verbal level (Büchter et al. 2014). No N may be filled in from the literature.
- **"Dificuldade de leitura", never "dislexia"**, as `answers-2026-11-28` A4 already concludes.
- **A person delivers it, not a screen.** Newborn-screening reviews recommend that the parent is not alone when the result is given, that the wait to the next step is short, and that written information follows the conversation (Chudleigh & Holder 2024). The Brazilian professional norm is an in-person feedback interview (CFP 06/2019).

## Evidence

The template's "Eye tracker and sampling rate" column is replaced by "Design": none of these sources uses an eye tracker.

### The effect of the label

| Paper | Language | Age group | Sample size | Design | What it found |
|---|---|---|---|---|---|
| Knight (2021), The impact of the dyslexia label on academic outlook and aspirations, *Br J Educ Psychol*, https://europepmc.org/article/MED/33454960 (abstract only) | English (UK) | School-age children (ages not in abstract) | Millennium Cohort Study, matched n not in abstract | Propensity-score matched cohort | Labelled children rated their English and maths ability lower and were less likely to say they would go to university than matched unlabelled peers. Their teachers and parents also expected less. Author: "caution is needed when labelling". |
| Knight & Crick (2021), The assignment and distribution of the dyslexia label, *PLOS ONE* 16(8):e0256114, https://europepmc.org/article/MED/34428240 (abstract only) | English (England and Wales) | Age 11 | Millennium Cohort Study | Cohort, predictors of teacher-reported label | Gender, season of birth, social class and parental income predicted who got the label, so the label, and the support tied to it, is unevenly distributed. |
| Gibby-Leversuch, Hartwell & Wright (2019), Dyslexia, literacy difficulties and the self-perceptions of children and young people: a systematic review, *Current Psychology*, https://doi.org/10.1007/s12144-019-00444-1 (abstract only, via Semantic Scholar) | Mixed (not stated in abstract) | Children and young people | 19 papers | Systematic review | Greater risk of negative academic self-concept, but not of lower global self-worth. Where others had seen the child as unintelligent or idle, the diagnosis gave "an alternative picture" and more positive self-perceptions. |
| Gibby-Leversuch, Hartwell & Wright (2021), Dyslexia or literacy difficulties: what difference does a label make?, *Educ Psychol Res Pract* 7(1), https://blog.soton.ac.uk/edpsych/2021/11/19/dyslexia-or-literacy-difficulties-what-difference-does-a-label-make-exploring-the-perceptions-and-experiences-of-young-people-2/ [SECONDARY: authors' department blog; paper not opened] | English (UK) | Young people | Not verified | Qualitative survey and interviews | The support received and how others saw them mattered more than the label. The label was valued for getting support, but access to diagnosis was seen as unequal. Young people with the same difficulties and no label were judged more negatively. |
| Gibbs & Elliott (2015), The differential effects of labelling, *Eur J Spec Needs Educ* 30(3), https://www.ncl.ac.uk/press/articles/archive/2015/apr/labelscouldimpactchildrenseducationsaysnewresearch.html [SECONDARY: university press release; paper not opened] | English (UK) | Primary teachers | 267 teachers, 23 schools | Questionnaire, "dyslexia" versus "reading difficulties" wording | Teachers felt less able to help a child described as having "dyslexia". Their confidence grew with experience for "reading difficulties" but not for "dyslexia". |
| Gibbs, Beckmann, Elliott et al. (2020), What's in a name: the effect of category labels on teachers' beliefs, *Eur J Spec Needs Educ* 35(1), https://jyx.jyu.fi/bitstreams/d9ec6be8-490d-478c-bc30-de25e4a8ca75/download (full text, accepted version) | Finnish, English (UK) | Primary teachers | 124 (62 + 62) | Counterbalanced vignette experiment, label versus no label | A "Dyslexia" label made teachers think of the difficulty as more fixed and essential but did not change their efficacy beliefs. This partly contradicts Gibbs & Elliott 2015. |
| Hornstra, Denessen, Bakker et al. (2010), Teacher attitudes toward dyslexia, *J Learn Disabil* 43(6), https://europepmc.org/article/MED/20445201 (abstract only) | Not stated in abstract (Dutch authors) | Primary teachers and pupils | 30 teachers, 307 pupils | Correlational; implicit and explicit attitude measures | Teachers' implicit attitudes toward dyslexia related to labelled pupils' writing ratings and spelling scores. Neither implicit nor explicit attitudes related to teacher expectations. |
| Fórum sobre Medicalização da Educação e da Sociedade (2013), Recomendações de práticas não medicalizantes, https://cpp.org.br/wp-content/uploads/2014/06/recomendacoes_2ed_2013-fd9.pdf (full text) [POSITION DOCUMENT, not research] | Portuguese (Brazil) | n/a | n/a | Professional position document | Calls dyslexia a "suposto distúrbio neurológico" and advises professionals to tell parents "que não aceitem diagnósticos". This is a strand of Brazilian psychology and education that teachers and psychologists receiving the product's output may share. |

### False positives and false negatives in reading screening

| Paper | Language | Age group | Sample size | Design | What it found |
|---|---|---|---|---|---|
| Edwards, van Dijk, White & Schatschneider (2022), Screening screeners, *Ann Dyslexia*, https://pmc.ncbi.nlm.nih.gov/articles/PMC9713677/ (full text) | n/a | n/a | 72 analytic conditions | Analytic/simulation | Only 6 of 72 conditions met sensitivity >.90 with specificity >.80, all with screener–outcome correlations of .85 or above, higher than seen in practice. At r = .6 with 20th-percentile cuts, half of flagged children were not at risk and half of at-risk children were missed. A low base rate leads to over-identification. |
| Wagner, Moxley, Schatschneider & Zirps (2023), A Bayesian probabilistic framework for identification of individuals with dyslexia, *Sci Stud Read*, https://pmc.ncbi.nlm.nih.gov/articles/PMC9851422/ (full text) | English (norming data) | n/a | 1,000 simulated cases from meta-analyses of >70,000 people | Simulation | A yes/no decision on a continuous distribution is unreliable near the cut. The authors propose a probability that is updated with evidence. Absence can be judged with more confidence than presence. Within a tiered system, it "makes sense to be overly inclusive in providing extra help". Family history moves the estimated probability strongly. |
| Petscher, Fien, Stanley et al. (2019), Screening for Dyslexia, National Center on Improving Literacy, https://megalodon-glockenspiel-jywd.squarespace.com/s/ScreeningforDyslexia_2019.pdf (full text) [GUIDANCE: US federally funded centre white paper] | English (US) | K–12 | n/a | Guidance | "It is not appropriate to use screening results to formally diagnose." A false positive is "resource driven"; a false negative, meaning no early intervention, is "perhaps more serious". It lists "increased anxiety for the tested individual" as a cost. Score labels such as high, moderate and low risk must be "accurate and precise descriptors". |
| Gersten et al. (2009), Assisting Students Struggling with Reading: RtI and Multi-Tier Intervention, IES/WWC NCEE 2009-4045, https://dwwlibrary.wested.org/mediacore-files/RtI%20Reading/1.%20Overview%20&%20Tools/2588317-5379274-rti_reading_pg_021809-attachment.pdf (full text) [GUIDANCE] | English (US) | K–2 | n/a | Practice guide with graded evidence | Screening is followed by monitoring (moderate evidence), and small-group support for those below the benchmark has strong evidence. False positives "lead to schools providing services to students who do not need them"; schools should check sensitivity and adjust benchmarks. |
| UK National Screening Committee (2020), minutes of 28 October 2020, item 15, https://assets.publishing.service.gov.uk/media/61713c628fa8f5297d57de8e/UK_NSC_minutes_28_10__2020_Final_and_approved.pdf (full text) | English (UK) | School age | 13 studies in the evidence map | Evidence map | Only 1 of 13 studies focused on screening children for dyslexia, leaving "very little to guide discussion". No further work was commissioned and no population screening was recommended. |
| Cooper, Harvie & French (2017), Do negative screening test results cause false reassurance?, *Br J Health Psychol*, https://europepmc.org/article/MED/28895257 (abstract only) | Mixed | Adults | 9 studies | Systematic review | There was little evidence that a negative result causes false reassurance on perceived risk, worry, behaviour or self-rated health; the evidence had high risk of bias. This covers medical screening for lifestyle-linked disease, not reading. |

### Communicating screening results

| Paper | Language | Age group | Sample size | Design | What it found |
|---|---|---|---|---|---|
| Akl, Oxman, Herrin et al. (2011), Using alternative statistical formats for presenting risks and risk reductions, Cochrane CD006776, https://www.cochrane.org/evidence/CD006776_using-different-statistical-formats-presenting-health-information (summary page only) | Mixed | Adults (professionals and consumers) | 35 studies, 83 comparisons | Cochrane systematic review | For diagnostic or screening tests, natural frequencies were understood better than percentages (SMD 0.69, 95% CI 0.45 to 0.93); moderate certainty. Effects on behaviour were not studied. |
| Büchter, Fechtelpeter, Knelangen et al. (2014), Words or numbers?, *BMC Med Inform Decis Mak* 14:76, https://pmc.ncbi.nlm.nih.gov/articles/PMC4153005/ (full text) | Mixed | Adults | 10 RCTs; 2,145 observations for the main outcome | Systematic review and meta-analysis | Verbal labels ("common", "rare") made people overestimate probability (means 3% to 54%) far more than numbers did (2% to 20%). The review concerns side-effect risk, not screening, so it is indirect evidence for "elevado". |
| Chudleigh & Holder (2024), Psychosocial impact of false-positive newborn screening results: a scoping review, *Children* 11(5):507, https://pmc.ncbi.nlm.nih.gov/articles/PMC11120117/ (full text) | Mixed (mostly English) | Parents of infants | 24 studies | Scoping review | The impact on stress and anxiety was mixed. Distress peaked while waiting for confirmatory testing, and some worry lasted months. Results given by telephone were misunderstood more often. Parents informed before screening were less anxious. Recommendations: the parent is not alone when told, a short wait, written information afterwards, and the result framed as screening, not diagnosis. |
| Loukou, Moustaki & Douros (2024), Psychological impact on parents of an inconclusive CF diagnosis after newborn screening, *Children* 11(1):93, https://pmc.ncbi.nlm.nih.gov/articles/PMC10814101/ (full text) | Italian, English (four countries) | Parents of infants | 7 studies, mostly 10 to 60 families per group | Systematic mini-review | Uncertainty was the most consistent finding, and parents often treated the "inconclusive" designation as a diagnosis. Anxiety findings were mixed. Several studies found parents saw the child as more vulnerable. |
| NHS England / OHID (updated 2026), Screening tests for you and your baby: hearing, https://www.gov.uk/government/publications/screening-tests-for-you-and-your-baby-stfyayb/hearing-loss (full text) [GUIDANCE] | English (UK) | Parents of newborns | n/a | Parent information | A working model of wording. It names the observation ("no clear response") rather than a verdict, says it "does not necessarily mean" a problem, lists ordinary causes, gives frequencies ("2 to 3 babies in every 100"), and states the next step with a time limit. |
| Mastoras, Climie, McCrimmon & Schwean (2011), A C.L.E.A.R. approach to report writing, *Can J Sch Psychol* 26(2), https://csmh.uwo.ca/docs/publications/Mastoras,%20Climie,%20McCrimmon,%20and%20Schwean%202011.pdf (full text) [SECONDARY for the studies it cites] | English | Parents and teachers | n/a | Narrative review and framework | Parents understood a lower-jargon report better whatever their education (Weddig 1984). Teachers want specific descriptions and practical recommendations. Reports covering strengths as well as weaknesses are better received. No controlled test of strength-based framing is cited. |

### What follows a flag, and guidance

| Paper | Language | Age group | Sample size | Design | What it found |
|---|---|---|---|---|---|
| Carroll, Holden, Kirby, Thompson, Snowling & Dyslexia Delphi Panel (2025), Toward a consensus on dyslexia, *J Child Psychol Psychiatry* 66(7), https://eprints.whiterose.ac.uk/id/eprint/226137/ (full text) | Multinational panel | All ages | 58 experts round 1, 57 round 2; 42 statements accepted | Delphi | Dyslexic difficulties "exist on a continuum" with no clear cut-offs. "All individuals with literacy difficulties require support and intervention, regardless of cause." For young children: "assigning risk/no risk within a multi-tiered system of support", then monitoring, then assessment if response is poor. "Not all poor readers are dyslexic." The panel did not address psychosocial impact. |
| Holden, Kirby, Snowling, Thompson & Carroll (2025), Towards a consensus for dyslexia practice, *Dyslexia* 31(1):e1800, https://ora.ox.ac.uk/objects/uuid:5c89051f-ff11-42fe-afa0-d48a928333eb (full text) | Multinational panel | All ages | Same Delphi | Delphi | S23: "Detailed diagnostic assessment should not be a precondition for putting intervention in place." S24: refer for specialist assessment after "consistent lack of progress … despite targeted assistance". The panel rejected R11, "It is normally possible to distinguish between an individual with dyslexia and an individual with poor reading skill." It supports keeping the label for persistent fluency difficulties. |
| Morsanyi, Paracchini, Krishnan et al. (2026), Toward an improved understanding of dyslexia, *Dyslexia*, https://pmc.ncbi.nlm.nih.gov/articles/PMC12705494/ (full text) [SECONDARY: commentary] | n/a | n/a | n/a | Commentary | Endorses "diagnostic assessment should not be a precondition" for intervention. A poor response to intervention is not by itself evidence of dyslexia, and a good response does not rule it out. Notes some groups are under-represented in diagnosis. Does not address communication. |
| Carroll & Hannant (2025), University of Birmingham news commentary, https://www.birmingham.ac.uk/news/2025/jamie-oliver-called-for-a-dyslexia-revolution-here-are-some-steps-to-make-it-happen [SECONDARY: expert opinion] | English (UK) | School age | n/a | Opinion | "Identifying children at risk of dyslexia has little value without a clear, well-resourced support pathway … parents may feel anxious and helpless." This is the only source found on harm from screening without a pathway, and it is opinion, not data. |
| Andermann, Blancquaert, Beauchamp & Déry (2008), Revisiting Wilson and Jungner in the genomic age, *Bull WHO* 86(4), https://pmc.ncbi.nlm.nih.gov/articles/PMC2647421/ (full text) | n/a | n/a | n/a | Review of screening criteria | The Wilson and Jungner (1968) criteria require "an accepted treatment" and that "facilities for diagnosis and treatment should be available". Later criteria require that a programme "integrate education, testing, clinical services" and that benefits "outweigh the harm". |
| Oregon Department of Education (2018), Universal screening for risk factors of dyslexia: guidance on parent notification, https://www.oregon.gov/ode/students-and-family/SpecialEducation/RegPrograms_BestPractice/Documents/districtguidanceforparentnotification.pdf (full text) [GUIDANCE] | English (US) | Kindergarten | n/a | State guidance | Every notice comes with the support that will be given and a promise of updates. It recommends strength-based wording, says "this is not a comprehensive assessment, but just a screener", and says results are "not designed or intended to give definitive evidence that a child has dyslexia". It also recommends personal contact for families who had bad school experiences. |

### Brazil: law and professional regulation

| Paper | Language | Age group | Sample size | Design | What it found |
|---|---|---|---|---|---|
| Lei 14.254/2021, https://www2.camara.leg.br/legin/fed/lei/2021/lei-14254-30-novembro-2021-792022-publicacaooriginal-164005-pl.html (full text) | Portuguese | Basic education | n/a | Federal law | Art. 1: early identification, "encaminhamento … para diagnóstico", and educational and therapeutic support. Art. 3: educators follow up reading and writing difficulties "da forma mais precoce possível". Art. 4, sole paragraph: diagnostic assessment in a health service with a multidisciplinary team. Art. 5: teacher training for "identificação precoce dos sinais". No regulating decree was found. |
| Lei 4.119/1962, art. 13 §1º; Lei 6.965/1981, art. 4; Lei 12.842/2013, art. 4 I, https://www.planalto.gov.br/ccivil_03/leis/1950-1969/l4119.htm, https://www.planalto.gov.br/ccivil_03/leis/l6965.htm, https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12842.htm (full text) | Portuguese | n/a | n/a | Federal laws | "Diagnóstico psicológico" is reserved to psychologists. Fonoaudiólogos "participar de equipes de diagnóstico" and give "parecer fonoaudiológico" on written communication. The item reserving "diagnóstico nosológico" to physicians was vetoed. |
| Conselho Federal de Psicologia, Resolução 06/2019, https://www.sepsi.ufscar.br/arquivos/regulamentacao/resolucaocfp-06-2019.pdf (full text) | Portuguese | n/a | n/a | Professional regulation | Art. 18: a psychologist must hold "ao menos uma entrevista devolutiva" to deliver a report or laudo. Art. 13: the laudo must be "acessível e compreensível ao destinatário". |
| CFP news (20/03/2025) on Resolução Conjunta CFP/CFFa 02/2025 (TISD), https://site.cfp.org.br/cfp-e-de-cffa-publicam-resolucao-sobre-o-uso-compartilhado-do-tisd/ [SECONDARY: council news page; resolution text not opened] | Portuguese | Children | n/a | News on a regulation | The Teste de Identificação de Sinais de Dislexia, approved by SATEPSI in 2023, is "de triagem, não de diagnóstico definitivo" and is for the "uso exclusivo" of psychologists and fonoaudiólogos. |

### Disagreements between sources

1. **Does the label help or harm?**
   - It helps: it replaced "lazy" with an explanation and improved self-perception (Gibby-Leversuch et al. 2019); unlabelled young people with the same difficulties were judged more harshly (2021); and the Delphi supports keeping the label for persistent difficulties, which in the UK controls access to adjustments (Holden et al. 2025).
   - It harms: matched labelled children, their parents and their teachers expected less (Knight 2021); the label follows social class and income (Knight & Crick 2021); and a Brazilian strand of psychology and education rejects the diagnosis altogether (Fórum 2013).
   - The two sides measure different things (self-perception and access versus expectations). Neither is settled, and no Brazilian data were found.
2. **Do labels change what teachers do?** Gibbs & Elliott (2015) found lower teacher efficacy with "dyslexia". Gibbs et al. (2020), from the same group, found more essentialist thinking but no efficacy effect. Hornstra et al. (2010) found that implicit attitudes predicted achievement but not expectations, while Knight (2021) found lower teacher expectations.
3. **Which error is worse?** School-screening guidance treats a false positive as a resource cost and leans toward over-inclusion (NCIL 2019; Wagner et al. 2023; IES 2009). The newborn-screening literature finds false positives can distress parents for months (Chudleigh & Holder 2024). Neither describes the product's case. Here a false positive leads to no intervention at all, only a worried family and possibly a place in a long, costly queue (`answers-2026-11-28` C4). The balance depends on what follows the flag.
4. **May a screen speak of "risk"?** The Delphi endorses "risk/no risk" for young children inside a multi-tiered support system (Carroll et al. 2025), and US guidance accepts "high/moderate/low risk" labels if they are accurate (NCIL 2019). `docs/claims.md` forbids risk wording. The two positions are compatible only because the product has no support system behind it.
5. **Is a negative result falsely reassuring?** The teammate doc treats a negative as reassuring because the negative predictive value is high (`answers-2026-11-28` G4), but that assumes an accuracy the product has not measured. Cooper et al. (2017) found little evidence of false reassurance in medical screening, which argues against treating it as a major harm.
6. **Anxiety after uncertain results**: findings disagree (lower than, equal to, or higher than controls; Loukou et al. 2024). Uncertainty, by contrast, is consistently reported.

### Looked for and not found, or could not open

- Rose Review (2009): could not open (CORE and National Archives copies blocked). Its "continuum" definition is quoted here only through Carroll et al. 2025.
- Knight (2021) full text: the Swansea repository refused the connection and Wiley blocked access, so abstract only. Gibby-Leversuch et al. (2019): abstract only. Gibby-Leversuch et al. (2021) and Gibbs & Elliott (2015): papers not opened; secondary summaries used.
- Elliott & Grigorenko, *The Dyslexia Debate*, and Elliott (2020): not opened. Their position appears here only as summarised by Carroll et al. 2025.
- Catts & Petscher (2018), VanDerHeyden, Poulsen et al.: not opened. Edwards et al. (2022), NCIL (2019) and IES (2009) cover the same ground with numbers.
- IDA universal screening fact sheet: could not open (blocked). No IDA wording on telling parents results was found.
- UK National Screening Committee: nothing beyond the 2020 minutes.
- Brazil: no decree regulating Lei 14.254 found. No CFP, CFFa, Instituto ABCD, ABD or MEC guidance on how to tell families about a reading screen found. The text of Resolução Conjunta CFP/CFFa 02/2025 itself was not opened.
- No controlled study of strength-based versus deficit-based reports.
- No study with data on harm from screening results given without a support pathway; only opinion.
- No study of telling families or adults about eye-tracking or reading-measure results.
- Tluczek et al. (2022), a systematic review of psychosocial issues in newborn screening (PMC9589938): identified, not opened. Chudleigh & Holder (2024) was used instead.

## Limits

- **Brazil and Portuguese.** No study of how Brazilian parents, teachers or adults receive a reading report or a dyslexia label. The only Brazilian sources are laws, council regulations and one position document. Brazilian numeracy is not covered, and the natural-frequency evidence comes from other countries.
- **Children versus adults.** The label studies are about school-age children in the UK and the Netherlands. The communication evidence is about parents of newborns. Nothing covers an adult reading their own description, or adolescents.
- **Indirect evidence.** The wording evidence is borrowed from newborn screening, side-effect leaflets and US school screening, where a flag leads to intervention. The product's flag would lead to nothing, which changes the balance of harms.
- **Study quality.** The label evidence is observational (Knight's matching cannot rule out unmeasured differences), small vignette studies, or qualitative work. Several sources were read as abstracts or secondary summaries, as marked.
- **Webcam data.** Nothing here concerns eye tracking or 30 samples per second. The recommendations rest on the product having no norms and unknown accuracy, and they should be revisited if B2, A4 or G1 change that.
- **Research pilots.** What to say to a family in a CEP-approved pilot when a measure is extreme is a protocol question this finding does not answer.
- **Law.** The Brazil section is a careful reading of sources, not legal advice.

## Proposed change to docs/claims.md (needs a reviewer from each pair)

Add these rows to the table under "The rule today":

```markdown
| "Resumo desta leitura": the measures in plain words, the session's data quality, and comparisons with the same reader's earlier sessions | A category or level for the reader ("baixo risco", "elevado", "inconclusivo", "atenção", "normal"), a score, a percentile, a probability or a traffic-light colour |
| The same "if reading worries you" next steps on every results page, pointing first to the school | A message, colour or referral that appears or changes because of the values of the measures |
| Family-history answers kept apart from the measures | Any combination of family history with the measures, or "risk factor" for a family-history answer |
| "This session could not be measured reliably", with what probably went wrong and an offer to try again | "Inconclusive" or "indeterminate" for a session; a session that fails the checks is not a result |
| Comparison with typical readers only once per-age norms exist and a decision record approves it | "Typical", "atypical", "below what is expected for the age" |
```

In "Why", replace ", when software like this counts as a medical device (H2), and how to communicate a result without harm (H3)." with:

```markdown
, and when software like this counts as a medical device (H2). How to communicate a result without harm (H3) is answered in `research/findings/H3-communicating-results-and-harms.md`: no category for the reader is supported without validated accuracy and a support pathway behind it.
```
