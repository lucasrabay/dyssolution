# Eye movements in dyslexia

**Bottom line.** Reviews from forty years agree that readers with dyslexia make more and longer fixations, shorter forward saccades and (in English) more regressions. Beginning readers and less skilled readers show the same pattern, and so does anyone reading harder text. The leading view is that these eye movements follow the reader's difficulty identifying words. They are not an oculomotor or vision defect: the eye movements look normal on non-reading tasks, and word length and frequency affect them the same way in dyslexic and younger typical readers. The AAP/AAO/AAPOS/AACO joint statement says vision problems are not the cause of dyslexia. One honest caveat: a 2026 meta-analysis finds small binocular and vergence differences, which it presents as possible added visual effort, not as a cause. In transparent and intermediate orthographies, which includes Portuguese (simple syllables, "deep" in Seymour's grouping), dyslexia shows mainly as slow reading with many fixations, not as errors. This makes total reading time, time per line and fixation count the most informative measures. The machine-learning literature reports 80–97% accuracy. But most of it is internal cross-validation on small samples (often under 100 children), lab trackers at 60–1000 Hz, and labels that are often screening proxies. The external or cross-dataset tests that exist drop to about 79–86%. In the Swedish benchmark, reading time alone reached 95.67%. Gaze is also not specific: a model separating dyslexia from other clinic referrals (ADHD, school-learning difficulties) did poorly.

So the product can say: "this shows where and how long reading slowed down, line by line, compared with this person's own reading". It can also say that such slowdowns usually reflect word decoding, not the eyes. It must not say the pattern means dyslexia, compare a child to a norm without an age-matched reference, or present gaze measures as more informative than reading time.

## 1. Foundations: eye movements in reading, and what differs in dyslexia

- **Rayner 2009 — Eye movements and attention in reading, scene perception, and visual search (Bartlett lecture).** *Quarterly Journal of Experimental Psychology* 62(8). [doi:10.1080/17470210902816461](https://doi.org/10.1080/17470210902816461) (full text read from [author-hosted PDF](https://pages.ucsd.edu/~bkbergen/cogs200/Rayner-Bartlett.pdf)) [TC]
  - What: Narrative review. Table 1: silent reading mean fixation 225–250 ms, saccade 7–9 letters (about 2°); oral reading 275–325 ms, 6–7 letters. Regressions make up 10–15% of saccades in skilled readers. "Regressions need to be distinguished from return sweeps, which are right-to-left saccades from the end of one line to the beginning of the next." "As text gets more difficult, fixations get longer, saccades get shorter, and more regressions are made." "Beginning and dyslexic readers have longer fixations, shorter saccades, and more regressions than skilled readers … as do less skilled readers." Harder-to-encode fonts give longer fixations, shorter saccades and more regressions. Words of 2–3 letters are fixated only about 25% of the time; words of 8 or more letters almost always.
  - Backs: Counting return sweeps for line changes, kept separate from regressions. Saying that text difficulty and font change the measures, so the text and layout must stay fixed across sessions. Reading aloud and reading silently give different numbers, so the mode must be fixed. The dyslexic pattern is the same as the "beginner" and "hard text" pattern, so it is not specific.
  - Limits: Lab trackers (≥500 Hz). The numbers are for skilled adult English readers. A 2–4° webcam error is about the size of one saccade (≈2°), so per-word measures and regressions are out of reach; per-line measures are the realistic grain.

- **Rayner 1998 — Eye movements in reading and information processing: 20 years of research.** *Psychological Bulletin* 124(3):372–422. [doi:10.1037/0033-2909.124.3.372](https://doi.org/10.1037/0033-2909.124.3.372) [R]
  - What: The standard review. It covers characteristics of eye movements, perceptual span, eye-movement control and individual differences, including dyslexia. The abstract says eye-movement data "reflect moment-to-moment cognitive processes".
  - Backs: The general claim that gaze during reading reflects how hard processing is at that moment.
  - Limits: Abstract only. Its developmental and dyslexia specifics are cited here through Rayner 2009.

## 2. Cause vs consequence: language difficulty, not an eye problem

- **Pavlidis 1985 — Eye movement differences between dyslexics, normal, and retarded readers while sequentially fixating digits.** *American Journal of Optometry and Physiological Optics* 62(12). [doi:10.1097/00006324-198512000-00003](https://doi.org/10.1097/00006324-198512000-00003) [R]
  - What: The claim later refuted. 13 dyslexic, 10 normal and 16 "retarded" (poor) readers fixated 7 digits in sequence. Dyslexics made more regressions even in this non-reading task. The paper proposes eye movements "for the objective diagnosis of dyslexia … even … before reading age".
  - Backs: Context. This is the oculomotor-deficit hypothesis the product must not echo.
  - Limits: Small n. Not replicated (see below). Pavlidis himself (1985, *Percept Mot Skills*, [doi:10.2466/pms.1985.60.1.319](https://doi.org/10.2466/pms.1985.60.1.319)) put the conflicting results down to differences in subject selection and methods.

- **Olson, Kliegl & Davidson 1983 — Dyslexic and normal readers' eye movements.** *J Exp Psychol: Human Perception and Performance* 9(5):816–825. [doi:10.1037/0096-1523.9.5.816](https://doi.org/10.1037/0096-1523.9.5.816) [R]
  - What: Compared dyslexic and normal readers on tracking a moving point and on reading. "Contrary to previous reports, the dyslexic and normal readers did not differ in their number of saccades, percentage of regressions, or stability of fixations in the tracking task … the dyslexics' abnormal eye movements in reading must be related to differences in higher cognitive processes." Individual oculomotor differences existed in both groups and correlated across tasks.
  - Backs: "Not a vision problem". The atypical gaze appears in reading, not in plain oculomotor tasks.
  - Limits: Abstract only. English, 1980s equipment.

- **Hyönä & Olson 1995 — Eye fixation patterns among dyslexic and normal readers: effects of word length and word frequency.** *J Exp Psychol: Learning, Memory, and Cognition* 21(6):1430–1440. [doi:10.1037/0278-7393.21.6.1430](https://doi.org/10.1037/0278-7393.21.6.1430) [R]
  - What: 21 dyslexic readers and 21 *younger* typical readers (matched on reading level), reading 2 texts aloud. Long and low-frequency words got longer gaze durations, longer reinspection and more fixations. "The effects did not differ significantly for the 2 experimental groups. The results run counter to the oculomotor dysfunction hypothesis of dyslexia." Both groups' patterns "reflect their difficulties in successfully identifying words".
  - Backs: "The gaze shows where reading stalls, not a vision problem". Also an expectation that lines with long or rare words take longer for every reader, so the text design must balance them.
  - Limits: English, oral reading, small n. The reading-level match means dyslexic readers look like younger readers, which also means the pattern is not dyslexia-specific.

- **De Luca, Di Pace, Judica, Spinelli & Zoccolotti 1999 — Eye movement patterns in linguistic and non-linguistic tasks in developmental surface dyslexia.** *Neuropsychologia* 37(12). [doi:10.1016/S0028-3932(99)00038-X](https://doi.org/10.1016/S0028-3932%2899%2900038-X) [R]
  - What: Italian. 10 surface dyslexics and age-matched controls. Fixation stability and saccades to targets did not differ from controls. In reading they showed "more frequent and smaller rightward saccades as well as longer fixation times", reading words "in a fragmented way", with more fixations on longer words. Conclusion: "not associated with oculo-motor dysfunction".
  - Backs: "Not a vision problem". Fixation count rises with word length in a transparent orthography.
  - Limits: n = 10. A selected subtype.

- **Hutzler, Kronbichler, Jacobs & Wimmer 2006 — Perhaps correlational but not causal: no effect of dyslexic readers' magnocellular system on their eye movements during reading.** *Neuropsychologia* 44(4). [doi:10.1016/j.neuropsychologia.2005.06.006](https://doi.org/10.1016/j.neuropsychologia.2005.06.006) [R]
  - What: German. A consonant-string scanning task with the same visual and oculomotor demands as reading. Two experiments found "no differences in the eye movement patterns of dyslexic and control readers", and no link to magnocellular (coherent-motion) function. "Their reading difficulties therefore cannot be explained in terms of oculomotor and visuo-perceptual problems."
  - Backs: "Not a vision problem". Gaze differences appear only when the stimulus is language.
  - Limits: Abstract only. Small samples, adolescents.

- **American Academy of Pediatrics (Section on Ophthalmology, Council on Children with Disabilities), AAO, AAPOS, AACO 2009 — Joint statement: Learning disabilities, dyslexia, and vision.** *Pediatrics* 124(2):837–844. [doi:10.1542/peds.2009-1445](https://doi.org/10.1542/peds.2009-1445) [R]
  - What: Policy statement. "Most experts believe that dyslexia is a language-based disorder. Vision problems can interfere with the process of learning; however, vision problems are not the cause of primary dyslexia or learning disabilities." Eye exercises, behavioural vision therapy and tinted filters or lenses "are not endorsed and should not be recommended."
  - Backs: The "not a vision problem" product line. It also backs not suggesting coloured overlays or eye exercises anywhere in the app.
  - Limits: A consensus statement, not new data. Optometry groups contested it (Lack 2010, *Optometry*, [doi:10.1016/j.optm.2009.11.007](https://doi.org/10.1016/j.optm.2009.11.007)).

- **Handler, Fierson et al. 2011 — Learning disabilities, dyslexia, and vision (joint technical report).** *Pediatrics* 127(3):e818–e856. [doi:10.1542/peds.2010-3670](https://doi.org/10.1542/peds.2010-3670) [R]
  - What: The joint technical report behind the 2009 statement (same four organisations). "Children with dyslexia or related learning disabilities have the same visual function and ocular health as children without such conditions. Currently, there is inadequate scientific evidence to support the view that subtle eye or visual problems cause or increase the severity of learning disabilities." It lists "ocular pursuit-and-tracking exercises", vision therapy, prisms and coloured lenses as unsupported.
  - Backs: "Not a vision problem". Also a wording rule: never imply the app trains or fixes eye tracking.
  - Limits: This is a technical report, not a "2011 reaffirmation" (see Corrections).

- **Martinez-Perez, Oliveira & Baltazar 2026 — Visual and oculomotor function in developmental dyslexia: a systematic review and meta-analysis.** *Ophthalmic & Physiological Optics* (as indexed). [doi:10.1007/s44402-026-00044-0](https://doi.org/10.1007/s44402-026-00044-0), [PMC13369651](https://pmc.ncbi.nlm.nih.gov/articles/PMC13369651/) [TC]
  - What: 26 case-control studies with 8–124 participants per group (PROSPERO CRD420251119429; MINORS and GRADE). Dyslexic readers had more near exophoria (MD 0.84 prism dioptres, 95% CI 0.22–1.46) and smaller near fusional vergence ranges (negative −6.42, positive −6.72 Δ). "Oculomotor differences included a higher number of fixations, longer fixation duration, more regressions and reduced saccade amplitude." The authors note it is debated "whether they are a consequence or a contributing factor", and that anomalies, "even if not the primary cause of dyslexia, may worsen reading difficulties".
  - Backs: The honest-limits text. Vision differences exist at group level but are small and not shown to be causal. If someone asks about vision, the right action is a normal eye exam, not the app.
  - Limits: Observational, heterogeneous, mostly small studies. The authors include optometry practitioners. It does not overturn the causal conclusion of section 2, but the product should not say "vision plays no role at all".

- **Nilsson Benfatto et al. 2016 (background section)** — see section 5. The same Kronoberg cohort had an ophthalmological exam (Ygge et al. 1993). The authors report that "while some minor differences were reported … these differences most likely reflected secondary effects of the cognitive difficulties … rather than inherent visual or oculomotor deficits", and that their approach "is not driven by the assumption that dyslexia is caused by an intrinsic deficit in visual perception or oculomotor control." [TC]

## 3. Transparent and intermediate orthographies: dyslexia as slowness

- **Wimmer 1993 — Characteristics of developmental dyslexia in a regular writing system.** *Applied Psycholinguistics* 14(1):1–33. [Cambridge page](https://cambridge.org/core/journals/applied-psycholinguistics/article/characteristics-of-developmental-dyslexia-in-a-regular-writing-system/F5A225C9A1FEBA1B1DAE0E7E490C9540) [R]
  - What: German dyslexic children in grades 2–4, with age and reading-level controls. They read "much more slowly" on text, words and nonwords, but with relatively high accuracy; nonword errors were close to the target. Rapid naming showed the largest deficit (4th-grade dyslexics slower than 2nd-grade controls), and rapid numeral naming best predicted reading-speed differences.
  - Backs: Showing reading time as a first-class measure. Never using error counts as the main signal in a transparent orthography.
  - Limits: Abstract only. German, not Portuguese.

- **Ziegler, Perry, Ma-Wyatt, Ladner & Schulte-Körne 2003 — Developmental dyslexia in different languages: language-specific or universal?** *J Exp Child Psychol* 86(3). [doi:10.1016/S0022-0965(03)00139-5](https://doi.org/10.1016/S0022-0965%2803%2900139-5) [R]
  - What: German and English children (n = 149). In both languages dyslexics showed "a reading speed deficit, a nonword reading deficit … and an extremely slow and serial phonological decoding mechanism"; "similarities … are far bigger than their differences."
  - Backs: Slowness and serial decoding (many fixations on long words) are universal markers, so time and fixation count carry over to Portuguese.
  - Limits: Abstract only. No eye tracking.

- **Landerl et al. 2013 — Predictors of developmental dyslexia in European orthographies with varying complexity.** *J Child Psychol Psychiatry* 54(6). [doi:10.1111/jcpp.12029](https://doi.org/10.1111/jcpp.12029) [R]
  - What: 1,138 control and 1,114 dyslexic children, six languages (Finnish, Hungarian, German, Dutch, French, English). Phoneme deletion and RAN were the strongest predictors. "More participants were classified correctly when orthography was more complex."
  - Backs: Classification is harder in shallower orthographies, a further reason not to promise detection in Portuguese.
  - Limits: No Portuguese. No eye tracking.

- **Seymour, Aro & Erskine 2003 — Foundation literacy acquisition in European orthographies.** *British Journal of Psychology* 94(2):143–174. [doi:10.1348/000712603321661859](https://doi.org/10.1348/000712603321661859) [R]; plus **Seymour 2005 — Early reading development in European orthographies**, ch. 16 in Snowling & Hulme (eds), *The Science of Reading: A Handbook*, pp. 296–315 ([PDF](https://sites.pitt.edu/~perfetti/PDF/Seymour.pdf)) [TC]
  - What: Letter knowledge and word and nonword reading at the end of grade 1 across 13 orthographies. Most reach accurate, fluent foundation reading in year 1; the exceptions are "French, Portuguese, Danish, and, particularly, English". The chapter's 2×2 grid places **Portuguese as a simple-syllable, deep orthography** (with French), ranked third of four groups. Familiar-word accuracy was "substantially lower in Portuguese, French, and Danish (approx 75% correct)", there was "evidence of dysfluency in Portuguese", and the normal range extended "down to 40–50% in Portuguese and French".
  - Backs: Portuguese is intermediate, so expect both slowness *and* some decoding errors. The variability among typical young Portuguese readers is large, so age norms from shallow orthographies (Finnish, Italian) do not transfer.
  - Limits: The data are from European Portuguese grade 1 children. Brazilian Portuguese orthography is similar but its phonology differs; no Brazilian data.

- **De Luca, Borrelli, Judica, Spinelli & Zoccolotti 2002 — Reading words and pseudowords: an eye movement study of developmental dyslexia.** *Brain and Language* 80(3). [doi:10.1006/brln.2001.2637](https://doi.org/10.1006/brln.2001.2637) [R]
  - What: Italian, 12 dyslexic children and 10 controls. In controls, saccade amplitude grew with word length at a constant saccade count. In dyslexics, "the number of saccades depended on stimulus length … while saccade amplitude remained small and constant": sequential, sublexical scanning.
  - Backs: Fixation count per line as the main gaze measure in a transparent orthography. Lines with longer words should take more fixations for everyone, more so for slow decoders.
  - Limits: Word lists, not text. Small n.

- **Hutzler & Wimmer 2004 — Eye movements of dyslexic children when reading in a regular orthography.** *Brain and Language* 89(1). [doi:10.1016/S0093-934X(03)00401-2](https://doi.org/10.1016/S0093-934X%2803%2900401-2) [R]
  - What: 11 German dyslexic boys (about 13 years old) and age-matched controls, reading text and pseudoword lists. Dyslexics showed "more and much longer fixations, but relatively few regressions". Longer words increased fixations more for dyslexic readers. Regressions are rarer than in English findings "presumably due to the higher regularity of German".
  - Backs: Do **not** make regressions a headline measure for Portuguese. Fixation count and duration (and time) are the informative ones, which is lucky since webcam accuracy cannot resolve regressions anyway.
  - Limits: n = 11, adolescents, lab tracker.

## 4. Developmental changes in children's reading eye movements

- **Rayner 1986 — Eye movements and the perceptual span in beginning and skilled readers.** *J Exp Child Psychol* 41(2). [doi:10.1016/0022-0965(86)90037-8](https://doi.org/10.1016/0022-0965%2886%2990037-8) [R]
  - What: Grades 2, 4, 6 and adults, moving-window paradigm. The beginners' perceptual span extends "about 11 character spaces to the right of fixation"; skilled readers' span 14–15. The span varies with text difficulty and "does not cause beginning readers' slow reading rates."
  - Backs: Children's slower reading is processing, not visual span, which matches the product framing.
  - Limits: English, abstract only.

- **Huestegge, Radach, Corbic & Huestegge 2009 — Oculomotor and linguistic determinants of reading development: a longitudinal study.** *Vision Research* 49(24):2948–2959. [doi:10.1016/j.visres.2009.09.012](https://doi.org/10.1016/j.visres.2009.09.012) ([author PDF](https://www.psychologie.uni-wuerzburg.de/fileadmin/06020330/Methoden/Publikationen/huestegge_VisRes_09.pdf)) [TC]
  - What: German, n = 21 children tested at the end of grade 2 and again at the end of grade 4, oral sentence reading. Mean fixations per sentence fell from 35.92 (SD 12.55) to 27.17 (SD 8.76). Mean fixation duration fell from 358 ms (SD 56) to 297 ms (SD 58). There was "a 36% increase of reading efficiency", and the word-length and frequency effects shrank. "Linguistic rather than oculomotor skills determined the development of reading abilities."
  - Backs: The size of normal change in 2 school years is large (about 60 ms per fixation, about 25% fewer fixations). Any comparison must be within an age or grade band, or within the same child over time.
  - Limits: n = 21, oral reading, sentences.

- **Vorstius, Radach & Lonigan 2014 — Eye movements in developing readers: a comparison of silent and oral sentence reading.** *Visual Cognition* 22(3–4). [doi:10.1080/13506285.2014.881445](https://doi.org/10.1080/13506285.2014.881445) ([author PDF](https://www.allgemeinepsychologie.uni-wuppertal.de/fileadmin/psychologie/allgemeinepsychologie/Artikel/Artikel_Radach/Vorstius_Radach_Lonigan_Silent_Oral_Readig_VC_2014_01.pdf)) [TC]
  - What: US English, analysed N = 596 (grades 1–5, mean ages 7;0 to 10;10), EyeLink 1000 at 500 Hz. Table 2, initial fixation duration in silent reading by grade 1→5: 333, 289, 282, 256, 265 ms; aloud: 348, 309, 300, 278, 284 ms. Refixation time in silent reading: 209, 128, 92, 65, 69 ms. Oral reading had "more and prolonged fixations … less inter-word regressions and attenuated effects of word frequency". Weaker comprehenders were slower, especially aloud.
  - Backs: Concrete reference ranges for how much "normal" moves between 7 and 11 years. Reading mode must be fixed and recorded, since aloud and silent are not comparable.
  - Limits: English; sentences not text; lab tracker. Cross-sectional.

- **Kim, Little, Petscher & Vorstius 2022 — Developmental trajectories of eye movements in oral and silent reading for beginning readers: a longitudinal investigation.** *Scientific Reports* 12. [doi:10.1038/s41598-022-23420-5](https://doi.org/10.1038/s41598-022-23420-5) [R]
  - What: 363 US children followed from grade 1 to grade 3. Temporal measures fell quickly and tapered off by the end of grade 3; most measures had nonlinear growth. "The majority of variance in eye movements was attributable to individual differences."
  - Backs: Variation between children is large, so per-person comparisons (same child, repeated sessions) are more defensible than one-off norms.
  - Limits: English, abstract only.

- **Blythe 2014 — Developmental changes in eye movements and visual information encoding associated with learning to read.** *Current Directions in Psychological Science* 23(3):201–207. [doi:10.1177/0963721414530145](https://doi.org/10.1177/0963721414530145) [R]
  - What: Review and position piece. "Insufficient eye-movement research has been conducted with children to allow a more thorough understanding of the developmental trajectory"; both cognitive processing and eye-movement behaviour change.
  - Backs: Honest-limits text: child norms are thin, especially outside English and German.
  - Limits: Abstract only (via Crossref). Blythe & Joseph 2011, "Children's eye movements during reading" (*Oxford Handbook of Eye Movements*, [doi:10.1093/oxfordhb/9780199539789.013.0036](https://doi.org/10.1093/oxfordhb/9780199539789.013.0036)), was confirmed only as a title record, so its content is not cited.

## 5. Machine-learning classification from eye movements

- **Rello & Ballesteros 2015 — Detecting readers with dyslexia using machine learning with eye tracking measures.** *Proceedings of the 12th Web for All Conference (W4A '15)*, ACM. [doi:10.1145/2745555.2746644](https://doi.org/10.1145/2745555.2746644) [R — record only; numbers from secondary full texts]
  - What: Spanish, 97 participants (48 dyslexic), aged 11–54 (per Raatikainen 2021; Dutta 2026 gives "48 DD and 49 controls"), Tobii 1750. Polynomial SVM, 10-fold CV, **80.18%** accuracy, using reading time, mean fixation time and age (per Raatikainen 2021). Dutta 2026 codes it "subject-wise fold grouping; NEV".
  - Backs: The earliest benchmark, and its top features are reading time and age, not fine gaze structure.
  - Limits: Abstract not accessible (publisher elided it). Wide age range mixes adults and children.

- **Nilsson Benfatto, Öqvist Seimyr, Ygge, Pansell, Rydberg & Jacobson 2016 — Screening for dyslexia using eye tracking during reading.** *PLoS One* 11(12):e0165508. [doi:10.1371/journal.pone.0165508](https://doi.org/10.1371/journal.pone.0165508) [TC]
  - What: Swedish Kronoberg cohort (2,165 second-graders screened in 1989). 97 high-risk (HR: lowest 5th percentile on two word-decoding tests plus a teacher report) and 88 low-risk (LR) children. Recorded in grade 3 (ages 9–10) with Ober-2 infrared goggles at 100 Hz, reading a short passage silently. SVM-RFE with 168 features, 10-fold stratified CV repeated 100×, feature selection inside each training fold. Best: **95.6% ± 4.5%** (sens 95.5%, spec 95.7%) with 48 features. Random feature selection gave 95.3%.
  - Backs: The canonical benchmark. One recording per child, so the split is by person.
  - Limits: HR/LR labels are screening extremes (bottom 5% vs average-or-above), not diagnoses, and the middle of the distribution is missing. Picking the best feature count across the CV curve is mildly optimistic. 1989 hardware. Not externally validated.

- **Nerušil, Polec, Škunda & Kačur 2021 — Eye tracking based dyslexia detection using a holistic approach.** *Scientific Reports* 11:15687. [doi:10.1038/s41598-021-95275-1](https://doi.org/10.1038/s41598-021-95275-1), [PMC8333039](https://pmc.ncbi.nlm.nih.gov/articles/PMC8333039/) [TC]
  - What: The Benfatto data (185 children: 97 HR, 88 LR, ages 9–10). CNN on the magnitude spectrum of time-interpolated gaze signals reached **96.6% ± 2.9%** (TNR 95.4, TPR 97.8). Evaluation used 100 test folds of 16 children (8 HR, 8 LR) with up to 50% overlap between folds. **Verified:** "it is possible to find a single threshold providing very high accuracy of **95.67%**" from a "histogram of reading times". "The reading time is predominant and provides by itself a high accuracy, i.e. 95.67%." Zero-padded time signals (which keep reading time) got 95.2–95.9%. Time-interpolated signals "stripped off any time related information" dropped to **73.5% ± 10.8**.
  - Backs: Show total reading time beside every gaze measure. In this dataset gaze adds about 1 point over time alone, and gaze without time does much worse.
  - Limits: The 95.67% threshold seems to be found on the whole dataset; the paper does not say it was cross-validated, so it is optimistic. The HR/LR extremes inflate everything. Overlapping folds, one dataset.

- **Smyrnakis et al. 2017 — RADAR: a novel fast-screening method for reading difficulties with special focus on dyslexia.** *PLoS One* 12(8):e0182597. [doi:10.1371/journal.pone.0182597](https://doi.org/10.1371/journal.pone.0182597) [TC]
  - What: Greek, 69 children (8.5–12.5 years; 32 officially diagnosed dyslexic, 37 controls; 9 of 78 excluded for unreliable recording). Custom two-camera tracker at **60 Hz** with chin rest, silent text reading. Total Reading Score under "circular validation" (the child is left out of score construction): **94.2%** (sens 93.8%, spec 94.6%). "Without circular validation, perfect classification was achieved." A preliminary English sample is also reported.
  - Backs: Closest to low-rate hardware. It also gives the classic description: in dyslexia "fixation duration and number of fixations increase, average saccade length gets shorter and the number of regressions … increases."
  - Limits: Small n, clear-cut groups (controls clinically confirmed), chin rest. Authors are the method's developers.

- **Raatikainen, Hautala, Loberg, Kärkkäinen, Leppänen & Nieminen 2021 — Detection of developmental dyslexia with machine learning using eye movement data.** *Array* 12:100087. [doi:10.1016/j.array.2021.100087](https://doi.org/10.1016/j.array.2021.100087) ([JYX full text](https://jyx.jyu.fi/jyx/Record/jyx_123456789_77808)) [TC]
  - What: Finnish, 161 sixth-graders (from 165, mean age 12.5). The label is the bottom 10th percentile of reading fluency (30 children, 18.6%), not a diagnosis. EyeLink 1000 at 1000 Hz, internet-search reading task. RF feature selection then SVM, stratified 5-fold CV. Best: **89.7% ± 4.0%** accuracy, recall **84.8% ± 14.0%** (class-balanced SVM). They call fluency "the hallmark of dyslexia in transparent orthographies".
  - Backs: Closer to a realistic, unbalanced population. Fluency labels make clear the model is predicting slowness.
  - Limits: With an 18.6% base rate, always saying "typical" already scores 81.4%, so 89.7% is a modest gain. Recall varies a lot across folds (±14). One trial-level feature set (TR) classifies trials, not children. Whether RF feature selection ran inside the folds was not checked.

- **Vajs, Ković, Papić, Savić & Janković 2022 — Spatiotemporal eye-tracking feature set for improved recognition of dyslexic reading patterns in children.** *Sensors* 22(13):4900. [doi:10.3390/s22134900](https://doi.org/10.3390/s22134900) [TC]
  - What: Serbian (shallow), 30 children aged 7–13 (15 dyslexic, 15 controls), 13 text segments each on 13 colour configurations (378 trials), SMI RED-m at 120 Hz. **94%** with all features, using **leave-one-subject-out** CV.
  - Backs: An example of the right split (by person).
  - Limits: n = 30; the 13 trials per child give many trials but few independent people.

- **Vajs, Papić, Ković, Savić & Janković 2023 — Accessible dyslexia detection with real-time reading feedback through robust interpretable eye-tracking features.** *Brain Sciences* 13(3):405. [doi:10.3390/brainsci13030405](https://doi.org/10.3390/brainsci13030405) [TC]
  - What: The same 30 Serbian children, SMI RED-m 60 Hz, also downsampled to 30 Hz, leave-one-subject-out. Best **88.9%** at 60 Hz and **87.8%** at 30 Hz. **Total reading time as a baseline: ACC 0.738–0.796, AUROC 0.675–0.790** across four classifiers, clearly below the gaze-complexity features (0.82–0.89). 12 of 390 trials were dropped for reading time under 5 s. Processing takes about 7 ms per 1 s of reading.
  - Backs: 30 Hz loses about 1 point compared with 60 Hz, which is relevant to webcams at 15–30 samples/s. It also shows that "time dominates" is dataset-specific: here gaze beat time alone by about 9–15 points.
  - Limits: n = 30, a single site, a remote lab tracker (not a webcam). Its literature review says the cross-dataset work is a separate paper (Vajs et al. 2023, IEEE Access); see Could not verify.

- **Shalileh, Ignatov, Lopukhina & Dragoy 2023 — Identifying dyslexia in school pupils from eye movement and demographic data using artificial intelligence.** *PLoS One* 18(11):e0292047. [doi:10.1371/journal.pone.0292047](https://doi.org/10.1371/journal.pone.0292047) [TC]
  - What: Russian, **307** pupils in grades 1–6 (213 typical, 22 "at risk", 72 dyslexic), EyeLink 1000 Plus or Portable Duo at 1000 Hz, chin rest, 30 sentences read silently. Stratified 10-fold CV. Fixation data alone: best CNN F1 0.637, **ROC-AUC 0.758**. Fixations plus demographics: MLP F1 0.912, **ROC-AUC 0.983**. On an **independent, newly collected test set of 16 children** (9 typical, 7 dyslexic): ROC-AUC **0.786** (framework 1) and 0.767 ± 0.133 (framework 2). The top three features were "IQ, gender, and age". The authors call demographics "more likely to be confounders".
  - Backs: The team's numbers are verified. Gaze alone is weak, and the jump to 0.98 comes from demographics and falls apart on new children.
  - Limits: An independent test of n = 16 is tiny. Three-class labels; sentence reading.

- **Sedmidubský, Dostálová, Švaříček & Culemann 2024/2025 — ETDD70: eye-tracking dataset for classification of dyslexia using AI-based methods.** *SISAP 2024*, Springer LNCS. [doi:10.1007/978-3-031-75823-2_3](https://doi.org/10.1007/978-3-031-75823-2_3); dataset [doi:10.5281/zenodo.13332134](https://zenodo.org/records/13332134) (CC BY 4.0) [R]
  - What: Czech, 70 children aged 9–10 (35 dyslexic, 35 not), three tasks (syllable grid, meaningful text, pseudo-text), i2mc fixation detection. The abstract says the best classifier reaches "an accuracy of around 90%".
  - Backs: An open dataset the team could use offline for development (CC BY 4.0, no images of people).
  - Limits: Only the abstract was available. Split method and per-child numbers not verified (see Corrections). Lab tracker (SMI RED 250 at 250 Hz according to Dutta 2026's table for the related INSIGHT study).

- **Svaricek, Dostalova, Sedmidubsky & Cernek 2025 — INSIGHT: combining fixation visualisations and residual neural networks for dyslexia classification from eye-tracking data.** *Dyslexia* 31(1):e1801. [doi:10.1002/dys.1801](https://doi.org/10.1002/dys.1801) [TC]
  - What: Czech, 35 children aged 9–10 (13 diagnosed dyslexic, 22 controls), three reading tasks. ResNet18 on fixation images with an ensemble across tasks: **86.65%**. Cross-tested on an independent Danish dataset: **86.11%**.
  - Backs: One of the very few cross-dataset results; it lands in the mid-80s, not mid-90s.
  - Limits: n = 35. Stratified 5-fold CV for the main result.

- **Dutta, Rizvi, Shaikh & Widyan 2026 — AI-enabled eye-movement and emerging multimodal frameworks for precision dyslexia screening and reading pattern analysis (systematic review).** *Frontiers in Medicine* 13. [doi:10.3389/fmed.2026.1847464](https://doi.org/10.3389/fmed.2026.1847464), [PMC13328024](https://pmc.ncbi.nlm.nih.gov/articles/PMC13328024/) [TC]
  - What: Searches covered January 2015 to March 2026 across PubMed, Scopus, WoS and CINAHL. 23 studies included (14 ML prediction-model studies), rated with JBI, PROBAST and ROBINS-I. Accuracies were "approximately 80 to 95%", some near 99% (that one is an EOG event classifier, not dyslexia). Table 5 marks **12 of 14** ML studies "NEV" (evaluated within the original dataset only). **One** is "external validation claimed" (Bhargavi & Jothi Prabha, on the Benfatto data, rated *high* risk of inflation). **One** reports a cross-dataset test (Svaricek 2025). Five used screening proxy labels and seven clinical labels. Five are rated high risk of performance inflation and only one low (Shalileh). Text: "external validation remains limited"; results "should therefore be interpreted as screening or classification results rather than clinical diagnoses"; tools should be "adjunctive".
  - Backs: The "lab accuracies are not real-world accuracies" claim, and a reference for docs/claims.md.
  - Limits: The PROSPERO ID differs between the abstract and methods. It misses some relevant work (Vajs et al. 2023 IEEE Access cross-dataset; ETDD70). Coding looks generous to Bhargavi.

## 6. Eye tracking of reading in Portuguese-speaking children

- **Pereira, Costa & Guerreiro 2023 — Integrating cognitive factors and eye movement data in reading predictive models for children with dyslexia and ADHD-I.** *Journal of Eye Movement Research* 16(4):6. [doi:10.16910/jemr.16.4.6](https://doi.org/10.16910/jemr.16.4.6), [PMC11028017](https://pmc.ncbi.nlm.nih.gov/articles/PMC11028017/) [TC]
  - What: **European Portuguese**, Lisbon. 59 4th-graders (mean 9.08 years): 19 typical, 19 developmental dyslexia, 21 ADHD-inattentive. A 1250 Hz video tracker, silent text reading with target words varying in length (4–6 / 7–10 / 11–14 letters, criteria adapted from Hyönä & Olson) and frequency. Multinomial logistic regression: going from typical to dyslexic was predicted by backwards digit span (b = −1.331, p = 0.030) and by **fixation count on long, low-frequency words** (b = 0.107, p = 0.018). Neither predicted ADHD-I (p = 0.054 and 0.101). Dutta 2026 notes no cross-validation (81.4% correct, in-sample).
  - Backs: The only Portuguese dyslexia eye-tracking study found. In Portuguese the word-length × frequency effect on fixation count marks dyslexic reading more than ADHD-I. This supports designing the fixed text with known long and rare words per line.
  - Limits: Small groups, in-sample model, lab tracker, European not Brazilian Portuguese.

- **Vansiler, Klein & Szmoski 2024 — Eye movements in oral reading by primary-school students: the relevance of punctuation marks.** *Káñina, Revista de Artes y Letras* 48(3):1–22. [doi:10.15517/rk.v48i3.62716](https://doi.org/10.15517/rk.v48i3.62716) [TC]
  - What: **Brazilian Portuguese**, 58 5th-graders from public schools in Ponta Grossa (PR): 27 fluent and 31 poorly fluent readers, grouped by reading fluency. SMI RED 500, oral reading of three texts (simple with punctuation, complex with punctuation, simple without punctuation). Text complexity changed fixation and saccade counts in the poorly fluent group but not the fluent group. Punctuation affected the fluent group only.
  - Backs: Brazilian children's gaze is sensitive to text complexity in the weaker readers, so the fixed text's difficulty must be chosen with care and kept constant.
  - Limits: Not dyslexia; oral reading; a humanities journal; group-level only.

- **Marchezini, Claessens & Carthery-Goulart 2022 — Leitura de palavras e pseudopalavras em adultos jovens: um estudo de rastreamento ocular.** *CoDAS* 34(4). [doi:10.1590/2317-1782/20212020333](https://doi.org/10.1590/2317-1782/20212020333) [TC]
  - What: Brazilian Portuguese, 21 university students, Arrington binocular tracker at **60 Hz**, reading aloud words and pseudowords from the Anele battery. First fixation and gaze duration were shorter for words than pseudowords; gaze duration was shorter for short and high-frequency words; regularity had no main effect. Short pseudowords were refixated 38.49% of the time vs 20.95% for short words.
  - Backs: Length and frequency effects hold in Brazilian Portuguese even at 60 Hz. The authors call it a "proof of concept".
  - Limits: Adults, not children; isolated words; small n.

- **Gap.** No peer-reviewed eye-tracking study of *Brazilian* children with dyslexia reading text was found. Several Brazilian theses exist (USP, UNIFESP, UFMG, UFPA), but none were verified (see below). The product cannot cite Brazilian child norms.

## 7. Specificity: what else produces the same pattern

- **Caldani, Acquaviva, Moscoso, Peyre, Delorme & Bucci 2022 — Reading performance in children with ADHD: an eye-tracking study.** *Annals of Dyslexia* 72. [doi:10.1007/s11881-022-00269-x](https://doi.org/10.1007/s11881-022-00269-x) [R]
  - What: French, 96 children in 4 IQ- and age-matched groups of 24: dyslexia, ADHD, ADHD + dyslexia, typical. Fixation duration, total reading time and forward and backward saccade counts were similar in dyslexia and ADHD + dyslexia, and differed from ADHD-only and typical. ADHD-only reading gaze resembled typical readers.
  - Backs: The atypical reading gaze follows the reading difficulty, not attention per se. Total reading time again moves together with the gaze measures.
  - Limits: Abstract only; small groups.

- **El Hmimdi & Kapoula 2025 — Distinguishing dyslexia, attention deficit, and learning disorders: insights from AI and eye movements.** *Bioengineering* 12(7):737. [doi:10.3390/bioengineering12070737](https://doi.org/10.3390/bioengineering12070737) [TC]
  - What: Clinical data from 20 European centres. Children carried a single clinical annotation: dyslexia (189 saccade / 223 vergence recordings), school-learning disorder (118 / 174) or attention deficit (77 / 92), median age 10–12. **There were no typical controls.** **The tasks were saccade and vergence tests to LED targets (REMOBI + Pupil Core), not reading.** The split was by patient. Dyslexia vs the rest, SVM: F1 61.54%, sens 67.40%, **spec 36.49%** (saccades); F1 64.3%, sens 75.41%, **spec 33.33%** (vergence). Models with higher specificity had lower sensitivity (e.g., RF on vergence: sens 31.89%, spec 75.28%).
  - Backs: Against clinic-referred children, eye-movement models barely separate dyslexia from other difficulties.
  - Limits: Not reading gaze. The proprietary REMOBI/AIDEAL system belongs to the senior author's company and is patented. The authors read their result more positively ("dyslexia is a distinct case") than the numbers support.

- **Less skilled and beginning readers.** Rayner 2009 (above, [TC]): the same longer-fixation, shorter-saccade, more-regression pattern appears in beginning readers, in "less skilled readers (Ashby, Rayner, & Clifton, 2005)", with harder text and with harder fonts. Hyönä & Olson 1995 (above, [R]): dyslexic readers' word-level effects match those of *younger, reading-level-matched* typical readers.
  - Backs: Gaze measures reflect current reading skill and text difficulty. They cannot separate dyslexia from low instruction, little exposure to print, a language not the child's own, or low vocabulary. No peer-reviewed eye-tracking study isolating low vocabulary or low instruction was verified in this search.

## Could not verify

- **Rayner 1985 — "The role of eye movements in learning to read and reading disability"**, *Remedial and Special Education* 6(6):53–60. Seen only as a reference in other works; no abstract or full text opened.
- **Vajs, Kvaščev, Papić & Janković 2023 — "Eye-tracking image encoding: autoencoders for the crossing of language boundaries in developmental dyslexia detection"**, *IEEE Access* 11:3024–3033, [doi:10.1109/ACCESS.2023.3234438](https://doi.org/10.1109/ACCESS.2023.3234438). Publisher and DOAJ pages refused the fetch. The cross-dataset numbers (85.6% and 82.9%, trained on one of the Serbian and Swedish datasets and tested on the other) come only from the description in Vajs et al. 2023 *Brain Sciences* (read in full). That source does not say clearly which direction gave which number.
- **ETDD70 per-child figures 82.6% (sens 80.6 / spec 84.6).** Not found in the SISAP abstract ("around 90%"), the Zenodo record or the university pages. The full paper was paywalled.
- **Blythe & Joseph 2011** chapter content (title record only).
- **Nilsson Benfatto follow-ups** (for example Lexplore-related validation). None peer-reviewed were found or opened.
- **Akshar Mitra (2025)**, the per-record split claim in the team's notes. Not checked in this pass.
- **Brazilian theses** on eye movements and dyslexia (USP: De Lucca 2021; UNIFESP: Gonçalves 2019; UFMG: Vilhena 2021; UFPA prosody thesis). Seen only in search results, not opened, and not peer-reviewed.
- **Rello & Ballesteros 2015 abstract.** The ACM page refused the fetch and the publisher elides the abstract in indexes. Its numbers above come from two full texts that cite it.
- **Whether the 2009 AAP joint statement was formally reaffirmed** (and when). Not checked on the AAP policy site, which refused the fetch.

## Corrections to the team's existing notes

1. **"Time-only = 95.67% vs full CNN 96.6% (Nerušil 2021)": correct, with two qualifiers.** The 95.67% is a single reading-time threshold that the paper says "it is possible to find". No cross-validation is described, so it is an optimistic, in-sample figure. The labels are screening extremes (bottom 5% decoders vs average-or-above readers), not diagnoses. Also add the other half: gaze signals with timing removed scored only 73.5%. Keep "show total reading time beside every gaze measure", but don't generalise "gaze is largely redundant with reading time" to every dataset. In Vajs et al. 2023 (Serbian, 30 children, leave-one-subject-out), total reading time alone scored only 73.8–79.6% while gaze features reached 88.9%.
2. **"Only 2/14 ML studies externally validated (Dutta 2026 review)": roughly right, but the review never says "2/14".** Its Table 5 codes 12/14 as "NEV" (within-dataset only). One study has "external validation claimed" (Bhargavi & Jothi Prabha on the Benfatto data, which the reviewers themselves rate *high* risk of inflation). One more reports a cross-dataset test (Svaricek et al. 2025, Czech→Danish, 86.11%). The text only says external validation "remains limited". Suggested wording: "In a 2026 systematic review, 12 of 14 ML studies were tested only on their own data. Of the other two, one external validation is rated high risk and one is a cross-dataset test."
3. **"vs other complaints (no typical controls): specificity ~33–36% (El Hmimdi & Kapoula 2025)": numbers verified (36.49% saccades, 33.33% vergence, SVM).** But the tasks are **saccade and vergence tests to LED targets, not reading**. The notes put it next to "reading gaze", which misleads. Also say this is the model with the best F1; other models traded the other way (spec up to 75%, sensitivity about 32%).
4. **"Cross-dataset Serbian↔Swedish 82.9–85.6% (Vajs 2023)":** this is the *IEEE Access* 2023 paper (Vajs, Kvaščev, Papić, Janković), not the *Brain Sciences* 2023 paper, which is the one with the 60 vs 30 Hz result. The primary source was not opened (see Could not verify).
5. **"Vajs: 60→30 Hz cost ~1 pt": verified** (88.9% → 87.8%, *Brain Sciences* 2023).
6. **"n=307 Russian lab study: gaze-only AUC 0.758, combined 0.983 → 0.786 on independent test": verified** (Shalileh et al. 2023, *PLoS One*). Add two facts. The "independent test" is only **16 children** (9 typical, 7 dyslexic). The combined model's top three features are **IQ, gender and age**, which the authors call likely confounders.
7. **"ETDD70 82.6% (sens 80.6 / spec 84.6)": not verified.** The ETDD70 paper's abstract says "around 90%". Find the source of 82.6% or drop it.
8. **"AAP/AAO/AAPOS joint statement 2009 and 2011 reaffirmation":** the 2011 *Pediatrics* paper (Handler & Fierson, 127(3):e818) is the **joint technical report** behind the statement, not a reaffirmation. Both include a fourth body, the American Association of Certified Orthoptists. Cite as "AAP, AAO, AAPOS and AACO joint statement (2009) and technical report (2011)".
9. **"Caldani 2022: ADHD-only looks typical in reading gaze": verified** (n = 96, 24 per group). Note the same study found total reading time behaves like the gaze measures.
10. **Regressions.** If any note treats regressions as a key dyslexia marker, that holds for English. In German, dyslexic readers made "relatively few regressions" (Hutzler & Wimmer 2004). Regressions are also below webcam resolution. Prefer fixation count, mean fixation duration and time per line.
11. **"Not a vision problem" needs a caveat.** A 2026 meta-analysis (Martinez-Perez et al., 26 studies) reports small group-level binocular and vergence differences in dyslexia. They are described as possible added effort, not as a cause. Phrase it as "the gaze differences reflect where reading is hard, not an eye defect". Avoid "vision has nothing to do with it".
