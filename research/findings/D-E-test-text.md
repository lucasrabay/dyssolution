# D and E. What text does the person read for the test, how is it laid out, and what must we ask before it?

This finding covers several questions of the research questions doc as they bear on the test text:
- D1: which material separates readers best;
- D2: how much text is needed;
- D3: font, spacing and line length;
- E1: personalised topics;
- E3: different texts for different readers;
- E4: LLM-written texts.

It also answers a product question that is not in the doc: which personal details to ask before the test.

Answered by: Vitor, with Claude · Date: 2026-11-28 · Confidence: medium (high for "one fixed text for everyone", low for the topic and the exact font size, which no study settles)

## Answer

The test text is **the same for everyone**: fixed, written or reviewed by a person, never personalised and never generated at test time.

- **Personalising adds variance that has nothing to do with reading difficulty.** Interest and prior knowledge change how people read. Texts matched on readability still give different scores. LLMs write above the requested level.
- **The text is short and narrative**, with meaning, frequent words and no specialised or regional vocabulary.
- **Each set of readers has its own texts,** picked by school year: 3rd grade, 4th–5th grade, 6th grade to secondary school, and adults ([decision 0006](../../docs/decisions/0006-three-age-bands.md)). Children read about 46 words per text and adults about 230–265.
- **The layout is large and fixed for everyone:**
  - a common font;
  - large type;
  - tall line spacing;
  - short lines;
  - black on white;
  - no "dyslexia font" and no colour.
- **No personal detail is needed to build the text.** The details we ask for are there to interpret the result: grade, age, vision, first language, school network and the guardian's consent. Name, interests and job are not needed.

## What it changes in the product

1. **One fixed set of texts for the test.**
   - Personalised or generated texts belong only in a practice module. They are generated ahead of time, measured (NILC-Metrix, word frequency from LexPorBR Infantil) and approved by a person.
   - `apps/web/src/features/texts/README.md` describes asking the server for a generated text. That route must never serve the test text.
   - A cheap way to keep some choice: let the reader pick one of 2 or 3 texts that are already validated and matched.
2. **The texts:**
   - **Genre and meaning:** short narrative, meaningful text (not pseudotext or syllables), on a topic anyone knows.
   - **Vocabulary:** frequent words for children, from LexPorBR Infantil or school textbooks, as ROAR-BR did. No regional or culture-bound vocabulary.
   - **Matched across texts:** the same number of lines, words per line (±1) and distribution of word lengths.
   - **Comprehension check:** one question at the end, because mind-wandering mimics the dyslexia signal.
   - **Bias review:** a person reviews every text for gender, regional and cultural bias.
3. **The amount:**
   - **Size of a test text, for children:** one paragraph of about 8 lines and 10 sentences, around 46 words, under one minute.
   - **Size for adults:** about 230–265 words. Adults read silently at 238–260 words per minute, so 46 words give only about 11 s of reading.
   - **Texts per set:** each set in [decision 0006](../../docs/decisions/0006-three-age-bands.md) has its own texts, and a long text is split into screens of 3 to 5 lines that are scored as one text.
   - **Number of texts:** 3 oral texts scored by their median, 1 silent text, and one warm-up text used only to get used to the screen.
     - With one passage, the measurement error of oral reading speed is 12–18 words per minute. With 3, it is 5–7.
     - The mean gap between 2nd and 3rd grade in a Brazilian sample is about 14 words per minute, so one text errs by about a school year.
   - **Modes:** silent and oral reading never share a text.
   - **Duration:** gaze tasks stay under about 8 minutes in a session of about 20.
4. **The layout** is the same on every session and in any model training:
   - **Font:** an ordinary font, not a "dyslexia font". The app uses its reading font at 32 px.
   - **Size:** 24 px or more, larger than paper.
   - **Letter spacing:** proportional, with word spacing growing with it.
   - **Line spacing and length:** tall line spacing and short lines.
   - **Colour:** black on white. No colour has evidence of helping, cream included; colour only matters for the calibration targets, where high contrast gave better data.
   - **Sizing unit:** size the type and line spacing in **degrees of visual angle** (using `pxPerDeg` from calibration), not in points, so the text is the same size for the eye on every screen.
5. **Line spacing versus gaze error.**
   - **Our arithmetic, not a published result:** at 60 cm, 1° is about 1.05 cm on the screen. With about 2° of gaze error, gaze height alone would need more than about 2 cm between line centres.
   - **The prototype's sessions** ([prototype-sessions.md](prototype-sessions.md)):
     - gaze height could not tell lines apart at 66 px spacing;
     - counting the line changes did, with 8 lines (71–100% right line).
     - So the spacing matters for gaze height, much less for counting.
   - **Lines per screen: 3 to 5,** the layout rule in CLAUDE.md, close to the 2 to 4 of the only webcam reading replication (Serrano-Carot 2026). The prototype counted correctly with 8 lines on a MacBook but only at 71% on a Windows laptop. Texts longer than one screen are split at the end of a sentence.
6. **The questions before the test.**
   - **Ask:** grade, age, glasses (wears them? wore them now? eye exam in the last 12 months?), Portuguese as the language of literacy, school network (public or private), the guardian's consent.
   - **Optional:** sex, the 5-item adult reading history questionnaire for the guardian.
   - **Do not ask:** name (use a session id), interests, job or role.
   - **For adults:** also ask education level and the language of literacy. Low schooling and reading in a second language both produce the same pattern without dyslexia. Adults need their own texts and their own model ([decision 0006](../../docs/decisions/0006-three-age-bands.md)).
   - **Skin tone:** it is needed only to validate the estimator, self-declared, inside a validation study. It is sensitive data and never part of the product's form.
7. **Wording on screen.** Nothing here changes `docs/claims.md`.

## Evidence

| Paper | Language | Age group | Sample size | Eye tracker and sampling rate | What it found |
|---|---|---|---|---|---|
| Khaldi & Alshammari (2026), reanalysis of ETDD70, [PMC13803840](https://pmc.ncbi.nlm.nih.gov/articles/PMC13803840/) | Czech | 9–10 | 70 (35/35) | 250 Hz (model not checked) | Balanced accuracy: meaningful text 83.1%, pseudotext 81.4%, syllables 77.7%. Combining the three did not help (82.6%). Word length effect was the dominant signal |
| Nilsson Benfatto et al. (2016), [PMC5147795](https://pmc.ncbi.nlm.nih.gov/articles/PMC5147795) | Swedish | 9–10 | 185 | Ober-2 goggles, 100 Hz | One paragraph of 8 lines and 10 sentences (about 46 words), under one minute of silent reading. Authors hold shares in Optolexia |
| Recht & Leslie (1988), *J Educ Psychol* 80(1):16 | English | 7th–8th grade | 64 | None | Poor readers who knew baseball recalled and understood a baseball text better than good readers who did not |
| Kaakinen, Hyönä & Keenan (2003), [doi](https://doi.org/10.1037/0278-7393.29.3.447) | Not checked | Adults | 47 | Not checked | Prior knowledge changes how relevant text is processed, with no extra fixation time |
| Francis et al. (2008), [PMC2396583](https://pmc.ncbi.nlm.nih.gov/articles/PMC2396583) | English | 2nd grade | 134 | None | DIBELS passages matched on readability gave systematically different fluency scores; explicit equating is needed |
| LLM-generated children's stories (2023), [arXiv 2310.18502](https://arxiv.org/pdf/2310.18502) | English | n/a | 750 stories | None | Mean Flesch 74.2 against 89.4 for human-written stories; none reached the level of age 6 or below |
| Walkington (2013), via [EdSurge](https://edsurge.com/n/2013-11-08-can-interest-based-personalization-deliver-better-learning-outcomes) | English | Algebra students | 145 | None | Interest-based problems: lower achievers 58% correct against 25%. Mathematics, not reading |
| Patall, Cooper & Robinson (2008), [PubMed 18298272](https://pubmed.ncbi.nlm.nih.gov/18298272/) | Several | Several | 41 studies | None | Choice raises intrinsic motivation, effort and performance, with diminishing returns after about 5 choices |
| Reichle, Reineberg & Schooler (2010), *Psych Sci* 21(9), [link](https://eprints.soton.ac.uk/348426) | English | Adults | Not checked | Not checked | While mind-wandering, fixations are longer and less sensitive to word frequency and length |
| Delgado et al. (2018), [meta-analysis](https://www.uv.es/lasalgon/papers/Delgado%202018%20dont%20throw%20away%20your%20printed%20books.pdf) | Several | Several | About 54 studies | None | Comprehension better on paper (g = −0.21), more so for expository texts |
| Rocha, de Mello & de Souza (2024), PARC, SBIE, [DOI 10.5753/sbie.2024.244971](https://sol.sbc.org.br/index.php/sbie/article/view/31470) | Brazilian Portuguese | 2nd grade | 680,991 | None (teacher's phone, audio) | National fluency assessment uses a short narrative text, 60 words and 40 pseudowords |
| Verpalen et al. (2018), [Springer](https://link.springer.com/article/10.1007/s11881-018-0155-0) | Dutch | Children, immigrant and native | Not checked | None | One-minute reading, pseudowords and nonsense passages were the subtasks least affected by culture and vocabulary |
| Paula et al. (2026), ROAR-BR, [PDF](https://periodicos.fclar.unesp.br/iberoamericana/article/download/20184/21422/94409) | Brazilian Portuguese | 1st–5th grade | Content validation by 5 judges | None | Words chosen by frequency in public and private school textbooks; pseudowords built with LexPorBR. No accuracy data yet |
| LexPorBR Infantil, [UERJ](https://www.e-publicacoes.uerj.br/soletras/article/download/29702/21229/98444) | Brazilian Portuguese | Preschool and 1st grade texts | 134 books, 13,184 types | None | Word frequencies from texts children read and write |
| Azzarello et al. (2026), meta-analysis, [Strathprints](https://strathprints.strath.ac.uk/97732/) | Several | Children | 15 studies, N = 688 | None | "Dyslexia fonts": g = −0.04 (95% CI −0.15 to 0.07), no effect |
| Wery & Diliberto (2016), [PMC5629233](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5629233/) | English | Elementary, with dyslexia | Not checked | None | OpenDyslexic did not improve speed or accuracy against Arial or Times; no child preferred it |
| O'Brien, Mansfield & Legge (2005), [PMC1427019](https://pmc.ncbi.nlm.nih.gov/articles/PMC1427019) | English | Not checked | Not checked | None | Readers with dyslexia have a larger critical print size: they need larger type to reach their own maximum speed |
| Rello, Pielot & Marcos (2016), CHI, [doi](https://doi.org/10.1145/2858036.2858204) | Not checked | Adults (online) | Not checked | None | Readability and comprehension improve up to 18 pt; avoid 10 and 12 pt |
| Serrano-Carot et al. (2026), [PMC13687295](https://pmc.ncbi.nlm.nih.gov/articles/PMC13687295) | Spanish | Adults | Not checked | Labvanced webcam, about 26 Hz online, about 1.4° | Replicated the word-frequency effect with a webcam using 60 pt monospaced type, double spacing and 3–4 lines per screen (one letter = 1.46°) |
| Špakov et al. (2019), [doi](https://doi.org/10.3758/s13428-018-1120-x) | Not reported (Finnish classroom) | 8–9 | 72 reading screens | myGaze n, 30 Hz, 0.4° nominal | Fixation-to-line mapping agreement fell to 88.2% at the smallest line spacing against 95–96.6% otherwise |
| Kaltenberger et al. (2026), CONF-LA, [arXiv 2605.00033](https://arxiv.org/pdf/2605.00033) (preprint) | Not reported | 8–11 and adults | 24 + 24 trials | EyeLink 1000 Plus, degraded in simulation to 30 Hz | With webcam-like degradation, line assignment fell to 67.4% (attach) and 78.5% (CONF-LA) |
| Galliussi et al. (2020), [PMC7188700](https://pmc.ncbi.nlm.nih.gov/articles/PMC7188700) | Italian (not checked) | Children | 64 + 64 | None | Wider letter spacing without proportionally wider word spacing slowed reading |
| Schneps et al. (2013), [doi](https://doi.org/10.1371/journal.pone.0071161) | English | High school, with dyslexia | Not checked | None | Short lines: speed +27%, fixations −11%, regressions more than halved |
| Stagg & Kiss (2021), [doi](https://doi.org/10.1016/j.ridd.2021.104065) | English | 11–15 | 59 (32/27) | None | Extra-large spacing: +13% speed with dyslexia, +5% without, so the gap between groups narrows. Coloured overlays: no effect |
| Griffiths et al. (2016), systematic review, [PubMed 27580753](https://www.pubmed.gov/27580753/) | Several | Several | Systematic review | None | No reliable evidence for coloured filters or lenses |
| Vorstius, Radach & Lonigan (2014), [doi](https://doi.org/10.1080/13506285.2014.881445) | English | 1st–5th grade | 596 | EyeLink 1000, 500 Hz | Silent and oral reading produce different eye-movement patterns; the mode must not be mixed |
| Strandberg et al. (2023), [doi](https://doi.org/10.3389/feduc.2023.1077882) | Swedish | 1st–2nd grade | 164 + 206 | Tobii T120, 120 Hz | Mean fixation 519 ms in 1st grade against 349 ms in 2nd: grade must be an input. Authors hold shares in Optolexia |
| Cogo-Moreira et al. (2023), [PMC10266799](https://pmc.ncbi.nlm.nih.gov/articles/PMC10266799/) | Brazilian Portuguese | 3rd–5th grade | 147 | None | Oral reading speed cutoffs by grade: 65.7, 70.9 and 91.4 words per minute (paper, teacher's rating as reference) |
| Vision for the Future, *Clinics* (2021), [PMC8449928](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8449928/) | Brazilian Portuguese | 1st grade, São Paulo public schools | 1,080 | None | Myopia 15.2%, hyperopia 17.6%, astigmatism 30.5%: uncorrected vision mimics slow reading |
| Cop, Drieghe & Duyck (2015), [doi](https://doi.org/10.1371/journal.pone.0134008) | Dutch L1 / English L2 | Adults | 19 + 14 | EyeLink 1000, 1000 Hz | Reading in a second language: +9% fixation duration, +17% time per sentence, a "child-like" pattern |
| Barnes et al. (2017), [doi](https://doi.org/10.1177/0022219415609187) | English | Adults in basic education | 48 | EyeLink 1000, 500 Hz | Undiagnosed adults with little schooling: 269 ms fixations and 30.7% regressions, the same pattern as dyslexia |
| Khanolainen et al. (2024), short ARHQ, [doi](https://doi.org/10.1111/1467-9817.12445) | Finnish and Dutch | Adults (parents) | 715 | None | 5 questions about the parent's own reading history explain 9.3% (Finland) and 5.5% (Netherlands) of the variance in the child's reading |
| Anderson, Alonzo & Tindal (2013), NASP presentation, [BRT](https://brtprojects.org/wp-content/uploads/2016/05/NASP2013_v5.pdf) (secondary) | English | Elementary grades | Not checked | None | Standard error of oral reading speed: 12–18 words per minute with one passage, 5–7 with three |
| Brysbaert (2019), meta-analysis, [PDF](https://www.Gwern.net/doc/psychology/linguistics/2019-brysbaert.pdf) | Several | Adults | 190 studies, 18,573 readers | Several | Silent reading: 238 words per minute for non-fiction, 260 for fiction |
| Spichtig et al. (2017), [JEMR](https://bop.unibe.ch/JEMR/article/view/3791/10925) | English | 2nd–12th grade | 2,009 | Visagraph goggles, 60 Hz | Each grade read passages at its own level; the spread within a grade exceeded the gap between adjacent grades |
| Franzen, Stark & Johnson (2021), [doi](https://doi.org/10.1038/s41598-021-84945-9) | English | University adults | 35 + 32 | EyeLink 1000, 1000 Hz | Adults with dyslexia: reading speed g = 1.67 on IReST texts |
| Premeti, Isel & Bucci (2025), [PMC12293845](https://pmc.ncbi.nlm.nih.gov/articles/PMC12293845/) | French | University adults | 20 + 20 | EyeLink 1000, rate not reported | Texts of 265 and 231 words read aloud; the group gap in reading time was larger in the meaningless text |
| Rossier-Bisaillon et al. (2025), [PMC12838023](https://pmc.ncbi.nlm.nih.gov/articles/PMC12838023/) | French | Adults 18–56 | 10 + 14 | EyeLink 1000 Plus, 1000 Hz | 265-word text read aloud: total time g = 1.04 |
| Rayner et al. (2006), *Psychology and Aging* 21(3):448–465, [record](https://bibbase.org/network/publication/rayner-reichle-stroud-williams-pollatsek-theeffectofwordfrequencywordpredictabilityandfontdifficultyontheeyemovementsofyoungandolderreaders-2006) (secondary) | English | Young and older adults | Not checked | Not checked | Older readers skip more, make longer saccades and regress more |
| McGowan et al. (2019), [PMC6331398](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6331398/) | English | Young and older adults | Not checked | Not checked | Condensed spacing hurt older readers more, through visual rather than lexical processing |
| Fricke et al. (2018), *Ophthalmology*, [PubMed 29753495](https://PubMed.ncbi.nlm.nih.gov/29753495/) | n/a | All ages | Meta-analysis | None | 1.8 billion people with presbyopia in 2015; 826 million with impaired near vision from lack of correction |
| IBGE, Censo 2022, [Agência IBGE](https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-denoticias/40098-censo-2022-taxa-de-analfabetismo-cai-de-9-6-para-7-0-em-12-anos-mas-desifualdades-persistem) | Brazilian Portuguese | 15 and over | Census | None | Illiteracy 20.3% at 65 and over, against 7.0% at 15 and over |
| Prototype sessions, [prototype-sessions.md](prototype-sessions.md) | Not stated | Adults | 3 sessions, 2 readers | Laptop webcam, 12–32 Hz | 8 lines at 66 px spacing: counting line changes found the right line in 71–100% of dot-check fixations; gaze height in 0–54% |

## Limits

- **Topic:** no study defines the best topic for a reading-screening text. The narrative choice rests on indirect evidence (Delgado, PARC).
- **Font size and number of lines for webcam:**
  - no study measured how they affect classification of reading difficulty with a webcam;
  - the large-type numbers come from adults (Serrano-Carot) or from laboratory trackers;
  - the large layout also narrows the gap between groups (Stagg & Kiss), by an amount nobody has measured for a classifier.
- **Norms:** there are no Brazilian norms for reading on a screen. The grade cutoffs come from paper.
- **Adults and older people:** the adult studies have at most 35 readers per group, mostly university students. No study of dyslexia screening by eye tracking in older people was found.
- **LLM texts:** no study has evaluated LLM-written texts for Brazilian children.
- **Short ARHQ:** there is no Brazilian validation of the 5-item questionnaire.
- **Language of the studies:** most studies are in English or other European languages. Only PARC, ROAR-BR, Cogo-Moreira and the vision study are Brazilian, and none of them used eye tracking.
- **Not checked:** several cells say "not checked". The figures come from the team's research documents, some of them from abstracts only, and should be verified in the originals before a pitch or a paper.
