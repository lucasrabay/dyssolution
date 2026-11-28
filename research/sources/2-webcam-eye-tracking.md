# Webcam eye tracking for reading

**Bottom line.** Plan for about 1.5–4° of spatial error. Browser WebGazer sits near 4° (Papoutsaki 2016: 4.17° in the lab; about 175 px online). The best webcam pipelines reach about 1.4–2.4° when head position is controlled (Kaduk 2024; Saxena 2024; Chiasm preprint 2026). Plan also for an *effective* rate of about 15–30 Hz with uneven intervals: Prystauka 2024 measured 19.7 Hz mean, range 5.5–30.1, and WebQAmGaze 25.4 Hz. Gaze lags real eye movement by about 300 ms, and vertical error is larger than horizontal. Children track worse than adults (Kandel & Snedeker: about 38% of screen distance against about 30% for adults), and glasses, men and narrower eye openings track worse too. Expect heavy data loss in real settings: 45% of recordings were dropped in the Brazilian classroom study and 41% of participants in WebQAmGaze. At these rates, measures that add up several fixations hold up: total reading time per line or text, fixation count, gaze duration, regressions and return sweeps. First-fixation duration and word-level effects do not hold up (Angele 2025; Andersson 2010). Even a 30 Hz infrared tracker needs wide line spacing for reliable line assignment by proximity: about five lines per screen height for 90% of fixations in 90% of children (Špakov 2019). Lab drift-correction algorithms reach about 92–97% line accuracy on clean data, but the one real-time method tested on degraded 30 Hz-like data fell to 67–79% (Carr 2022; CONF-LA 2026). Report accuracy and precision in degrees, effective sampling frequency and data loss, following Dunn et al. 2024. Recalibrate or validate often, and stratify quality by glasses, age and skin tone. No cited study validates webcam *word-level* fixation measures against a lab tracker in Portuguese.

## 1. Webcam eye-tracking accuracy, precision and sample rate

- **Papoutsaki, Sangkloy, Laskey, Daskalova, Huang & Hays 2016 — WebGazer: scalable webcam eye tracking using user interactions.** *IJCAI-16, pp. 3839–3844.* [link](https://www.ijcai.org/Abstract/16/540) [TC]
  - What: an in-browser regression from eye patches to screen, trained on clicks and cursor movement. Online study, n=76: the best model (RR+C) averaged 174.9 px mean error. In-person lab study, n=4, against a Tobii EyeX: 169 px, which the paper gives as an average visual angle of 4.17°. The paper gives no gaze sample rate for WebGazer.
  - Backs: plan for about 4° error with WebGazer. Use regions the size of a line or a block, not single words.
  - Limits: the degree figure comes from only 4 people. The conclusion quotes a 104 px best online error that does not match the 174.9 px in the results.
- **Semmelmann & Weigelt 2018 — Online webcam-based eye tracking in cognitive science: a first look.** *Behavior Research Methods 50(2).* [link](https://doi.org/10.3758/s13428-017-0913-7) [R]
  - What: the same JavaScript webcam tracker run online and in the lab, on fixation, smooth-pursuit and free-viewing tasks. Fixation offset was about 207 px online against 172 px in the lab, and online data were more variable. The paper concludes the method suits all three tasks.
  - Backs: expect quality to drop at home compared with a supervised setting. Measure quality in each session.
  - Limits: abstract only; the sample rate was not seen.
- **Yang & Krajbich 2021 — Webcam-based online eye-tracking for behavioral research.** *Judgment and Decision Making 16(6), 1485–1505.* [link](https://doi.org/10.1017/S1930297500008512) [TC]
  - What: 125 MTurk participants recruited, 49 passed the first calibration and validation, 38 were analysed. They used a *modified* WebGazer that skips unneeded `getPrediction()` calls. The mean inter-sample interval stayed at 24.85 ms (SD 12.08), about 40 Hz, though the authors say "we went with 50 Hz". With stock WebGazer the interval grew from 95 ms to 972 ms by the end of the session. Error was about 20% of screen size, larger in the corners. Calibration used 13 dots, with three validation dots every 10 trials and a scheduled recalibration. Calibration and validation took about 40% of session time.
  - Backs: check the frame clock, since stock WebGazer slows down over a session. Validate between trials or texts and recalibrate on failure. Put light in front of the reader. The video never leaves the device.
  - Limits: no degrees reported; value-based choice task, not reading.
- **Prystauka, Altmann & Rothman 2024 — Online eye tracking and real-time sentence processing.** *Behavior Research Methods 56(4), 3504–3522.* [link](https://doi.org/10.3758/s13428-023-02176-4) [TC]
  - What: Gorilla with WebGazer, a visual-world task. 253 people started; after 26 calibration failures, 7 withdrawals and 18 dropped for sampling below 5 Hz, 202 were analysed. "The mean sampling rate in the resulting group was 19.7 Hz (sd = 6.4 Hz, range 5.5 – 30.1 Hz)." Before exclusions the range was 0.4–30.1 Hz. Calibration used 5 points plus 5 validation points, with recalibration every 16 trials. Both a large and a small psycholinguistic effect replicated.
  - Backs: plan for about 20 Hz, not 30. Measure the effective rate in each session and exclude very low-rate sessions.
  - Limits: no accuracy reported for its own sample (it cites about 4.16°); visual-world task, not text reading.
- **Slim & Hartsuiker 2023 — Moving visual world experiments online? A web-based replication using PCIbex and WebGazer.js.** *Behavior Research Methods 55(7), 3786–3804.* [link](https://doi.org/10.3758/s13428-022-01989-z) [R]
  - What: a fixation task plus a replication of a visual-world study. Spatial accuracy was enough to tell the four screen quadrants apart. Both experiments showed a delay of about 300 ms in gaze timing, possibly from browser or WebGazer processing.
  - Backs: shift event timing by about 300 ms. Do not report saccade latencies.
  - Limits: abstract only; resolution was quadrant-level, far coarser than a line of text.
- **Kandel & Snedeker 2025 (online 2024) — Assessing two methods of webcam-based eye-tracking for child language research.** *Journal of Child Language 52(3), 675–708.* [link](https://doi.org/10.1017/S0305000924000175) [TC]
  - What: Experiment 2 had 45 children aged 4–12 on a fixation task with WebGazer. The offset settled "at approximately 38% of screen distance from the target", against about 30% for adults. Vertical offsets (M=0.27) were larger than horizontal (M=0.21), t(44)=5.55. Looks went above chance from 300 ms after onset and settled at about 500 ms. In Experiment 1 the mean inter-sample interval was 96 ms (SD 43), about 10 Hz. Calibration scores correlated with webcam frame rate (ρ=0.33).
  - Backs: assign lines by counting return sweeps, not by vertical position, since vertical error is larger. Expect children to need more calibration and wider spacing. Hand-annotating the webcam video beat WebGazer for children.
  - Limits: younger children than the 10–12 target; tasks were not reading.
- **Valliappan et al. 2020 — Accelerating eye movement research via accurate and affordable smartphone eye tracking.** *Nature Communications 11, 4553.* [link](https://doi.org/10.1038/s41467-020-18360-5) [TC]
  - What: Pixel 2 XL front camera at 30 Hz, 25–40 cm away, phone on a stand. A personalised CNN plus SVR model reached 0.46 ± 0.03 cm (about 0.6–1°); without personalisation, 1.92 cm. It matched Tobii Pro 2 glasses (0.42 vs 0.55 cm). In the reading study (17 of 23 kept), harder passages drew more fixations (r=0.67) and a smaller share of gaze on the relevant excerpt (r=−0.72).
  - Backs: per-user calibration of the order of 30 s helps a lot. Text-level measures such as fixation count and share of dwell time pick up reading difficulty.
  - Limits: lab setting with a stand. Glasses wearers were excluded. Processing was offline, by Google. The authors name 30 Hz as limiting saccade and fixation-duration measures.
- **Saxena, Fink & Lange 2024 — Deep learning models for webcam eye tracking in online experiments.** *Behavior Research Methods 56(4), 3487–3503.* [link](https://doi.org/10.3758/s13428-023-02190-6) [TC]
  - What: 65 people analysed out of 118, online on their own laptops through Labvanced, at a fixed 50 cm set by a blind-spot procedure. Webcams ran at 29.9 fps. Fixation accuracy and RMS precision: FAZE 2.44° and 0.47°, ETH-XGaze 3.40° and 1.80°, MPIIGaze 3.70° and 2.33°. Accuracy was worse towards the screen edges.
  - Backs: report accuracy and precision in degrees, which needs a viewing-distance estimate. Keep text away from the screen edges.
  - Limits: empirical, not a review as the team notes say. The best model ran at about 1 fps offline. No glasses allowed; no reading task.
- **Kaduk, Goeke, Finger & König 2024 — Webcam eye tracking close to laboratory standards: comparing a new webcam-based system and the EyeLink 1000.** *Behavior Research Methods 56(5), 5002–5022.* [link](https://doi.org/10.3758/s13428-023-02237-8) [TC]
  - What: Labvanced webcam tracker (Logitech StreamCam at about 30 Hz) recorded at the same time as an EyeLink 1000 at 500 Hz, 60 cm, n=19 and 17. Grid accuracy was 1.45° (SD 0.76) for the webcam against 0.91° for the EyeLink. Webcam RMS-S2S precision was about 1.4–1.7° within subjects. Raw gaze correlated with the EyeLink at r=0.93 (x) and 0.89 (y). About 80% passed calibration (error under 7% of screen). A "virtual chin rest" pauses the task when the head leaves range. Recalibration came every 6–7 trials.
  - Backs: about 1.5° is reachable only with strict head-position control and frequent recalibration. Pause when the face leaves its box. The vertical correlation is lower than the horizontal.
  - Limits: written by the vendor's team. n is small; glasses excluded; lab setting.
- **Belopolsky & Perdreau 2026 — How well does webcam eye tracking work "in the wild"? A large-scale validation of Chiasm and a comparison with WebGazer.** *arXiv preprint 2611.04946.* [link](https://arxiv.org/abs/2611.04946) [R]
  - What: n=505 online. Chiasm accuracy 2.39 cm (about 2.28° at 60 cm), precision SD 1.05 cm, RMS-S2S 1.29 cm. 91% met a 3 cm calibration criterion. Accuracy worsened by 0.59 cm after 3 minutes of head movement. Glasses reduced accuracy in every validation block; men and smaller eye openings had larger offsets. Age, region and face luminance showed no reliable effect. With the same protocol (n=101 each), WebGazer's accuracy was 4.51 cm against Chiasm's 2.18 cm.
  - Backs: plan for drift within minutes, so recalibrate between texts. Record glasses and eye opening as covariates.
  - Limits: unreviewed preprint from November 2026. Skin tone was not reported.

## 1b. Webcam eye tracking used to measure reading

- **Nascimento, Bazán, Azevedo Neto, Silva, Soares, Balardin & Amaro Junior 2025 — Assessing webcam-based eye-tracking during comic reading in the classroom: a feasibility study.** *einstein (São Paulo) 23, eAO0911.* [link](https://doi.org/10.31744/einstein_journal/2025AO0911) [TC]
  - What: 22 children aged 10–12, a 6th-year class in Vitória da Conquista (BA). GazeRecorder software, webcam at 30 fps. Validation on only 3 adults against Tobii Pro Glasses II: accuracy 11.58% against 11.29% of image size, and precision 3.06% against 1.26%, so the webcam was less precise. 10 of 22 recordings (about 45%) were dropped for quality; suspected causes were glasses reflections in a bright room, head movement, and a researcher standing in front. Left side read at 2.916 words/s, right side at 1.962.
  - Backs: shows a Brazilian classroom setting is feasible but loses a lot of data. Plan for an on-screen quality check and a lighting and glasses check before reading. Report reading speed and dwell time at region level.
  - Limits: validation n=3; comics, not lines of text. Free software capped recordings at 1 minute. Accuracy is in % of the image, not degrees.
- **Hutt, Wong, Papoutsaki, Baker, Gold & Mills 2024 — Webcam-based eye tracking to detect mind wandering and comprehension errors.** *Behavior Research Methods 56(1), 1–17.* [link](https://doi.org/10.3758/s13428-022-02040-x) [TC]
  - What: WebGazer at about 30 Hz with a single 20-point calibration. Study 1: 105 university students. Study 2: 173 on Prolific, fewer than 20% White. Global and AOI gaze features predicted comprehension (kappa about 0.57) and off-task thought (modest, kappa about 0.15). Slicing analyses: robust to glasses and lighting. Off-task detection fell to near chance for Black participants (kappa 0.04 against 0.17 for White); comprehension prediction did not fall (0.56 against 0.59).
  - Backs: coarse gaze features carry a reading signal. Break results down by group, because a gap appeared in one model and not the other.
  - Limits: no lab-tracker comparison. Sentences were shown one at a time with large AOIs, not multi-line text.
- **Ribeiro, Brandl, Søgaard & Hollenstein 2023/2024 — WebQAmGaze: a multilingual webcam eye-tracking-while-reading dataset.** *arXiv 2303.17876 (v3).* [link](https://arxiv.org/abs/2303.17876) [TC]
  - What: 600 participants reading in EN, ES, DE and TR with WebGazer. Mean rate 25.39 Hz (SD 5.67), with sessions below 10 Hz excluded. Fixations found by I-DT (150 ms window, 32 px radius); word AOIs 40 px high at 22–24 px font with line-height 1.9–3 em. After exclusions 353 of 600 remained: 29.5% for low answer accuracy, 10.86% for rate below 10 Hz, 4.26% for WebGazer errors. Relative fixation duration per word correlated with the MECO lab data at Spearman ρ 0.35–0.76 per text.
  - Backs: the closest evidence for webcam reading measures on multi-line text. Use large line-height, keep text-level measures and exclude low-rate sessions.
  - Limits: preprint; correlations are across words pooled over readers, not per reader. No first-fixation measures. No Portuguese.

## 2. MediaPipe Face Mesh / Iris

- **Kartynnik, Ablavatski, Grishchenko & Grundmann 2019 — Real-time facial surface geometry from monocular video on mobile GPUs.** *CVPR Workshop on CV for AR/VR; arXiv 1907.06724.* [link](https://arxiv.org/abs/1907.06724) [R]
  - What: a 468-vertex face mesh from a single camera, running at 100–1000+ FPS on mobile GPUs. Quality is stated as "comparable to the variance in manual annotations".
  - Backs: landmark extraction is cheap enough to run in the browser.
  - Limits: no gaze accuracy; the abstract gives no numbers.
- **Ablavatski, Vakunov, Grishchenko, Raveendran & Zhdanovich 2020 — Real-time pupil tracking from monocular video for digital puppetry.** *arXiv 2006.11341.* [link](https://arxiv.org/abs/2006.11341) [R]
  - What: a small network on top of the face mesh predicts 2D pupil positions and runs at over 50 FPS on phones. The companion paper Grishchenko et al. 2020, "Attention Mesh" (arXiv 2006.10962) [R], covers the high-fidelity eye and lip landmarks.
  - Backs: the source of the iris landmarks used here.
  - Limits: built to drive a puppet's pupils. **Neither paper reports any gaze accuracy.** Any degrees come from the team's own calibration.
- **Google Research blog 2020 — MediaPipe Iris: real-time iris tracking and depth estimation.** *Official page.* [link](https://research.google/blog/mediapipe-iris-real-time-iris-tracking-depth-estimation/) [R]
  - What: trained on about 50k manually annotated eye images. Viewing distance estimated from iris size: mean relative error 4.3% (SD 2.4%) in more than 200 people, and 4.8% (SD 3.1%) with glasses. Contact lenses and eye diseases were not tested.
  - Backs: estimate viewing distance from iris size, which lets accuracy be converted to degrees.
  - Limits: vendor blog; no fairness numbers on the page.
- **Yan & Grishchenko 2022 — Model card: MediaPipe Face Mesh V2.** *Google model card (15 Sep 2022).* [link](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MediaPipe%20Face%20Mesh%20V2.pdf) [TC]
  - What: 478 landmarks (468 plus 10 iris). Error is landmark error normalised by interocular distance (IOD MAE). Overall 2.62% in tracking mode. Across 17 regions, 2.06% to 3.27%. Across perceived Fitzpatrick skin tones 1–6, 2.49% to 2.90%, a gap of 0.41%; gender 2.61% against 2.62%. Google's own fairness bar is human annotator disagreement, 2.56%. Out of scope: "human life-critical decisions". Not suited to faces turned more than 80°, tilted more than 8°, or far from the camera.
  - Backs: landmark-level bias across skin tones looks small. Still measure *gaze* error by group yourself. Ask for a roughly frontal, upright head.
  - Limits: whole-face landmark error on smartphone selfies, not gaze error on laptops. Skin types 1 and 6 are only 1.5% and 6.3% of the 1,700 test images. Perceived labels.

## 3. Data quality standards (report accuracy and precision in degrees)

- **Dunn, Alexander, Amiebenomo et al. 2024 (online 2023) — Minimal reporting guideline for research involving eye tracking (2023 edition).** *Behavior Research Methods 56(5), 4351–4357.* [link](https://doi.org/10.3758/s13428-023-02187-1) [TC]
  - What: a consensus checklist. A4 native sampling frequency; A5 head restriction; A8 lighting; A9 calibration method, design and validation criteria, plus drift checks and what triggers recalibration; A10 measurement uncertainty, e.g. precision as RMS-S2S, SD or BCEA; A12 data loss, given "as a percentage" when the rate is fixed and otherwise as "the effective frequency"; C1 viewing distance.
  - Backs: show and log accuracy and precision in degrees, effective Hz and data loss for each session. Write down the calibration and recalibration rules.
  - Limits: a reporting guideline, not a quality threshold.
- **Holmqvist, Örbom, Hooge, Niehorster et al. 2023 — Eye tracking: empirical foundations for a minimal reporting guideline.** *Behavior Research Methods 55(1), 364–416.* [link](https://doi.org/10.3758/s13428-021-01762-8) [R] — **RETRACTED.**
  - What: retracted in 2024 (Retraction Note, BRM 56(1):511–512, [doi](https://doi.org/10.3758/s13428-023-02285-0)). Per the notice as indexed, "a number of statements are supported by two references, Holmqvist (2015) and Holmqvist (2016), which should not have been used."
  - Backs: nothing. Cite Dunn et al. 2024 instead.
  - Limits: do not cite it as support. The retraction text was seen through search indexing and the Europe PMC record, not the notice PDF itself.

## 4. Low sampling rate and reading measures

- **Andersson, Nyström & Holmqvist 2010 — Sampling frequency and eye-tracking measures: how speed affects durations, latencies, and more.** *Journal of Eye Movement Research 3(3):6, 1–12.* [link](https://doi.org/10.16910/jemr.3.3.6) [TC]
  - What: simulations plus real reading data from 10 participants recorded at 1250 Hz and downsampled. Table 1 fixation duration: 177±83 ms (1250 Hz), 177±83 (250 Hz), 175±85 (50 Hz). Saccade duration rose from 43 to 48 ms at 50 Hz. One-point measures such as fixation duration have error that averages out; at 50 Hz, a 5 ms effect needs about 40 data points, against about 10 at 100 Hz. Above about 200 Hz, little is gained. They write that "it may pay off better to focus on selecting a reliable event detection algorithm".
  - Backs: mean fixation duration per line or text is stable at low rates if many fixations are pooled. Do not report saccade durations or velocities. Choose the fixation detector with care.
  - Limits: downsampled from a precise tower tracker, so webcam noise is not modelled. 30 Hz was not tested directly.
- **Angele, Gunes Ozkan, Serrano-Carot & Duñabeitia 2025 — How low can you go? Tracking eye movements during reading at different sampling rates.** *Behavior Research Methods 57(7), 195.* [link](https://doi.org/10.3758/s13428-025-02713-3) [TC]
  - What: 32 students on an EyeLink Portable Duo with a chin rest, recorded at 250, 500, 1000 and 2000 Hz, plus 125, 50 and 31.25 Hz simulated by dropping or averaging samples. Word-frequency effect, one block per reader, drop method: gaze duration and total viewing time detected at 50 and 31.25 Hz (GD b=0.1, CI [0.05, 0.15] at 31.25 Hz). First-fixation duration not detected at 125 Hz and below; at 50 Hz, b=0.029, CI [−0.001, 0.058]. With all blocks pooled, FFD was detected at 50 Hz (average method) but not at 31.25 Hz. The authors write "we do not recommend using low-precision eye-trackers to investigate effects in FFD" and "GD and TVT are much more robust".
  - Backs: use gaze-duration-like and total-time measures per line and text. Leave out first-fixation duration and word-level single-fixation measures. More reading data partly makes up for a low rate.
  - Limits: low rates were simulated from a high-precision tracker with a chin rest. Real webcams add spatial noise and jitter, so treat these results as best case.

## 5. Vertical drift correction and line assignment

- **Carr, Pescuma, Furlan, Ktori & Crepaldi 2022 (online 2021) — Algorithms for the automated correction of vertical drift in eye-tracking data.** *Behavior Research Methods 54(1), 287–310.* [link](https://doi.org/10.3758/s13428-021-01554-0) [TC] · code: [github.com/jwcarr/drift](https://github.com/jwcarr/drift)
  - What: ten algorithms (attach, chain, cluster, compare, merge, regress, segment, split, stretch, warp) tested on simulated noise, slope, shift and within- or between-line regressions, then on 48 hand-corrected natural trials (EyeLink). Natural-data median accuracy: about 95% for most algorithms, attach 92%, warp 97.3%, compare 61.2%. Segment, which splits at the largest backward saccades, reached 97.3% on adults but 81.3% on children. Under noise, attach, chain, cluster, merge, regress and stretch degrade; segment and warp are unaffected by noise but hurt by between-line regressions.
  - Backs: splitting at return sweeps (segment or split) resists vertical noise, which is the reason to count return sweeps. Be ready for worse results with children, who make more between-line regressions.
  - Limits: post-hoc only, not tested in real time. High-quality lab data.
- **Špakov, Istance, Hyrskykari, Siirtola & Räihä 2019 — Improving the performance of eye trackers with limited spatial accuracy and low sampling rates for reading analysis by heuristic fixation-to-word mapping.** *Behavior Research Methods 51(6), 2661–2687.* [link](https://doi.org/10.3758/s13428-018-1120-x) [TC]
  - What: a Finnish 2nd-grade classroom (23–24 children aged 8–9) with a myGaze n remote IR tracker at 30 Hz, data taken about 10 minutes after calibration with no recalibration. Data loss rose from 0% right after calibration to 6.7–9.3% after 10 minutes. With spatial proximity alone, 90% of fixations for 90% of children land on the right line only if line separation is about one fifth of the screen height ("five lines of text"). Agreement with human judges, median: deferred (post-hoc) mapping 96.2%, immediate (real-time) mapping 92.9%. Immediate mapping fell to 88.2% at the tightest spacing. 17% of screens were excluded.
  - Backs: line-level assignment can work for children at 30 Hz. Use large line spacing and few lines, and run deferred mapping after each text instead of trusting real-time labels.
  - Limits: an infrared tracker, far better than a webcam; Finnish text.
- **Kaltenberger, Chen, Thaqi & Kasneci 2026 — Sure about that line? Approaching confidence-based, real-time line assignment in reading gaze data (CONF-LA).** *arXiv 2605.00033; accepted at ETRA 2026 (Proc. ACM CGIT).* [link](https://arxiv.org/abs/2605.00033) [TC]
  - What: confidence-based line assignment, one fixation at a time. Data: the Carr/Pescuma corpus (24 child and 24 adult trials, EyeLink at 1000 Hz) and MECO. In a "low-fidelity" stress test (fixations under 33.3 ms removed, as at 30 Hz, plus temporal binning and spatial noise), CONF-LA scored **78.5%** against attach **67.4%**. In strict real time (S=1), CONF-LA fell to 68.8%. On clean data CONF-LA scored 96.6–97.8% against 93.5% for attach. Latency was 0.348 ms per fixation; median accuracy on children's data about 95%; confidence calibration was poor (ECE about 0.16–0.17).
  - Backs: real-time line labels on webcam-quality data may be only about 70–80% right. Show line measures after the text, from a post-hoc pass, and flag lines with low confidence.
  - Limits: no webcam data; the authors say this "does not replace evaluation on fully-labeled webcam datasets". New preprint.

## 6. Return sweeps

- **Parker, Slattery & Kirkby 2019 — Return-sweep saccades during reading in adults and children.** *Vision Research 155, 35–43.* [link](https://doi.org/10.1016/j.visres.2018.12.007) [R]
  - What: 47 adults and 48 children read the same multi-line texts. Children launch return sweeps nearer the line end, land nearer the left margin, and need corrective saccades more often. They correct as efficiently as adults.
  - Backs: return sweeps are large, frequent leftward jumps and a good marker of a new line. For children, expect the line-start landing to be followed by one or more short corrective leftward saccades. Do not count those as extra line changes or as regressions.
  - Limits: abstract only. The adult and child percentages are cited inconsistently by the same lab (see Corrections).
- **Slattery & Parker 2019 — Return sweeps in reading: processing implications of undersweep-fixations.** *Psychonomic Bulletin & Review 26(6), 1948–1957.* [link](https://doi.org/10.3758/s13423-019-01636-3) [TC]
  - What: return sweeps "influence ~20% of all reading fixations". Undersweep fixations (short of the line start, then a leftward correction) last about 130 ms against about 250 ms for ordinary fixations (means 151.6 and 126.4 ms in two datasets). More than one leftward correction followed in 8–12% of cases. Return sweeps crossing fewer than 25 characters were excluded.
  - Backs: line-start fixations are short and often double. Merge undersweep plus correction into one line entry. Use a minimum leftward amplitude to count a return sweep.
  - Limits: adult lab data. A 130 ms fixation is only about 4 samples at 30 Hz, so webcams may miss it.
- **Parker & Slattery 2021 (online 2020) — Spelling ability influences early letter encoding during reading: evidence from return-sweep eye movements.** *Quarterly Journal of Experimental Psychology 74(1), 135–149.* [link](https://doi.org/10.1177/1747021820949150) [TC]
  - What: cites Parker et al. 2019 as "adults and children require corrective saccades following 51.5% and 62.4% of return-sweeps, respectively". In its own adult data, undersweep fixations followed 63.3% of return sweeps on short lines and 83.2% on long lines.
  - Backs: shorter lines mean fewer corrective saccades and cleaner return-sweep detection.
  - Limits: a secondary citation of the 2019 numbers.
- **Parker, Kirkby & Slattery 2020 — Undersweep fixations during reading in adults and children.** *Journal of Experimental Child Psychology 192, 104788.* [link](https://doi.org/10.1016/j.jecp.2019.104788) [R]
  - What: in children's data, words that received an undersweep fixation were skipped more and had shorter gaze durations later. The mechanisms for crossing line boundaries develop early.
  - Backs: treat undersweep fixations as part of the line start, not as noise.
  - Limits: abstract only. The 52% and 68% figures are attributed to this paper's text in search snippets, which were not opened.
- **Adedeji, Vasilev, Kirkby & Slattery 2022 — Return-sweep saccades in oral reading.** *Psychological Research 86(6), 1804–1815.* [link](https://doi.org/10.1007/s00426-021-01610-6) [R]
  - What: skilled adults reading aloud make return sweeps that launch nearer the line end and land nearer the line start, with *more* corrective saccades and longer fixations than in silent reading.
  - Backs: if the product asks for reading aloud, retune the return-sweep and correction thresholds, and do not compare across reading modes.
  - Limits: adults; abstract only.

## 7. Fairness: who tracks worse

- **Nyström, Andersson, Holmqvist & van de Weijer 2013 — The influence of calibration method and eye physiology on eyetracking data quality.** *Behavior Research Methods 45(1), 272–288.* [link](https://doi.org/10.3758/s13428-012-0247-4) [R]
  - What: tower-mounted IR tracker. Quality improved when participants themselves signalled that they were fixating a calibration target. Glasses, contact lenses, eye colour, eyelashes and mascara affected data quality.
  - Backs: let the reader confirm each calibration dot (for example by pressing a key). Record glasses, contact lenses and makeup as quality covariates.
  - Limits: abstract only, no numbers seen. An IR lab tracker, not a webcam.
- **Blignaut & Wium 2014 — Eye-tracking data quality as affected by ethnicity and experimental design.** *Behavior Research Methods 46(1), 67–80.* [link](https://doi.org/10.3758/s13428-013-0343-0) [R]
  - What: African, Asian and Caucasian participants on a remote IR tracker. Accuracy and precision were worse for Asian participants, with no significant difference between African and Caucasian. Operating distance had the largest effect for every group. Large gaze angles reduced trackability for African participants.
  - Backs: control viewing distance and keep text near the screen centre. Stratify quality by group; eyelid shape is a plausible factor for any camera tracker.
  - Limits: abstract only; IR hardware, not a webcam.
- **RealEye 2026 — RealEye Webcam v3 accuracy across skin tones.** *Vendor support page, updated 16 Sep 2026 (not peer-reviewed).* [link](https://www.realeye.io/support/realeye-accuracy-across-skin-tones) [R]
  - What: more than 5,000 sessions and 708,272 valid samples. Error is a percentage of the **screen diagonal**: overall median 6.7%, mean 8.0%. Median by group: White 5.3% (lowest), Black 9.1% (highest), a gap of 3.8 points. Groups are "machine-classified apparent skin tone" from the first webcam frame, not self-report. Outliers were removed.
  - Backs: a direct signal that webcam gaze error can be about 1.7× worse for darker apparent skin tones. Measure and report calibration error by group and lighting, and check lighting before reading.
  - Limits: **vendor data**, not peer-reviewed; a proprietary model, not MediaPipe or WebGazer; the other groups' figures appear only in images.
- **Akgül, Şahin & Kalkan 2026 — Investigating bias and fairness in appearance-based gaze estimation.** *IEEE FG 2026; arXiv 2604.10707.* [link](https://arxiv.org/abs/2604.10707) [R]
  - What: the first broad fairness benchmark of appearance-based gaze models. It finds "significant performance disparities" across ethnicity and gender, and standard mitigation helped little.
  - Backs: do not assume a pretrained gaze model is fair. Per-user calibration and per-group reporting are needed.
  - Limits: abstract only; no numbers seen.

## 8. Reliability of reading eye-movement measures

- **Carter & Luke 2018 — Individuals' eye movements in reading are highly consistent across time and trial.** *Journal of Experimental Psychology: Human Perception and Performance 44(3), 482–492.* [link](https://doi.org/10.1037/xhp0000471) [R]
  - What: 39 adults read Provo paragraphs in 2 sessions 1 month apart. Means and SDs of fixation duration, saccade amplitude, FFD, gaze duration, total time, go-past, skipping, refixation and regression probability all correlated highly across sessions and trials. As summarised by Staub 2021, the reliability of frequency, predictability and length effects was above r=.6 for FFD and gaze duration and above .5 for skipping and regressions.
  - Backs: a reader's *global* measures are stable, so comparing a reader with themselves over sessions is defensible in a lab.
  - Limits: lab tracker with adults; abstract plus Staub's summary.
- **Staub 2021 — How reliable are individual differences in eye movements in reading?** *Journal of Memory and Language 116, 104190.* [link](https://doi.org/10.1016/j.jml.2020.104190) [TC]
  - What: split-half reanalysis of two large adult experiments. *Basic* measures were highly reliable: regression proportion r=.75 and .76, and FFD, gaze duration and skipping at least .83. *Experimental effects* were generally poorly reliable. Predictability was poor on every measure; frequency on gaze duration was reliable only in raw ms; visual contrast was quite reliable.
  - Backs: report a reader's global measures (speed, mean fixation duration, regression rate, return sweeps), not per-reader "effect sizes" such as a frequency effect.
  - Limits: a lab EyeLink with adults. Webcam noise will lower these values.
- **Park, Song, Eom & Kim 2024 — Reliability of a tablet computer-based dyslexia screening application using an eye-tracking system.** *Annals of Child Neurology 32(2), 99–104.* [link](https://doi.org/10.26815/acn.2023.00360) [TC]
  - What: 200 children aged 8–13, Galaxy Tab S5e, VisualCamp SeeSo SDK 3.0.0, 5-point calibration plus a check on 9 words, two texts read twice. ICC (two-way mixed, single, absolute agreement): fixation frequency 0.83, mean fixation time 0.82, gaze reading speed 0.76, regression ratio 0.75, saccade length 0.72.
  - Backs: camera-based, text-level reading measures in children can be fairly reliable across repeats.
  - Limits: retest interval not reported; validity not established (the authors say so). **The paper frames itself as dyslexia "screening". Cite it only for reliability and never echo that framing (see `docs/claims.md`).**

## Could not verify

- **Holmqvist, Nyström & Mulvey 2012, "Eye tracker data quality: what it is and how to measure it"** (ETRA '12, pp. 45–52, doi 10.1145/2168556.2168563). The bibliographic record was confirmed (Lund portal, Semantic Scholar), but the ACM page returned 403 and no abstract was available. Its definitions were not checked. Dunn et al. 2024 covers the same reporting point.
- **Hofmeister, Heller & Radach 1999, "The return sweep in reading"** (in *Current Oculomotor Research*, Springer, pp. 349–357, doi 10.1007/978-1-4757-3054-8_49). Only the Crossref record was seen; the chapter was paywalled. Its findings (landing shifts with line length, undershoot) are known only from secondary citations.
- **Cohen 2013 (FixAlign)**. The paper itself was not opened; it is known only from citations in Carr et al. 2022 as the regress-type approach.
- **The original Parker et al. 2019 corrective-saccade percentages.** The full text (ScienceDirect, Bournemouth eprints, CORE) was blocked.
- **Bánki et al. 2022** (Frontiers in Psychology, doi 10.3389/fpsyg.2021.733933). The abstract was opened (infants aged 4–6 months, n=38, online data quality lower than lab), but it is left out as an entry: wrong age group, no reading, and the software is not named.
- **Semmelmann & Weigelt 2018 sample rate.** Only the abstract was seen.
- **A peer-reviewed gaze-accuracy study of MediaPipe iris landmarks.** Search found only an IEEE Access 2024 paper reporting about 1.1–1.3° with 5-point calibration (DOAJ page 403, not opened) and preprints. Treat MediaPipe gaze accuracy as unknown until it is measured in house.
- **Labvanced and Chiasm in peer review.** Kaduk et al. 2024 is peer-reviewed; the Chiasm validation is a preprint only.

## Corrections to the team's existing notes

1. **"Angele et al. 2025: fixation duration 177→175 ms from 1250→50 Hz" is misattributed.** Those numbers are from **Andersson, Nyström & Holmqvist 2010** (JEMR), Table 1: reading data from 10 participants at 1250, 250 and 50 Hz gave 177±83, 177±83 and 175±85 ms. Angele 2025 recorded at 250–2000 Hz and simulated 125, 50 and 31.25 Hz. It never used 1250 Hz and reports no 177/175 figures.
2. **"FFD not surviving 31.25 Hz" is roughly right but understates the problem.** In Angele's main one-block analysis, the word-frequency effect on FFD was not detected at 125 Hz *or below*, including 50 Hz. Pooling all blocks recovered it at 50 Hz but not at 31.25 Hz. Gaze duration and total viewing time survived at 31.25 Hz. All of this comes from simulated downsampling of a chin-rest EyeLink, which is a best case for webcams.
3. **Prystauka et al. 2024, 19.7 Hz: verified** (SD 6.4, range 5.5–30.1 Hz). It holds only *after* excluding sessions below 5 Hz; the raw range was 0.4–30.1 Hz.
4. **Kandel & Snedeker:** "about 38% of screen" is **verified** (settled offset in % of screen distance; adults about 30%). "About 10 Hz" is only derived from a 96 ms mean inter-sample interval in Experiment 1; the paper gives no Hz figure for Experiment 2. "300–600 ms lag" is better put as: above chance from **300 ms**, settled at about **500 ms**. The citable year is **2025** (JCL 52(3)); it was online in 2024.
5. **Parker et al. 2019, "52% adults / 68% children":** the lab's own later paper (Parker & Slattery 2021, QJEP) cites the same study as **51.5% and 62.4%**. 52/68 appears in another citing paper. Until the original is checked, say "about half of adults' and about 60–70% of children's return sweeps are followed by a corrective saccade".
6. **RealEye 5.3% → 9.1%: verified** as the *median* error in % of the **screen diagonal**, Webcam v3, more than 5,000 sessions. Groups are machine-classified *apparent skin tone*, not ethnicity. Label it as vendor data (page updated Sept 2026).
7. **CONF-LA 78.5% against attach 67.4%: verified**, from Kaltenberger et al. 2026 (arXiv 2605.00033, accepted at ETRA 2026). These are **synthetic degradations of 1000 Hz EyeLink data** (short fixations removed plus noise), not webcam data. In strict real time (S=1) CONF-LA dropped to **68.8%**, close to attach.
8. **Holmqvist et al. 2023 (BRM "empirical foundations for a minimal reporting guideline") has been retracted** (BRM 56(1):511–512, 2024). Cite **Dunn et al. 2024** for "report accuracy/precision in degrees".
9. **"Saxena et al. 2024 review" is not a review.** It is an empirical comparison of deep models (n=65; best 2.44° accuracy, 0.47° RMS precision).
10. **"Ablavatski et al. 2020" is a pupil-tracking paper for puppetry**, and neither it nor Kartynnik 2019 reports gaze accuracy. The fairness numbers come from the **Face Mesh V2 model card**: landmark error across skin tones 2.49–2.90% IOD. That is landmark error, not gaze error.
11. **Park et al. 2024 SeeSo ICC 0.72–0.83: verified.** The retest interval is not reported, and the paper is framed as "dyslexia screening", a wording the project must not repeat.
12. **The Brazilian *einstein* 2025 study: verified** (22 children aged 10–12, Vitória da Conquista). It used GazeRecorder on **comic strips**, not lines of text. Validation was on only 3 adults, accuracy is in % of image size, and about 45% of recordings were lost.
13. **Yang & Krajbich 2021 rate:** the paper says "50 Hz", but its measured mean interval of 24.85 ms is about **40 Hz**, and only with a modified WebGazer. Stock WebGazer slowed to intervals of almost 1 s over a session.
14. **Papoutsaki 2016 "4.17°"** comes from a 4-person in-lab check; the online study (n=76) reported only pixels (about 175 px).
