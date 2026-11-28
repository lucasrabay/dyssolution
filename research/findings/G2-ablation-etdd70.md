# G2. Does the line-level gaze pipeline, at webcam quality, tell the two ETDD70 groups apart better than total reading time alone?

Answered by: Claude Code session (for Pedro Veloso and Lucas Rabay) · Date: 2026-11-28 · Confidence: **not answered yet**. Steps 1 to 3 are done. The accuracy comparison is written and has been run only on shuffled labels. It waits for Lucas to review the validation split.

**Status: interim.** The section "Does gaze beat the stopwatch?" is empty on purpose. Nobody has looked at accuracies on the real labels.

## Answer

Not answered yet. What is known so far: on this dataset, the pipeline we ship (pipeline as of commit `c63d3f1`, pull request #25 included) refuses **37% of the readings even on the clean lab data**. All of these refusals are `line-count-mismatch`. Rate, noise and drift barely change that share. Refusals hit the children with dyslexia more often: 57% of them were measurable against 69% of the others on clean data, and 54% against 69% at 30 samples per second. With 35 children per group that gap is not distinguishable from chance (Fisher p = 0.46 and 0.33). It still matters for the comparison: B and C can only run on children who read in a way the sweep counter can follow.

This describes how one pipeline behaves on one Czech dataset, read aloud on a 250 Hz lab tracker. It says nothing about any individual reader, and it is not a claim about what the product can detect.

## What it changes in the product

Provisional, until step 4 is run:

- **Line counting is the bottleneck, not webcam quality.** At 30 per second, white noise up to 2° and a slow drift up to 4° do not move the share of readings measurable (61–62% in every 30 Hz condition, against 63% on the lab data). What refuses readings is reading behaviour: a look back to the end of the previous line after the return sweep, a line read again, or a line change made in several shorter jumps. The counter cannot tell these from a line change (`F3`). On a 7-line text read aloud by 9–10-year-olds, that is a third of the readings.
- **The exit sweep of #25 never fired here, and nothing was lost.** In ETDD70 the closing cross is right of and below the last line, at about (1533, 895) px. The move to it goes rightward, so it is never taken for a line change. #25 neither helps nor hurts on this data (identical rows with `endGraceMs` 2500 and 0). The false refusal it guards against comes from our layout, where the eyes leave the text to find the key, so it is still worth keeping.
- **2° of sample-to-sample noise breaks the fixation measures, not the line count.** I-DT at 1.5° dispersion splits fixations: the median fixation count goes from 172 to 316 and the mean fixation duration from 457 to 142 ms. The children keep their order (Spearman ρ 0.93 with the clean values), so they may still carry information. Their values no longer mean "fixations" in the usual sense, though, and they must not be compared with lab norms.
- **Mean first fixation of a line does not survive 30 per second, even with no noise** (ρ 0.41 with the clean value; 0.02–0.44 under noise). This agrees with the literature's advice not to build on first-fixation duration. It should not be shown as a measure.
- **15 per second: every reading is refused** by `minSamplesPerSecond` (20). With that limit removed, the line count does as well as at 30 per second (63% measurable). The fixation measures hold (ρ 0.98–0.99), regressions less so (0.89), and the first-fixation measure fails (0.10). On this data, the rate limit is not what protects the line count. Whether to keep it rests on the dot check and on what the fixation measures mean, not on this experiment. `config.ts` is not changed here.

## Evidence

All numbers below are aggregates over the 70 children (35 + 35) of ETDD70, task T4 (meaningful text, 7 lines, 100 words, read aloud). Per-child rows are kept under `research/sessions/` and never committed. How to rerun: `research/ablation/README.md`.

| Source | Language | Age group | Sample size | Eye tracker and sampling rate | What it found |
|---|---|---|---|---|---|
| ETDD70 (Dostalova et al. 2024, v2 2025), Zenodo [10.5281/zenodo.17513247](https://doi.org/10.5281/zenodo.17513247), CC BY 4.0; SISAP 2024 paper [10.1007/978-3-031-75823-2_3](https://doi.org/10.1007/978-3-031-75823-2_3) | Czech | 9–10 | 70 | SMI, 250 Hz, binocular | Raw gaze degraded and run through `analyzeRecording` and `gazeResult`; tables below |

### The conditions

The three knobs are separate. Full definitions are in `research/ablation/README.md` and `extract.ts`.

- **Rate:** resampled by time to 30 or 15 per second, taking the nearest lab sample. Track loss stays invalid.
- **Noise:** white Gaussian, independent per sample, vertical SD 1.5 times horizontal. The value is the RMS sample-to-sample distance it produces, the package's precision measure, checked at 0.401° and 2.004°. 0.4° and 2° are the two estimators of prototype session 3.
- **Drift:** an offset growing linearly from 0 to 2° or 4° over the reading, in a random direction for each seed.
- **Seeds:** 20 for every condition with noise or drift. Ranges over seeds are shown where they vary.
- **Fixed for every condition:** `ScreenGeometry` gives 37.1168 px per degree, checked with `degToPx`. The dot check is taken as passed, because ETDD70 has none.

### Share of readings measurable, by condition, group and reason

| Condition | Measurable, all | Non-dyslexic | Dyslexic | `line-count-mismatch` | `low-sample-rate` | `too-few-fixations` |
|---|---|---|---|---|---|---|
| clean, 250/s | 63% | 69% | 57% | 37% | 0% | 0% |
| 30/s, no noise | 61% | 69% | 54% | 39% | 0% | 0% |
| 30/s, 0.4° | 62% (61–63%) | 69% | 54% (54–57%) | 39% (37–39%) | 0% | 0% |
| 30/s, 2° | 62% (61–63%) | 69% | 55% (54–57%) | 38% (37–39%) | 0% | 0% |
| 30/s, 0.4°, drift 2° | 61% | 69% | 54% | 39% | 0% | 0% |
| 30/s, 0.4°, drift 4° | 61% | 69% | 54% | 39% | 0% | 0% |
| 30/s, 2°, drift 2° | 62% (61–63%) | 69% | 55% (54–57%) | 38% (37–39%) | 0% | 0% |
| 30/s, 2°, drift 4° | 62% (61–63%) | 69% | 55% (54–57%) | 38% (37–39%) | 0% | 0% |
| 15/s, 0.4°, `QUALITY_LIMITS` | **0%** | 0% | 0% | 37% | **100%** | 0% |
| 15/s, 0.4°, rate limit relaxed | 63% | 69% | 57% | 37% | 0% | 0% |

`check-failed` is 0% everywhere because the dot check is not simulated. The reasons can overlap: a 15/s reading can be refused for both rate and line count.

### Line changes found (6 expected)

| Condition | 5 or fewer | 6 | 7 | 8 or more | Exit sweep set apart (#25) |
|---|---|---|---|---|---|
| clean, 250/s | 3 (4%) | 44 (63%) | 15 (21%) | 8 (11%) | 0 |
| clean, 250/s, `endGraceMs: 0` | identical | | | | |
| 30/s, no noise | 4% | 61% | 23% | 11% | 0 |
| 30/s, 2° | 4% | 62% (61–63%) | 23% (21–23%) | 11% | 0 |

On clean data, by group: 6 found for 24 of 35 non-dyslexic children and 20 of 35 dyslexic children. 8 or more were found for 2 against 6.

What the miscounts are, from the sweep times and the shipped fixations of the children concerned. These are examples, not a full classification:

- **Too many:** a look back to the end of the previous line right after a return sweep, then a second sweep. Child 1040 at 48.3 s and 49.3 s: the authors' fixations place the gaze back at x 1408 at the height of line 5 between the two. Child 1019 does the same around 56–57 s.
- **Too few:** a line change made without a leftward jump of 0.45 of the line width. Child 1626 goes from line 6 to 7 with a 421 px drop; the threshold is 540 px.

Neither is a pipeline bug. Both are the counting method's stated assumption, that every line is read once and every line change is a full sweep, failing on real children's reading.

### Agreement of our line assignment with the dataset's `aoi_line`

`aoi_line` is the authors' corrected label, a reference and not ground truth. Each of our fixations is matched to the shipped fixation that contains its midpoint.

| Condition | Assignment | Same line, pooled over fixations | Median child (IQR) | Readings whose line count matched |
|---|---|---|---|---|
| clean, 250/s | sweeps (shipped) | 85% | 99% (77–100%) | 97% |
| clean, 250/s | height | 95% | 98% (95–99%) | 96% |
| 30/s, 2° | sweeps | 83% | 100% (73–100%) | 96% |
| 30/s, 2° | height | 87% | 90% (86–92%) | 88% |
| 30/s, 2°, drift 4° | sweeps | 83% | 100% (73–100%) | 97% |
| 30/s, 2°, drift 4° | height | 56% | 53% (38–76%) | 57% |

When the count matches, counting gives the authors' line to 96–97% of fixations, whatever the degradation. When it does not match, the readings fall to the lower quartile. Assignment by height is better on lab data but collapses with drift, as `F3` and the prototype predicted.

### How the measures move (pooled over groups, measured readings)

Median, and Spearman ρ across children with the clean value. Seeds are averaged per child first, and only children measured in both conditions are counted. Deliberately not split by group.

| Condition | Fixation count | Mean fixation, ms | Mean first fixation of a line, ms | Regressions |
|---|---|---|---|---|
| clean, 250/s | 172 | 457 | 161 | 16 |
| 30/s | 169, ρ 0.99 | 428, ρ 0.99 | 200, ρ 0.41 | 14, ρ 0.94 |
| 30/s, 0.4° | 182, ρ 0.99 | 390, ρ 0.99 | 195, ρ 0.36 | 15, ρ 0.95 |
| 30/s, 2° | 316, ρ 0.93 | 142, ρ 0.93 | 124, ρ 0.33 | 25, ρ 0.76 |
| 30/s, 0.4°, drift 4° | 182, ρ 0.99 | 392, ρ 0.99 | 207, ρ 0.36 | 14, ρ 0.95 |
| 30/s, 2°, drift 4° | 317, ρ 0.93 | 142, ρ 0.95 | 124, ρ 0.16 | 24, ρ 0.77 |
| 15/s, 0.4° (rate limit relaxed) | 167, ρ 0.98 | 413, ρ 0.99 | 352, ρ 0.10 | 10, ρ 0.89 |

**Does "measurable" select on reading time?** Pooled over groups, the median total reading time is 86 s (IQR 67–132) for measurable readings and 89 s (67–134) for refused ones on clean data. At 30 per second it is 85 s against 93 s. There is no large selection on speed overall. Model A is still compared with C on exactly the same children.

### Does gaze beat the stopwatch? (pending)

Not run on the real labels. The evaluation (`research/notebooks/ablation_eval.py`) is fixed in advance:

- **Models:** (A) log total reading time; (B) the gazeResult measures: fixation count, mean fixation, mean first fixation of a line, regressions and time on each of the 7 lines, logged; (C) A and B together; B on clean data as the ceiling.
- **Fitting:** L2 logistic regression with C = 1, not tuned. Scaling is fitted on each training fold.
- **Validation:** 5-fold stratified cross-validation by child, repeated 10 times.
- **Uncertainty:** a bootstrap interval over children that refits the whole cross-validation in each resample, a permutation test with 200 shuffles, and a paired bootstrap interval for C − A on the same children.
- **Not-measurable readings:** not filled in. B and C run on the measurable children, and A is run on all 70 and on those same children.

Check on shuffled labels (labels permuted across children before anything is fitted):

Two runs, each on shuffled labels permuted across children before anything is fitted.

**Run 1: point estimates and the permutation test.** 100 shuffles; the permutation test ran on the first 20, with 200 inner shuffles each. The interval column is the first version of the bootstrap, kept here to show why it was replaced.

| Condition | Model | Mean AUC (SD) | Mean accuracy | Larger-group share | Old 95% CI contains 0.5 | Permutation p < 0.05 | Median p |
|---|---|---|---|---|---|---|---|
| clean, 250/s | A, all children | 0.468 (0.078) | 0.480 | 0.500 | 67% | 1 of 20 | 0.58 |
| clean, 250/s | A, same children | 0.456 (0.101) | 0.510 | 0.537 | 70% | 1 of 20 | 0.52 |
| clean, 250/s | B | 0.496 (0.109) | 0.513 | 0.537 | 86% | 0 of 20 | 0.36 |
| clean, 250/s | C | 0.496 (0.109) | 0.512 | 0.537 | 87% | 1 of 20 | 0.38 |
| 30/s, 2° | A, all children | 0.468 (0.078) | 0.480 | 0.500 | 68% | 0 of 20 | 0.52 |
| 30/s, 2° | A, same children | 0.461 (0.104) | 0.510 | 0.538 | 65% | 0 of 20 | 0.49 |
| 30/s, 2° | B | 0.488 (0.113) | 0.506 | 0.538 | 83% | 1 of 20 | 0.48 |
| 30/s, 2° | C | 0.488 (0.113) | 0.505 | 0.538 | 84% | 0 of 20 | 0.48 |

**Run 2: the bootstrap with refitting** (`--check --shuffles 30 --perm-checks 0`). 30 shuffles with 200 resamples each; the permutation code is unchanged from run 1, so it was not run again.

| Condition | Model | Mean AUC (SD) | Mean accuracy | Larger-group share | 95% CI contains 0.5 |
|---|---|---|---|---|---|
| clean, 250/s | A, all children | 0.484 (0.077) | 0.497 | 0.500 | 30 of 30 |
| clean, 250/s | A, same children | 0.463 (0.079) | 0.502 | 0.537 | 30 of 30 |
| clean, 250/s | B | 0.491 (0.108) | 0.505 | 0.537 | 30 of 30 |
| clean, 250/s | C | 0.491 (0.108) | 0.505 | 0.537 | 30 of 30 |
| 30/s, 2° | A, all children | 0.484 (0.077) | 0.497 | 0.500 | 30 of 30 |
| 30/s, 2° | A, same children | 0.447 (0.090) | 0.495 | 0.541 | 30 of 30 |
| 30/s, 2° | B | 0.489 (0.105) | 0.505 | 0.541 | 30 of 30 |
| 30/s, 2° | C | 0.490 (0.105) | 0.507 | 0.541 | 30 of 30 |

**Positive controls.** A feature planted from a shuffled label with d′ = 1 is found in both runs: AUC 0.75 (old interval 0.63–0.87) and 0.85 (refitted interval 0.73–0.93), permutation p 0.005 both times. The expected AUC is about 0.76; the two runs draw different noise for the planted feature. The hand-written logistic regression matches sklearn's `StandardScaler` + `LogisticRegression(C=1)` to 1e-7 in predicted probability.

**What the checks show:**

- **Point estimates and the permutation test behave.** AUC and accuracy sit at chance. Read accuracy against the larger-group share, since the measurable children are not 35/35. The permutation test rejects at about the nominal 5%.
- **Model A sits slightly below 0.5 (0.45–0.48).** This is the known pessimistic bias of cross-validated AUC under the null on small samples: a fold's training set has the opposite imbalance to its test set.
- **The first bootstrap was too narrow, and it has been replaced.** It resampled children's out-of-fold predictions without refitting, and contained 0.5 in only 65–87% of null runs. The new one draws children with replacement and refits the whole cross-validation on each resample (5 folds × 2 repeats, 1,000 resamples). Every copy of a child stays on one side of each split, so no child is both trained and tested on. A, B and C share each resample and its splits, so the C − A interval is paired. On the null it contained 0.5 in 30 of 30 runs. With 30 runs this cannot tell exact 95% coverage from somewhat more, so the interval may be a little conservative. That errs on the side of not calling a difference real.

## Limits

- **Not yet the answer.** See the status line above.
- **Czech, read aloud, lab tracker, one text.** The degradation imitates rate, white noise and slow drift. It does not imitate head movement, lighting, motion blur, frame-time jitter, an estimator's own smoothing, or noise that is correlated from sample to sample, as real webcam noise is.
- **7 lines.** Our layout has 3 to 5. With fewer lines there are fewer chances to miscount, so the refusal rate here is probably an overestimate for our texts. That has not been measured.
- **The dot check is not simulated.** In the product a reading can also be refused for `check-failed`, which this experiment cannot show.
- **The extra and missing sweeps were read from a handful of children**, not classified for all 26 miscounted readings.
- **70 children.** A gap of 12 points in the share measurable between groups is within chance at this size. Differences in accuracy of a few points will not be distinguishable either.
