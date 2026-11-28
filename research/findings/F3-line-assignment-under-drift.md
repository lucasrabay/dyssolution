# F3. Which methods assign fixations to text lines when the vertical signal is noisy or drifts, and do any cope with re-reading and line skipping?

Answered by: Claude Code research session (for Lucas Rabay) · Date: 2026-11-28 · Confidence: medium. The methods and their failure modes are well documented on laboratory data; none has been tested on real webcam data, so how they behave on ours is inference.

## Answer

About a dozen methods exist, and the benchmark that compares them (Carr et al. 2022) finds a trade-off none of them escapes: the methods that ignore gaze height survive any amount of drift but assume the text is read once in order, and the methods that tolerate re-reading need a vertical signal good enough to tell lines apart. Our sweep counter is the first kind (their `segment`), and its known failure is the one we feared: one long regression taken for a return sweep shifts every later line by one. The only method built to give a per-fixation confidence and to leave a fixation unassigned (CONF-LA, 2026) handles re-reading well in simulation and breaks under strong drift; under a simulated webcam-like degradation it reached 78.5% when it can look ahead and 68.8% when it must decide fixation by fixation. Both of the teammate's numbers are in the source.

No method has been evaluated on real webcam recordings. That is a gap in the literature, not a failed search.

## What it changes in the product

**The disputed figure, settled.** `research/answers-2026-11-28.md` (A2 and §8 item 2) should read: on the Carr dataset degraded to 30 Hz with added vertical noise, nearest-line assignment (`attach`) got 67.4% in every mode; CONF-LA got 78.5% post hoc and with 10-fixation segments, and 68.8% in pure real time (one fixation at a time). Source: Kaltenberger et al. 2026, Table 1. Two corrections to how the doc uses it:

- It is not a ceiling. It is one synthetic stress test, and a mild one: vertical noise of 10 px standard deviation on 64 px lines. Our session 3 drifted about 270 px on 66 px lines, roughly four lines. Position-based methods would do worse than 78.5% on that; methods that ignore height are not affected by it at all.
- The table compares only `attach` and CONF-LA. The sequential methods (`segment`, `warp`), the family our counter belongs to, were not run on the degraded data.

**What to build first.** A line tracker shaped like CONF-LA, written in TypeScript in `packages/gaze/src/analysis`, run after the reading ends (their post hoc mode, which is also their most accurate):

- Hidden state: the line index. Known number of lines, start on the first.
- Transitions: stay on the line, go to the next, go back. CONF-LA's defaults are 0.85 / 0.10 / 0.03, switched to 0.05 / 0.90 when a return sweep is seen. We already detect sweeps (`detectReturnSweeps`); use that as the switch instead of their saccade-velocity estimate, which we cannot measure at 30 samples per second.
- Output per fixation: the most probable line and its posterior. Below a threshold the fixation gets `line: null`, which the `Fixation` type already allows.
- Code to port from: `code/algorithms.py` in https://gitlab.lrz.de/hctl/conf-la (Python, CC BY 4.0, public; the paper's appendix A has the equations).

Two changes are needed for our data, and both are our inference, not something the paper tested:

1. **Do not feed it absolute gaze height.** CONF-LA scores each fixation by its distance to each line's centre and adapts the offset by 1% per segment. In its own simulations accuracy fell to 31–34% at high drift and 17–30% at high slope. With our drift the height term would be wrong most of the time. Use the *change* in height across a candidate sweep instead, in units of line spacing, measured over about a second each side: about +1 for a normal line change, about 0 for a long regression inside the line or a re-read of the same line, about +2 for a skipped line, negative for a jump back up. Slow drift cancels out of a difference. Carr et al. suggest exactly this cue for improving `segment` ("a movement downward by a relatively predictable amount"), and Slice uses a similar gap test to detect skipped lines.
2. **Treat the posterior as a gate, not a number to show.** The authors report the scores are poorly calibrated (expected calibration error 0.173 post hoc, 0.160 with segments) and "not reliable enough for direct downstream use". Use it to decide assigned or not; do not put it on a results page.

If the height difference turns out to carry no information on our sessions either, the tracker reduces to the sweep counter plus an honest uncertainty: after an ambiguous leftward jump the later lines become unassigned instead of silently shifted. That alone is worth having, because the current counter fails without saying so.

**What to run beside it.** Carr's `warp` (dynamic time warping of the fixation sequence against the word centres in reading order), from `algorithms/Python/drift_algorithms.py` in https://github.com/jwcarr/drift (Python, R and Matlab; CC BY 4.0). It was the most accurate method on their natural data (median 97.3%), ignores height, and is more forgiving than `segment` about which jump is the sweep. It cannot represent a re-read or skipped line either. Use disagreement between the two as the low-confidence signal: Carr et al. recommend running several algorithms and inspecting where they differ, and the DIST paper gets its best result from a vote.

**What not to build.**

- Anything that matches lines by nearest height (`attach`, `chain`). Our own check gave 0–54% right.
- `compare` (matching each gaze line to a text line by horizontal shape). Median 61.2% on natural data; Carr et al. call it a dead end.
- DIST (transformer). 98.17% average on hand-corrected research datasets, but it needs model weights at run time and labelled trials like ours to train on, and CONF-LA's authors note it excludes non-reading fixations. Not for this weekend, and not without webcam training data.

**Layout.** The evidence favours fewer lines per screen than our eight:

- With a 30 Hz infrared tracker and unrestrained 8–9-year-olds, position alone put 90% of fixations on the right line for 90% of children only at five lines per screen (nine children's data); a post hoc algorithm held 95–96.6% at spacings from six to twelve line slots per screen (Špakov et al. 2019). That tracker's stated accuracy was 0.4°, against our roughly 2°.
- With a webcam, vertical error against an EyeLink was 3.50° (SD 3.83°) with 3–4 lines on a monitor and 0.35° (SD 2.32°) with 2 lines on a laptop (Serrano-Carot et al. 2026).

So four or five lines per screen with a page turn between screens is the defensible layout, which matches the 3–5 lines in the teammate's B4. Each page turn also resets the count, so a miscount cannot carry across the whole text.

**The rule about reading once, top to bottom, stays** (`prototype-sessions.md`). No method removes it at our data quality. What changes is that a session where it was broken is detected and its later lines are reported as not measurable, in line with the existing rule in `docs/claims.md` about not giving a result when quality checks fail.

**How to check it before trusting it.**

- `synthetic.ts` plans within-line regressions only. Add a planned re-read of a line and a planned skip, plus slow vertical drift of several line spacings, mirroring the five distortions in Carr's simulation (noise, slope, shift, within-line and between-line regression). The tracker must leave the affected lines unassigned or get them right; it must never shift the rest silently.
- Record two or three sessions where the reader re-reads line 3 and skips line 5 on instruction. That is the ground truth nobody has published for a webcam.

**Licences.** Both repositories to port from are CC BY 4.0: attribution is required, and the port should be listed in `docs/decisions/` next to the dysdetect record. Do not copy from Eyekit, which packages the same algorithms under GPL-3.0, while the project licence is undecided (issue #12).

## Evidence

All sources below were opened and read; numbers are from the papers' own text and tables.

| Paper | Language | Age group | Sample size | Eye tracker and sampling rate | What it found |
|---|---|---|---|---|---|
| Carr, Pescuma, Furlan, Ktori & Crepaldi (2022), Algorithms for the automated correction of vertical drift in eye-tracking data, *Behav Res Methods* 54:287–310. https://pmc.ncbi.nlm.nih.gov/articles/PMC8863743/ · code https://github.com/jwcarr/drift | Italian | Children 8–11 and adults | 48 hand-corrected trials (24 child, 24 adult) from 877; passages of 10–13 lines | EyeLink 1000 Plus, 1000 Hz | The lead from memory is confirmed. Ten algorithms in three families. Sequential (`segment`, `warp`) ignore height: invariant to noise, slope and shift, and "fundamentally cannot handle between-line regressions". Relative-positional (`cluster`, `merge`, `regress`, `stretch`) tolerate regressions and need separable lines. Absolute (`attach`, `chain`, `split`) are worst under drift. Median accuracy about 95%; `warp` 97.3%, `attach` 92%, `compare` 61.2%. `segment`: 97.3% on adults, 81.3% on children; a large regression read as a sweep gives "a catastrophic off-by-one error". Worst trials fall to 10–30% for any algorithm. "No one killer app." |
| Kaltenberger, Chen, Thaqi & Kasneci (2026), Sure about that line? Approaching confidence-based, real-time line assignment in reading gaze data. arXiv 2605.00033v1, read in full; the header gives the published version as DOI 10.1145/3803540 (ETRA 2026), not opened. https://arxiv.org/html/2605.00033v1 · code https://gitlab.lrz.de/hctl/conf-la | Italian (Carr data); German (MECOde) | Children 8–11 and adults; adults | 48 trials; 648 trials | EyeLink 1000 Plus, 1000 Hz. "Low-fidelity" is the same fixations with those under 33.3 ms dropped, times snapped to a 30 Hz clock, and vertical noise added (SD 10 px, slope 0.02, shift 0.02) | CONF-LA: a hidden Markov model over lines with Gaussian height likelihood and reading-behaviour transitions; assigns only above a confidence threshold. Median accuracy, `attach` vs CONF-LA: Carr 93.5% vs 96.6% (post hoc), 97.8% (10-fixation segments), 95.6% (real time). **Low-fidelity Carr: 67.4% vs 78.5%, 78.5%, 68.8%.** MECOde: 86.7% vs 90.3%, 91.5%, 88.5%. Simulated regressions: above 93% within-line and 94% between-line post hoc. Weakness: high slope (down to 17%) and high shift (down to 31%). Confidence scores miscalibrated (ECE 0.173 / 0.160). Parameters were fitted on the same 48 trials they report on; the authors ask for cross-validation and real webcam data. |
| Špakov, Istance, Hyrskykari, Siirtola & Räihä (2019), Improving the performance of eye trackers with limited spatial accuracy and low sampling rates for reading analysis by heuristic fixation-to-word mapping, *Behav Res Methods* 51:2661–2687. Author copy: https://homepages.tuni.fi/oleg.spakov/publications/Spakov_BRM_18.pdf | Finnish | Second grade, 8–9 | 23–24 children, 60 screens of 4–6 lines, in their classroom | myGaze n, infrared, 30 Hz, stated accuracy 0.4°; no head restraint | The only study at our sampling rate with children. Post hoc mapping agreed with two human judges on 96.2% of fixations (median), real-time mapping on 92.9%. Post hoc held 95–96.6% across all line spacings tested; real time fell from 93.6% to 88.2% as lines got closer. Position alone supports about five lines per screen. Source of Carr's `merge`. |
| Al Madi (2024), Advancing dynamic-time warp techniques for correcting eye tracking data in reading source code, *J Eye Mov Res* 17(1). https://pmc.ncbi.nlm.nih.gov/articles/PMC11067821/ | Java source code; English poem | Adults | EMIP trials; 24 GazeBase trials | "Medium-frequency" tracker (EMIP); EyeLink 1000 (GazeBase) | What happens when re-reading is the norm: every trial had regressions and 95–100% had between-line ones. `warp` fell to 38.7% (code) and 63.5% (poem). Hybrids that detect a regression, cut it out, warp the rest and place the regression by position gained 7.3–30.8 points (best 69.5% on code) and 9.4–12.4 points on the poem. No algorithm exceeded 75.9% on either dataset. |
| Glandorf & Schroeder (2021), Slice: an algorithm to assign fixations in multi-line texts, *Procedia Computer Science* 192. Author copy opened at psych.uni-goettingen.de · code in the popEye R package | German | Adults | 50 readers × 12 texts of 10–15 lines | EyeLink 1000, 1000 Hz | The one method that names line skipping as a design goal: a line with no run of fixations near it is marked skipped. Mean 95.3%, median 99.2% (nearest-line baseline 81.1%, 88.1%). Two participants had trials below 10%. Uses relative vertical position, so it needs lines that are separable. |
| Mercier et al. (2024), Dual input stream transformer for vertical drift correction in eye-tracking reading data. `[PREPRINT]` arXiv 2311.06095, read via https://ar5iv.labs.arxiv.org/html/2311.06095 | Several | Not checked per dataset | Nine hand-corrected datasets, 15,446 trials | Not checked per dataset; Carr and MECOde are EyeLink at 1000 Hz | Ensemble of the transformer with the classical algorithms: 98.17% average. Among classical methods a vote of all of them came first, then `cluster` and `merge`. Nearly all errors are off by one line. The code repository was not opened. |
| Serrano-Carot, Angele, Xu & Vasilev (2026), Webcams can be used to study eye movements during reading, *Behav Res Methods* 58(12):331. https://pmc.ncbi.nlm.nih.gov/articles/PMC13687295 | English; Spanish | Adults | 42; 24 | Labvanced webcam tracking at 60 Hz (first three at 30) recorded together with EyeLink 1000 Plus | Not a line-assignment method; the only measurement found of webcam vertical error during reading. Horizontal bias 0.25° (SD 5.08°) but vertical 3.50° (SD 3.83°), consistently overestimated, with 3–4 lines on a monitor; 0.10° and 0.35° (SD 2.32°) with 2 lines on a laptop. The authors avoided line assignment by using one- and two-line stimuli. |

Weaker sources, opened, for completeness:

- Hrynenko et al. (2024), Estimation and visualization of webcam eye tracking for text reading, CEUR Workshop Proceedings 3777. `[WORKSHOP PAPER]` https://ceur-ws.org/Vol-3777/short2.pdf. WebGazer, 30 fps camera, Ukrainian text, "several people". Share of gaze samples on the right line by font size and line spacing: 16–87%, not monotonic; best 84–87% at 32 pt with 2.5–3.0 spacing. Too small to rely on; it agrees in direction with our own check.
- `lance-lii/gaze-reader` on GitHub (MIT, TypeScript, MediaPipe). `[CODE, NOT A STUDY]` A webcam e-reader that tracks the line with a hidden Markov model, return sweeps and a learned vertical offset: the same design proposed above. Its README says it has been tuned on a simulator, "not yet on recordings of real people". Worth reading as an implementation; it is evidence of nothing.

Where the sources disagree:

- **Is `warp` the best choice?** Carr et al.: yes on prose read mostly in order (97.3%). Al Madi: no once re-reading is common (38.7–63.5%). Both are right for their data; which one ours resembles is what A2 could not answer.
- **Does more smoothing help?** CONF-LA gains nothing from looking ahead on the degraded data beyond 10 fixations (78.5% both ways) and loses 10 points without it. Špakov's real-time mapping lost only 3 points against post hoc, with a far more accurate tracker.

## Limits

- **No webcam data anywhere.** Every benchmark used an infrared tracker, all but one at 1000 Hz. The "30 Hz" in CONF-LA is laboratory fixations degraded afterwards, with fixation detection already done at full rate; the authors say this "does not replace evaluation on real webcam data". Our fixations are detected at 30 Hz or less from a signal with about 2° of error, and our vertical error is several times what any paper simulated.
- **No dyslexia, no Portuguese.** All readers were typical; languages were Italian, German, Finnish, English and Java. The teammate's A2 reports readers with dyslexia losing their place more often, downward. No line-assignment method has been tested on such readers, so the counter failing more often for them remains a risk we would have to measure ourselves.
- **Re-reading is simulated more than observed.** Carr's and CONF-LA's regression results come from synthetic scanpaths with one fixation per word. On natural data with frequent between-line regressions (Al Madi) nothing passed 75.9%.
- **Line skipping is barely covered.** Only Slice treats it explicitly, and reports no accuracy for skipped lines separately.
- **Children in the benchmarks are 8–11**, one fixation set of 24 trials. `segment`'s drop to 81.3% on them is the closest published analogue to our counter on a less fluent reader.
- **Not found:** an evaluation of any of these methods at 12–15 samples per second; a hand-labelled webcam reading dataset with lines; Bottos & Balasingam's Kalman-plus-HMM papers and Shangareev & Stupnikov (2025, a CNN) are cited by CONF-LA as related methods; they were not opened (the publisher page for the second returned no text), so they are not relied on here.

## Possible contract change (not proposed now)

Nothing above needs `packages/gaze/src/contract.ts` to change: an unassigned fixation is already `line: null`. If the team later wants the session record to say how much of each line was assignable (for example a share of fixations assigned per line, or a per-screen "lines could not be followed" flag), that is an addition to `SessionRecord` and needs a reviewer from each pair and a decision record.
