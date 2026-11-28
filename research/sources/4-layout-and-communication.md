# Reading-screen layout and communicating results

**Bottom line.** The evidence clearly supports three of the team's rules: an ordinary font rather than a "dyslexia font" (a 2026 meta-analysis of 15 studies found g = -0.04), no coloured overlays or lenses (two systematic reviews and the AAP/AAO joint statement), and one fixed layout for every reader. The rules on size and spacing are only partly supported. **Large text is supported but "24pt" is arbitrary.** The best on-screen evidence (Rello et al. 2013 and 2016) found readability levelled off at **18 pt, which the authors equate to 24 px**. CSS 24pt is 32 px, so the team should say which unit it means. Larger print does help the youngest readers (Hughes & Wilkins 2000; Wilkins et al. 2009; Katzir et al. 2013, grade 2), but Katzir also found a *smaller* font raised grade-5 comprehension. **"Wide line spacing" has no readability evidence behind it.** Line spacing had no effect on fixation duration in readers with dyslexia (Rello 2013) or without (Rello 2016). In children it had no effect on comprehension (Katzir 2013). Very wide spacing (1.8) was rated *worse* for comprehension by adults (Rello 2016). The team should justify the 3 cm line gap by what the webcam needs to tell lines apart (the prototype could not separate lines by gaze height at 66 px), not as a reading aid. **Extra letter spacing is not a safe add-on.** Zorzi 2012 reported a benefit, but the replications are mixed or null (Łuniewska 2022, Galliussi 2020, Korinth 2020). Wider letter spacing *without* wider word spacing slowed reading in both groups (Galliussi 2020), so keep the font's default letter spacing. **Short lines** have support only for some struggling readers (Schneps 2013); strong decoders read faster on normal paper layout. "3–5 lines per screen" has no direct evidence either way; it is a measurement choice. **Cream vs white:** warm tints (peach, orange, yellow) beat cool ones about equally for readers with and without dyslexia, but white was never tested (Rello & Bigham 2017). So "white or cream" is fine, and the result is not specific to dyslexia. **On communication**, the evidence supports describing what happened during the reading rather than labelling the reader. The "dyslexia" label lowers teachers' confidence that they can help (Gibbs & Elliott 2015) and lowers the expectations of children, parents and teachers (Knight 2021). Screeners carry many false positives unless they are gated and backed by progress monitoring (Compton 2010; Edwards 2022). Being placed in intervention near a cut-off produced a small *negative* effect in grade 1 (Balu 2015). Health-communication research favours absolute numbers and natural frequencies, giving a "typical range" or action threshold for context, and saying plainly how uncertain a result is.

Tags: [TC] = I read the full text (publisher, PMC/Europe PMC full text, or an author PDF). [R] = I read only the abstract or official record (Europe PMC, Crossref or Semantic Scholar metadata, publisher landing page, official report page or author slides). Publisher sites (ACM, Wiley, Springer, PNAS, ScienceDirect) and PubMed blocked automated fetches, so many abstracts were read from Europe PMC or Crossref records of the same DOI.

Note on language: none of the typography studies used Brazilian Portuguese. Studies in transparent orthographies (Italian: Zorzi, Galliussi; Spanish: Rello; Dutch: Kuster; Polish: Łuniewska) are the closest analogues.

## A1. Font type and size

- **Rello & Baeza-Yates 2013 — Good fonts for dyslexia.** *ASSETS '13, ACM.* [link](https://doi.org/10.1145/2513383.2513447) (author PDF read: [umich copy](https://dyslexiahelp.umich.edu/wp-content/uploads/2014/02/good_fonts_for_dyslexia_study.pdf)) [TC]
  - What: within-subject eye-tracking study. 48 Spanish speakers with a clinically confirmed dyslexia diagnosis, aged 11–50 (mean 20.96); 46 recordings were valid. 12 fonts, 60-word texts, 14 pt, left-justified, at most 70 characters per line, black on white. Font type affected reading time (χ²(11) = 31.55, p < 0.001) and fixation duration (χ²(11) = 93.63, p < 0.001). Arial Italic was worst. Courier had the shortest fixations. OpenDyslexic gave no advantage. 16 of 66 pairwise comparisons were significant.
  - Backs: "ordinary font, no dyslexia font". Use a plain sans-serif (Helvetica/Arial/Verdana-like) and no italics.
  - Limits: wide adult age range, Spanish, a single 14 pt size. Sans-serif vs serif and monospace effects were small in absolute terms.

- **Rello, Pielot, Marcos & Carlini 2013 — Size matters (spacing not): 18 points for a dyslexic-friendly Wikipedia.** *W4A '13, ACM.* [link](https://doi.org/10.1145/2461121.2461125) [R]
  - What: 28 participants with dyslexia read Wikipedia pages at six font sizes (10–26 pt) and four line spacings. Font size significantly affected readability and comprehension; line spacing did not. The authors recommend 18 pt.
  - Backs: large text. Contradicts "wide line spacing helps readers with dyslexia".
  - Limits: abstract only (via Semantic Scholar record); small n; adults; Spanish; the pt/px conversion depends on the setup.

- **Rello, Pielot & Marcos 2016 — Make it big! The effect of font size and line spacing on online readability.** *CHI '16, ACM.* [link](https://doi.org/10.1145/2858036.2858204) (read via the authors' slides: [slides](https://www.slideshare.net/slideshow/make-it-big-the-effect-of-font-size-and-line-spacing-on-online-readability-62004998/62004998)) [R]
  - What: 104 readers without dyslexia, aged 14–54 (mean 30.2), eye-tracked. Font sizes 10/12/14/18/22/26 pt (within subjects) and line spacing 0.8/1.0/1.4/1.8 (between groups). Font size had a large effect on fixation duration (F(5,445) = 66.8, p < .001, η² = 0.159): 18, 22 and 26 pt were best, and 10–14 pt were worse than every larger size. Subjective readability peaked at 18 pt. Line spacing had no effect on fixation duration (F(3,89) = 0.064, p = .978). Spacing 0.8 lowered comprehension, and 1.8 was rated lower than 1.0 for subjective comprehension (p = .022). The authors recommend 18 pt (= 24 px) and line spacing 1.0–1.4.
  - Backs: large text (at least 18 pt / 24 px). Contradicts "wide line gap" as a readability measure.
  - Limits: the numbers come from the authors' slides, not the paper; adult readers without dyslexia; 2016-era screens at 1024×768.

- **Wery & Diliberto 2017 — The effect of a specialized dyslexia font, OpenDyslexic, on reading rate and accuracy.** *Annals of Dyslexia 67(2):114–127.* [link](https://doi.org/10.1007/s11881-016-0127-1) [TC]
  - What: single-subject alternating-treatment design. 12 US students with dyslexia, aged 9;0–12;8, grades 3–6. Arial 12 pt, TNR 12 pt and OpenDyslexic 10 pt were sized to equal letter size. Letter naming, word reading and nonsense-word reading. All improvement-rate differences favoured the standard fonts over OpenDyslexic (fluency IRD -49.65% to -88.65%). No student preferred OpenDyslexic.
  - Backs: no "dyslexia fonts".
  - Limits: n = 12, one specialist school, comprehension not measured.

- **Kuster, van Weerdenburg, Gompel & Bosman 2018 — Dyslexie font does not benefit reading in children with or without dyslexia.** *Annals of Dyslexia 68(1):25–42.* [link](https://doi.org/10.1007/s11881-017-0154-6) [TC]
  - What: Dutch children. Experiment 1: 170 children with dyslexia aged 7;4–12;4 read text in Arial 13 pt vs Dyslexie 12 pt. Font had no effect on time or errors (F < 1); repeating the text did (F(1,167) = 33.86). Experiment 2: 102 children with dyslexia and 45 without read word lists in Dyslexie, Arial and TNR. Font had no effect (F(2,274) = 1.22, p = .30). Only 11.6% preferred Dyslexie, and preference did not predict performance.
  - Backs: no "dyslexia fonts". Also shows that preference is a poor guide.
  - Limits: horizontal spacing was not equated across fonts, which the authors acknowledge.

- **Marinus, Mostard, Segers, Schubert, Madelaine & Wheldall 2016 — A special font for people with dyslexia: does it work and, if so, why?** *Dyslexia 22(3):233–244.* [link](https://doi.org/10.1002/dys.1527) [R]
  - What: 39 low-progress readers of English read four texts matched for x-height. They read about 7% more words per minute in Dyslexie than in standard Arial, but the difference disappeared when Arial's letter and word spacing matched Dyslexie's.
  - Backs: no "dyslexia fonts". Any benefit comes from spacing, not letter shapes.
  - Limits: small n; the abstract does not give ages.

- **Joseph & Powell 2022 — Does a specialist typeface affect how fluently children with and without dyslexia process letters, words, and passages?** *Dyslexia 28(4):448–470.* [link](https://doi.org/10.1002/dys.1727) [R]
  - What: 71 UK children aged 8–12 (37 with dyslexia). Dyslexie vs Calibri with spacing held constant. Word and passage reading did not differ; only rapid letter naming was faster in Dyslexie.
  - Backs: no "dyslexia fonts" for reading connected text.
  - Limits: abstract only.

- **Azzarello, Paek, Hodge, Jameson & Lewis 2026 — Does font improve reading in dyslexic children? Meta-analysis of dyslexia-friendly fonts.** *Annals of Dyslexia.* [link](https://doi.org/10.1007/s11881-026-00389-8) (accepted manuscript read: [Strathprints](https://strathprints.strath.ac.uk/97732/1/Azzarello-etal-AD-2026-Does-font-improve-reading-in-dyslexic-children-meta-analysis.pdf)) [TC]
  - What: random-effects meta-analysis of 15 studies (91 effect sizes, N = 688). Pooled g = -0.04, 95% CI [-0.15, 0.07], p = 0.5. No moderator was significant, including diagnostic status.
  - Backs: no "dyslexia fonts". This is the strongest single citation for the rule.
  - Limits: accepted manuscript, not the typeset version; studies are heterogeneous and small.

- **Wilkins, Cleave, Grayson & Wilson 2009 — Typography for children may be inappropriately designed.** *Journal of Research in Reading 32(4):402–412.* [link](https://doi.org/10.1111/j.1467-9817.2009.01402.x) [R]
  - What: four studies with children aged 7–9. Sentences in a larger Arial were verified about 9% faster than in a smaller size. Reading age on the Salford test averaged 4 months higher when the font stayed at the larger starting size. Verdana was read and searched faster than the "child" font Sassoon Primary.
  - Backs: large ordinary font for young readers, and no special "children's" or "dyslexia" font. It also matters for measurement: text size changes the measured reading level.
  - Limits: abstract only (Crossref record); the exact sizes are not given there.

- **Hughes & Wilkins 2000 — Typography in children's reading schemes may be suboptimal: evidence from measures of reading rate.** *Journal of Research in Reading 23(3):314–324.* [link](https://doi.org/10.1111/1467-9817.00126) [R]
  - What: 120 children read passages set in the typography of two reading schemes. Children aged 5–7 read more slowly as text got smaller; children aged 8–11 were unaffected by size. Children of all ages made more errors on smaller text. The authors note that no child would be disadvantaged by larger text.
  - Backs: large font as one layout for everyone aged 6 and up (larger text does no harm to older readers).
  - Limits: print, not screen; abstract only.

- **Hughes & Wilkins 2002 — Reading at a distance: implications for the design of text in children's big books.** *British Journal of Educational Psychology 72(2):213–226.* [link](https://doi.org/10.1348/000709902158856) [R]
  - What: visual acuity measured in 200 children aged 6–12, with reading tests in 66 of them, at 3 m. Larger word spacing and letter size improved performance. For a given letter density, more spacing helped more than larger letters.
  - Backs: generous word spacing and large print for young readers.
  - Limits: reading at a distance (3 m), not a laptop screen.

- **O'Brien, Mansfield & Legge 2005 — The effect of print size on reading speed in dyslexia.** *Journal of Research in Reading 28(3):332–349.* [link](https://doi.org/10.1111/j.1467-9817.2005.00273.x) [R]
  - What: reading speed across 12 print sizes in children with dyslexia aged 7–10 and reading-matched typical readers aged 6–8. Children with dyslexia had a *higher critical print size*: their reading speed falls off at sizes where typical readers are still at full speed.
  - Backs: the strongest mechanistic reason to set text well above typical sizes for a mixed group. One fixed large size keeps everyone above their critical print size.
  - Limits: abstract only. I could not open the full text to quote the critical-size values.

- **Katzir, Hershko & Halamish 2013 — The effect of font size on reading comprehension on second and fifth grade children: bigger is not always better.** *PLoS ONE 8(9):e74061.* [link](https://doi.org/10.1371/journal.pone.0074061) [TC]
  - What: Israeli children, 45 per experiment (the abstract says 100 in total). Grade 2 (mean age 7.5; baseline 20 pt, 4.2-inch lines, double spacing): a font 20% smaller lowered comprehension (.87 → .79, d = .35) and lines 20% longer lowered it (.74, d = .54); line spacing had no effect (d = .15). Grade 5 (baseline 13 pt): the *smaller* font raised comprehension (.81 → .91, d = .43); line length and spacing had no effect. The font-size × grade interaction was F(1,87) = 12.74.
  - Backs: large font and short lines for the youngest readers. It also argues that line spacing is not a readability lever.
  - Limits: reading time was not controlled; print; Hebrew. One fixed size cannot be optimal for both 6-year-olds and teens.

## A2. Letter spacing, line spacing and line length

- **Zorzi, Barbiero, Facoetti, Lonciari, Carrozzi, Montico, Bravar, George, Pech-Georgel & Ziegler 2012 — Extra-large letter spacing improves reading in dyslexia.** *PNAS 109(28):11455–11459.* [link](https://doi.org/10.1073/pnas.1205566109) [R]
  - What: a large unselected sample of Italian and French children with dyslexia read faster and more accurately with extra-large letter spacing, without training. The authors attribute this to excessive crowding.
  - Backs: nothing in the team's rules directly. This is the main study behind letter-spacing claims.
  - Limits: abstract only (I could not open the PMC full text, so no sample size or effect sizes are quoted). Later replications are mixed (see below).

- **Galliussi, Perondi, Chia, Gerbino & Bernardis 2020 — Inter-letter spacing, inter-word spacing, and font with dyslexia-friendly features: testing text readability in people with and without dyslexia.** *Annals of Dyslexia 70(1):141–152.* [link](https://doi.org/10.1007/s11881-020-00194-x) [TC]
  - What: 64 Italian children with dyslexia and 64 without, aged about 12.4 ± 1, read aloud 8 texts at 14 pt with 22 pt leading. Letter spacing +0.98 pt and word spacing +3.78 pt. A dyslexia-friendly letterform had no effect. Reading was slowest in both groups when letter spacing was increased but word spacing was not (dyslexia 3.04 vs 3.22–3.25 syllables/s; controls 4.88 vs 4.99–5.02). Accuracy did not change. The authors judged the effects practically negligible (under 0.20 syllables/s).
  - Backs: ordinary font and default spacing. Contradicts adding letter spacing on its own.
  - Limits: older children; short texts; comprehension not measured.

- **Łuniewska, Wójcik & Jednoróg 2022 — The effect of inter-letter spacing on reading performance and eye movements in typically reading and dyslexic children.** *Learning and Instruction 80:101576.* [link](https://doi.org/10.1016/j.learninstruc.2021.101576) [R]
  - What: replication of Zorzi with Polish children (dyslexic and typical). Letter spacing had no effect on sentence-reading accuracy, comprehension or speed in either group. Wider spacing shortened fixations in children with dyslexia; narrower spacing lengthened fixations in both groups.
  - Backs: default letter spacing. It also warns that a spacing change alters fixation durations, so the layout must be fixed for gaze measures to be comparable.
  - Limits: the Crossref and Semantic Scholar records had no abstract; the findings were confirmed only from a web-search summary of the abstract, and I could not open the full text (403). Treat as provisional.

- **Korinth, Gerstenberger & Fiebach 2020 — Wider letter-spacing facilitates word processing but impairs reading rates of fast readers.** *Frontiers in Psychology 11:444.* [link](https://doi.org/10.3389/fpsyg.2020.00444) [R]
  - What: 24 German university students, eye-tracked. Wider spacing shortened fixation times, especially for slower readers, but increased the number of fixations and reduced skipping. Words per minute did not improve, and fast readers slowed down.
  - Backs: default spacing for a layout that teens and adults also use.
  - Limits: small adult sample.

- **Duranovic, Senka & Babic-Gavric 2018 — Influence of increased letter spacing and font type on the reading ability of dyslexic children.** *Annals of Dyslexia 68(3):218–228.* [link](https://doi.org/10.1007/s11881-018-0164-z) [R]
  - What: Bosnian children with and without dyslexia. Dyslexie gave no advantage. Increased spacing alone improved reading, so Dyslexie and spaced TNR performed equally, and spacing offset the cost of italic or decorative fonts.
  - Backs: no dyslexia fonts. It runs against the null spacing results above, so spacing evidence remains mixed.
  - Limits: the abstract gives no numbers.

- **Masulli, Galluccio, Gerard, Peyre, Rovetta & Bucci 2018 — Effect of different font sizes and of spaces between words on eye movement performance: an eye tracker study in dyslexic and non-dyslexic children.** *Vision Research.* [link](https://doi.org/10.1016/j.visres.2018.09.008) [R]
  - What: 15 children with dyslexia aged 7–12 vs 15 matched for reading level and 15 matched for age. Larger fonts and wider spacing shortened fixations in all groups, and fixations in the dyslexia group fell to typical levels.
  - Backs: large font and generous word spacing. It also matters for the product: layout shifts fixation durations, so measures are comparable only under one fixed layout.
  - Limits: n = 15 per group; size and spacing were changed together.

- **Schneps, Thomson, Chen, Sonnert & Pomplun 2013 — E-readers are more effective than paper for some with dyslexia.** *PLoS ONE 8(9):e75634.* [link](https://doi.org/10.1371/journal.pone.0075634) [TC]
  - What: 103 high-school students with dyslexia aged 14–19 (mean 17.1). iPod at 42 pt TNR with about 3.4 words per line vs paper at 14 pt with about 13.9 words per line. There was no main effect. Students with poor decoding read faster on the device; those with low visual-attention span comprehended better; strong readers did better on paper.
  - Backs: "short lines" for weaker readers only.
  - Limits: one specialist school; the authors say the results cannot be extrapolated to the general population; size and line length were confounded.

- **Schneps, Thomson, Sonnert, Pomplun, Chen & Heffner-Wong 2013 — Shorter lines facilitate reading in those who struggle.** *PLoS ONE 8(8):e71161.* [link](https://doi.org/10.1371/journal.pone.0071161) [R]
  - What: high-school students with dyslexia, eye-tracked on e-readers. The small device improved speed by 27%, cut fixations by 11% and more than halved regressions, with no loss of comprehension.
  - Backs: short lines.
  - Limits: the abstract gives no n; same population as above.

## A3. Coloured overlays, lenses and background colour

- **Griffiths, Taylor, Henderson & Barrett 2016 — The effect of coloured overlays and lenses on reading: a systematic review of the literature.** *Ophthalmic & Physiological Optics 36(5):519–544.* [link](https://doi.org/10.1111/opo.12316) [R]
  - What: 51 items (54 data sets) assessed with the Cochrane risk-of-bias tool. Most were at high or uncertain risk of bias, and the lower-risk studies supported benefit less. Effects were small and/or similar to placebo. The authors conclude that overlays and lenses for reading difficulty "cannot be endorsed", and that benefits are likely placebo, practice or Hawthorne effects.
  - Backs: no coloured overlays.
  - Limits: none that matter for this rule.

- **Suttle, Lawrenson & Conway 2018 — Efficacy of coloured overlays and lenses for treating reading difficulty: an overview of systematic reviews.** *Clinical & Experimental Optometry 101(4):514–520.* [link](https://doi.org/10.1111/cxo.12676) [R]
  - What: PROSPERO-registered overview of 4 reviews appraised with AMSTAR 2. Three of four found insufficient good-quality evidence. The authors conclude there is no reliable evidence base to recommend overlays or lenses.
  - Backs: no coloured overlays.

- **Handler, Fierson et al. (AAP Section on Ophthalmology, AAO, AAPOS, AACO) 2011 — Learning disabilities, dyslexia, and vision.** *Pediatrics 127(3):e818–e856.* [link](https://doi.org/10.1542/peds.2010-3670) [R]
  - What: joint position statement. Children with dyslexia have the same visual function and ocular health as other children; dyslexia is not a visual problem. Scientific evidence does not support vision-based treatments, including coloured lenses and filters.
  - Backs: no overlays; the ban on wording that explains results as a "vision problem" (`docs/ux-brief.md`).
  - Limits: 2011. It is the statement of record, but check for a reaffirmation before quoting it as current.

- **Rello & Bigham 2017 — Good background colors for readers: a study of people with and without dyslexia.** *ASSETS '17, ACM.* [link](https://doi.org/10.1145/3132525.3132546) (author PDF read: [changedyslexia.org copy](https://www.changedyslexia.org/publications/pdfs/2017-ASSETS-Good%20Background%20Colors.pdf)) [TC]
  - What: remote study of 341 Spanish-speaking adults (89 with dyslexia or suspected dyslexia), 18 pt Arial in black on 10 background colours. Warm backgrounds (peach, orange, yellow) gave shorter reading times than cool ones (blue grey, blue, green); for example, the dyslexia group's mean was 14.85 s on peach vs 21.57 s on blue grey. The two groups behaved the same way (between-group correlation ρ = 0.964). The authors say the results "do not necessarily mean" warm colours should be recommended. **White and off-white were not tested**; the authors list that as future work.
  - Backs: cream (a warm tint) rather than cool colours, and one background for everyone, since the effect is not specific to dyslexia. It does **not** show that cream beats white.
  - Limits: adults only, mouse-tracking, self-selected volunteers, no white control.

## A4. Being observed and on-screen gaze feedback

- **Risko & Kingstone 2011 — Eyes wide shut: implied social presence, eye tracking and attention.** *Attention, Perception & Psychophysics 73(2):291–296.* [link](https://doi.org/10.3758/s13414-010-0042-1) [R]
  - What: wearing an eye tracker acted as an implied social presence. Participants avoided looking at particular (socially sensitive) stimuli.
  - Backs: knowing one's eyes are tracked can change where people look.
  - Limits: social stimuli, not text; the abstract gives no numbers.

- **Wong & Stephen 2019 — Eye tracker as an implied social presence: awareness of being eye-tracked induces social-norm-based looking behaviour.** *Journal of Eye Movement Research 12(2):5.* [link](https://doi.org/10.16910/jemr.12.2.5) [TC]
  - What: 63 adults (32 told they were tracked, 31 told they were not; all were tracked). Recognition accuracy did not differ (86.0% vs 84.7%). The informed group looked less at bodies (interaction F(1,59) = 4.39, p = .04) and less at eyes. There was no awareness effect on looking at inanimate objects.
  - Backs: awareness changes gaze for social content but not for neutral objects. For a text-only reading screen the effect is probably small. Since every reader must be told about the tracking anyway (consent), the defensible design is to keep the screen free of a gaze cursor and give the same instructions to everyone.
  - Limits: not about reading. I found **no** study showing that a visible gaze overlay changes reading measures (see "Could not verify"), so `docs/ux-brief.md`'s "overlays change how people read" is a reasonable inference, not an established finding.

## B1. Labels, stigma and self-concept

- **Gibbs & Elliott 2015 — The differential effects of labelling: how do "dyslexia" and "reading difficulties" affect teachers' beliefs.** *European Journal of Special Needs Education 30(3):323–337.* [link](https://doi.org/10.1080/08856257.2015.1022999) (study details from the authors' university release: [Newcastle University](https://www.ncl.ac.uk/press/articles/archive/2015/apr/labelscouldimpactchildrenseducationsaysnewresearch.html)) [R]
  - What: 267 primary teachers in 23 schools in North East England got identical questionnaires that said either "dyslexia" or "reading difficulties". Teachers felt their efforts were more likely to help children with "reading difficulties". Their confidence grew with experience for "reading difficulties" but not for "dyslexia". The belief that dyslexia is fixed went with lower efficacy.
  - Backs: describing reading behaviour instead of using diagnostic labels on screens seen by teachers; the "não é diagnóstico" framing.
  - Limits: a belief survey, not child outcomes; England.

- **Knight 2021 — The impact of the dyslexia label on academic outlook and aspirations: an analysis using propensity score matching.** *British Journal of Educational Psychology 91(4):1110–1126.* [link](https://doi.org/10.1111/bjep.12408) [R]
  - What: Millennium Cohort Study (UK). Children labelled dyslexic were matched to unlabelled peers on ability, social class, parental education, income, country, gender and age. Labelled children rated their English and maths ability lower and were less likely to expect to attend university, and their teachers and parents held lower aspirations for them.
  - Backs: no labels; report results to parents and teachers as descriptions of a reading session.
  - Limits: observational; matching cannot rule out unmeasured differences; the abstract gives no effect sizes.

- **Gibby-Leversuch, Hartwell & Wright 2019/2021 — Dyslexia, literacy difficulties and the self-perceptions of children and young people: a systematic review.** *Current Psychology 40:5595ff.* [link](https://doi.org/10.1007/s12144-019-00444-1) [R]
  - What: 19 quality-assessed studies. Children with literacy difficulties or dyslexia had more negative academic self-concept but not lower global self-worth. Protective factors were adaptive attributions, supportive relationships and positive attitudes toward dyslexia. For some children who felt seen as unintelligent, a diagnosis improved how they saw themselves.
  - Backs: careful, strengths-aware wording to the child. It is also a caution that labels are not always harmful, so this is a reason not to label *in this product*, not a claim that diagnosis harms.
  - Limits: abstract only (Crossref).

- **Elliott & Grigorenko 2014 — The Dyslexia Debate.** *Cambridge University Press.* [link](https://doi.org/10.1017/CBO9781139017824) [R]
  - What: book arguing that a dyslexia diagnosis adds little to identifying a reader's difficulties or choosing interventions and may disadvantage other poor readers. Proposes describing reading difficulties more rigorously.
  - Backs: the product's stance of reporting measures, not categories (`docs/claims.md`).
  - Limits: a contested position, not consensus. Cite it as one side of a debate.

## B2. Screening accuracy, false positives and intervention

- **Petscher, Fien, Stanley, Gearin, Gaab, Fletcher & Johnson 2019 — Screening for dyslexia.** *National Center on Improving Literacy, US Department of Education.* [link](https://improvingliteracy.org/wp-content/uploads/2026/07/ncil-screening-for-dyslexia.pdf) [TC, sections read]
  - What: technical report. Screening estimates risk and "it is not appropriate to use screening results to formally diagnose" dyslexia. It names the costs of screening, including anxiety for the person tested and unnecessary treatment after false positives. It recommends screening several times a year and looking at sensitivity and specificity of at least .80.
  - Backs: the "not diagnostic" rule, from the pro-screening side of the field.
  - Limits: written for US schools. It frames false positives mainly as a resource cost and considers false negatives more serious.

- **Catts, Nielsen, Bridges, Liu & Bontempo 2015 — Early identification of reading disabilities within an RTI framework.** *Journal of Learning Disabilities 48(3):281–297.* [link](https://doi.org/10.1177/0022219413498115) [R]
  - What: 366 children screened at the start of kindergarten, with a 26-week Tier 2 intervention for those at risk and outcomes at the end of grade 1. A battery (letter naming fluency, phonological awareness, rapid naming, nonword repetition) identified good and poor readers. *Growth* in letter naming fluency during instruction significantly improved prediction.
  - Backs: a one-off measurement is weaker than repeated measurement plus instruction, so frame a single session as one snapshot.
  - Limits: abstract only (the PMC full text failed to load); no accuracy figures quoted.

- **Compton, Fuchs, Fuchs, Bouton, Gilbert, Barquero, Cho & Crouch 2010 — Selecting at-risk first-grade readers for early intervention: eliminating false positives and exploring the promise of a two-stage gated screening process.** *Journal of Educational Psychology 102(2):327–340.* [link](https://doi.org/10.1037/a0018448) [R]
  - What: 355 children tested in autumn of grade 1, with reading difficulty assessed at the end of grade 2. Adding word-identification-fluency progress monitoring and dynamic assessment significantly reduced false positives. A two-stage gated process cut the number of children needing the full battery.
  - Backs: "staged" framing in `research/evidence.md`. One session should not trigger a label; at most it suggests a second look.
  - Limits: the abstract gives no false-positive rates.

- **Edwards, van Dijk, White & Schatschneider 2022 — Screening screeners: calculating classification indices using correlations and cut-points.** *Annals of Dyslexia 72(3):445–460.* [link](https://doi.org/10.1007/s11881-022-00261-5) [R]
  - What: under a bivariate-normal model, classification accuracy follows from the screener–outcome correlation, the base rate and the cut-points. Good classification needs a correlation above **.9**, which is higher than current reading screeners achieve. A low base rate sharply lowers positive predictive value.
  - Backs: not making categorical calls from one webcam session; a reason to word results as descriptions.
  - Limits: analytic model; abstract only.

- **Balu, Zhu, Doolittle, Schiller, Jenkins & Gersten 2015 — Evaluation of Response to Intervention practices for elementary school reading (NCEE 2016-4000).** *Institute of Education Sciences.* [link](https://ies.ed.gov/ncee/pubs/20164000/) [TC, executive summary]
  - What: regression-discontinuity design in 146 experienced RtI schools in 13 states. For grade 1 children just below the screening cut-off, being assigned to Tier 2/3 intervention had a *negative* effect on the ECLS-K reading measure (-0.17 SD, p = 0.002), about one-tenth of a year less learning. Effects in grades 2 and 3 were not significant (-0.11, +0.10, -0.01 SD). Possible explanations include false or incorrect identification and intervention mismatched to need. The authors warn that the result does not show intervention is ineffective for children far below the cut-off.
  - Backs: screening plus a cut-off does not by itself help. Children near a threshold are the most likely to be misclassified, so avoid threshold-based "levels" for borderline results.
  - Limits: applies only to children near the cut-off.

- **Hu, Sayeski & Morgan 2025 — Assessing the impact of dyslexia laws on identification and reading achievement: an empirical analysis.** *Annals of Dyslexia 75(3):637–654.* [link](https://doi.org/10.1007/s11881-025-00347-w) [R]
  - What: NAEP grade-4 reading, 2003–2022, before vs after dyslexia-law enactment in 47 states. SLD identification showed no change in 26 states (55%), rose in 13 (28%) and fell in 8 (17%). Reading among students with SLD improved significantly in 4 states (9%; Arizona, Mississippi, Nevada, Oklahoma per [PsyPost coverage](https://psypost.org/new-state-dyslexia-laws-show-mixed-results-for-student-reading-achievement)), declined in 20 (43%) and did not change in 23 (49%). The authors conclude "enactment alone is insufficient".
  - Backs: measurement without action does not improve reading. Results should point to what helps (instruction and practice), not just to a status.
  - Limits: repeated cross-sectional data and associations only. The outcome is students identified with SLD (a proxy, since NAEP does not report dyslexia), not all students. Laws vary and are not only screening mandates. Implementation lags enactment, and pandemic-era declines overlap the period.

## B3. Communicating results to parents, teachers and readers

- **Gigerenzer, Gaissmaier, Kurz-Milcke, Schwartz & Woloshin 2007 — Helping doctors and patients make sense of health statistics.** *Psychological Science in the Public Interest 8(2):53–96.* [link](https://doi.org/10.1111/j.1539-6053.2008.00033.x) [R]
  - What: review. Statistical illiteracy is common among patients, journalists and doctors, and non-transparent framing makes it worse. For example, "25% fewer deaths" from mammography is about 1 fewer death per 1,000 women. The authors recommend frequency statements over single-event probabilities, absolute over relative risks, and natural frequencies over conditional probabilities.
  - Backs: the ban on "X% de chance". If numbers are shown, use counts ("in a group of 10 readers of this age, ...") and absolute values (words per minute, number of regressions) rather than probabilities about the person.
  - Limits: medical domain.

- **Fagerlin, Zikmund-Fisher & Ubel 2011 — Helping patients decide: ten steps to better risk communication.** *Journal of the National Cancer Institute 103(19):1436–1443.* [link](https://doi.org/10.1093/jnci/djr318) [R]
  - What: commentary listing 10 empirically supported methods: plain language, pictographs, absolute rather than relative risks, frequencies, and showing change from a baseline.
  - Backs: plain Portuguese, simple icon-style visuals, and comparison with the reader's own earlier session rather than with a population.
  - Limits: abstract only.

- **Zikmund-Fisher 2019 — Helping people know whether measurements have good or bad implications: increasing the evaluability of health and science data communications.** *Policy Insights from the Behavioral and Brain Sciences 6(1):29–37.* [link](https://doi.org/10.1177/2372732218813377) [R]
  - What: argues that communicators should raise "evaluability" by giving context relevant to use, such as action thresholds and comparison standards, so a number means something.
  - Backs: give every measure a plain-language reference ("a typical range for this text") and say what, if anything, to do next.
  - Limits: conceptual paper.

- **Zikmund-Fisher, Scherer, Witteman, Solomon, Exe & Fagerlin 2018 — Effect of harm anchors in visual displays of test results on patient perceptions of urgency about near-normal values.** *Journal of Medical Internet Research 20(3):e98.* [link](https://doi.org/10.2196/jmir.8889) [R]
  - What: online experiment with 1,618 US adults. Marking the point where values become harmful significantly reduced perceived urgency for near-normal results (p < .001) and the number of people wanting urgent care.
  - Backs: for borderline readings, show where the result sits relative to a meaningful anchor so people do not panic over small deviations. Avoid red alarm colours (`docs/ux-brief.md`).
  - Limits: lab tests, adults, hypothetical results.

- **Scherer, Witteman, Solomon, Exe, Fagerlin & Zikmund-Fisher 2018 — Improving the understanding of test results by substituting (not adding) goal ranges.** *Journal of Medical Internet Research 20(10):e11027.* [link](https://doi.org/10.2196/11027) [R]
  - What: 6,776 participants viewed HbA1c results. A display with only the goal range improved comprehension and reduced negative reactions to a borderline value compared with showing both standard and goal ranges.
  - Backs: show one simple reference band, not several competing norms.
  - Limits: medical; online panel.

- **van der Bles, van der Linden, Freeman & Spiegelhalter 2020 — The effects of communicating uncertainty on public trust in facts and numbers.** *PNAS 117(14):7672–7683.* [link](https://doi.org/10.1073/pnas.1913678117) [R]
  - What: 5 experiments, 5,780 participants, including a BBC News field experiment. Communicating uncertainty raised perceived uncertainty but lowered trust only slightly, mostly when the uncertainty was given in words rather than numbers.
  - Backs: say openly when a session is inconclusive (for example tracking quality was low or the reader moved). Honesty about uncertainty costs little trust. Where possible give a concrete reason or range rather than a vague verbal hedge.
  - Limits: news facts, not personal results.

- **Gurian, Kinnamon, Henry & Waisbren 2006 — Expanded newborn screening for biochemical disorders: the effect of a false-positive result.** *Pediatrics 117(6):1915–1921.* [link](https://doi.org/10.1542/peds.2005-2294) [R]
  - What: 173 parents of infants with false-positive screening results vs 67 with normal results. The false-positive group had higher Parenting Stress Index scores. Only about a third knew the correct reason for the repeat test, and mothers who knew it reported less stress.
  - Backs: false positives harm parents, and explaining clearly *why* a second look is suggested reduces that harm. This supports the "apoio" framing and an explicit "what this does not mean" line.
  - Limits: newborn medical screening, a very different stakes context.

- **Tu, Wei, Chen, Zhang, Luo & Dong 2023 — Effects of a false-positive result in newborn congenital hypothyroidism screening on parents in Guangxi, China.** *Frontiers in Pediatrics 11:1134923.* [link](https://doi.org/10.3389/fped.2023.1134923) [R]
  - What: 258 false-positive parents vs 1,040 controls. Stress was higher after a false positive and fell over 3, 6 and 12 months. Parents who were well informed during the recall call had lower stress.
  - Backs: the same point as Gurian, replicated in another setting: how the result is explained matters.
  - Limits: medical screening.

## Could not verify

- **Graupner & Pannasch 2014, "Continuous gaze cursor feedback in various tasks" (HCII 2014 Posters, doi:10.1007/978-3-319-07857-1_57).** I opened the abstract page, which describes the design (gaze typing, reading and image exploration; no cursor vs cursor conditions) but gives no results. A search snippet said reading was rated the task where the cursor was most distracting; I could not open the full text (Springer 403), so that claim is unverified.
- **Zorzi et al. 2012 numbers** (sample size, spacing in pt, speed and error gains): the PMC and Europe PMC full text failed (403/500); only the abstract was read.
- **O'Brien et al. 2005 critical-print-size values**: full text failed to load; only the direction of the effect is cited.
- **Catts et al. 2015 and Compton et al. 2010 accuracy and false-positive rates**: full texts failed to load; none quoted.
- **Hughes & Wilkins 2000 and Wilkins et al. 2009 point sizes**: Wiley blocked access; only abstract-level findings quoted.
- **Łuniewska et al. 2022 abstract**: no abstract in Crossref or Semantic Scholar; ScienceDirect blocked. The findings come from a search-engine summary of the abstract (see entry); confirm before citing.
- **Rello et al. 2016 CHI full paper**: ACM blocked; numbers come from the authors' slides.
- **Gigerenzer & Edwards 2003, BMJ "Simple tools for understanding risks"**: record found (PMC200816) but neither the BMJ page nor the full text opened; left out.
- **Zenisky & Hambleton 2012, "Developing test score reports that work"** (EM:IP 31(2):21–26): the abstract is too general to support a specific rule; left out.
- **"43 states mandate screening"** (`research/evidence.md`): not checked in this pass.
- **A study showing that an on-screen gaze overlay or highlight shown to the reader changes reading measures**: not found.

## Corrections to the team's existing notes

1. **`research/evidence.md`: "Hu, Sayeski & Morgan: reading improved in only 4/47 states → 'screening without intervention doesn't work'."** The paper is real (Annals of Dyslexia 2025, 75(3):637–654) and 4/47 is correct, but:
   - It studies **dyslexia laws**, not screening alone.
   - The outcome is NAEP grade-4 reading **among students identified with a specific learning disability**, not all students.
   - Reading **declined** in 20 states (43%) and did not change in 23.
   - The design is associational, and the authors' own conclusion is that "enactment alone is insufficient", not that screening fails.
   - Suggested wording: "In 47 US states, after dyslexia laws were passed, NAEP reading among students with SLD improved in only 4, fell in 20 and did not change in 23 (Hu, Sayeski & Morgan 2025); passing a law is not enough without implementation." For the stronger "screening plus a cut-off can even hurt borderline children" point, cite Balu et al. 2015 (-0.17 SD in grade 1 near the cut-off).
2. **`CLAUDE.md` / `docs/ux-brief.md`: "≥24pt".** The evidence plateau is at 18 pt ≈ 24 px on screen (Rello 2013, 2016). CSS `24pt` = 32 px. Decide whether "24pt" means 24 px or 32 px. Either is defensible for 6-year-olds (Hughes & Wilkins 2000; Katzir 2013, grade 2 baseline 20 pt), but justify the larger size by young readers and by the webcam's line resolution, not by a dyslexia study.
3. **"Wide line gap" / "line gap ≥ ~3 cm".** No study found that line spacing improves reading for readers with or without dyslexia (Rello 2013; Rello 2016; Katzir 2013), and 1.8 spacing was rated worse by adults. Keep the gap if the gaze estimator needs it (`research/findings/prototype-sessions.md`: lines could not be separated by gaze height at 66 px), but document it as a **measurement requirement**, not a reading accommodation.
4. **"White or cream background".** It is fine, but Rello & Bigham 2017 did not test white, and their warm-colour benefit was the same for readers with and without dyslexia. Do not cite it as "cream helps dyslexic readers".
5. **"No coloured overlays".** This is well supported by evidence, not just caution: Griffiths 2016, Suttle 2018 and the AAP/AAO statement. Cite those.
6. **`docs/ux-brief.md`: "overlays change how people read".** Only indirect evidence exists: awareness of tracking shifts gaze for social stimuli (Risko & Kingstone 2011; Wong & Stephen 2019), and layout changes shift fixation durations (Masulli 2018; Łuniewska 2022). I found no direct study of a gaze highlight shown to the reader during reading. Reword to "kept clean because anything that moves or reacts on the reader's screen can draw the eyes and change the measures".
7. **Letter spacing is unaddressed in the rules.** Add "default letter spacing for the chosen font". Extra letter spacing on its own slowed reading (Galliussi 2020) and slowed fast readers (Korinth 2020), and the original positive result (Zorzi 2012) has not replicated reliably.
