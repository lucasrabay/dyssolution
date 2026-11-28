# G2. Does the line-level gaze pipeline, at webcam quality, tell the two ETDD70 groups apart better than total reading time alone?

Answered by: Claude Code session (for Pedro Veloso and Lucas Rabay) · Date: 2026-11-28 · Confidence: medium. The pipeline under test is the shipped one and the analysis was fixed in advance. But this is one Czech dataset of 70 children read aloud on a lab tracker, and the intervals are wide.

**How it was run.** The evaluation was committed (`ab27231`) and checked on shuffled labels before the real labels were used. The real-label run was started at Pedro's request before Lucas had reviewed the split. Nothing in the analysis was changed after it. The split was reviewed afterwards, on 2026-11-28: no child is on both sides of a split, nothing is fitted before splitting, and every model is compared on the same folds. That review ran the code on made-up children; the numbers below have not been reproduced by a second person.

## Answer

**On ETDD70, gaze plus reading time separated the two groups better than reading time alone at lab quality and at the noise level of the steadier of our two estimators, but 44 children are too few to confirm the gain or to rule it out.**

- **Reading time alone** gives AUC 0.92 over all 70 children, and 0.90 on the 43–44 children whose gaze was measurable.
- **Gaze plus time, on those same children,** gives 0.95 on clean data, 0.94 at 30 per second, and 0.92 at 30 per second with 0.4° of noise, with or without drift. 0.4° is the noise of the MediaPipe estimator in the prototype's sessions.
- **At 2° of noise** (WebGazer-like) it gives 0.89–0.90, at or just below reading time alone.
- **The paired difference (C − A)** has a 95% interval that includes zero in every condition, and that reaches well above zero in the good ones: −0.02 to +0.12 on clean data, −0.05 to +0.11 at 30 per second with 0.4° noise, −0.09 to +0.07 at 2°.

So this data neither shows that gaze adds to the clock nor shows that it does not. A gain of up to about 0.1 in AUC is as compatible with it as no gain. A study of this size would miss a true gain of 0.05 most of the time (see Limits).

This describes how one pipeline separates two groups in one Czech dataset read aloud on a 250 Hz lab tracker. It says nothing about any individual reader, and it is not a claim about what the product can detect.

Separately, the pipeline refuses **37% of the readings even on the clean lab data**, all as `line-count-mismatch`, and it refuses the children with dyslexia more often: 57% of them were measurable against 69% of the others. That gap is within chance at this size (Fisher p = 0.46). It means the gaze models only ever see children whose reading the line counter could follow.

## What it changes in the product

- **Total reading time is the anchor, and gaze is shown beside it.** Keep showing total reading time next to every gaze measure, as `CLAUDE.md` already says. This data neither confirms nor rules out that gaze adds to reading time. What it supports saying: gaze plus time separated the groups better here (AUC 0.92–0.95 against 0.90), and the gain is not yet confirmed. What it does not support: that gaze is proven to separate the groups better than the clock, or that it does so at any webcam quality. `docs/claims.md` is not changed by this finding.
- **What gaze gives that the clock cannot,** whatever the answer on separation. This point is not from ETDD70. A clock cannot tell a silent reading from a text pressed through: in the first real session (T17 in `research/test-runs/README.md`) nine screens went by in under 2 seconds, and only the gaze record shows it. And gaze says where the time went, line by line. The measures behind that survive webcam quality, as the next point says.
- **Worth showing next to total reading time, as descriptions of one reading:** time per line and fixation count, both among the readings that were measurable (61–63% here). Time per line keeps the children's order in every condition tested (Spearman ρ of 0.99 or more, to two decimals, with the clean value on each of the 7 lines; table under "How the measures move"). Its value in seconds has not been checked under noise: it is the summed duration of the fixations on the line, so at 2° it probably shrinks as the fixations split, the way mean fixation duration does. Fixation count survives 30 per second and 0.4° noise (ρ 0.99), but at 2° its value inflates (median 316 against 172), even though the children keep their order (ρ 0.93). **Mean fixation duration** survives 0.4° (ρ 0.99) but not 2°: at 2° it measures the noise, with a median of 142 ms against 457 ms. **Mean first fixation of a line: drop it.** It does not survive 30 per second even without noise.
- **The estimator matters more than the frame rate.** At 0.4° of sample-to-sample noise the gaze models still come out above time alone (AUC 0.92 against 0.90, not confirmed). At 2° (WebGazer-like) the fixation measures stop meaning fixations and model B falls to AUC 0.89, at or below time alone. This favours the steadier estimator when both pass the dot check. Below 20 samples per second the readings are refused anyway; with that limit relaxed, 15 per second gives AUC 0.91.
- **A reading the line counter refuses has no gaze result,** and that is a third of the readings on this 7-line text. This is the largest loss in the whole experiment, larger than any webcam degradation (see below).
- **Model B is not a clean "gaze only" model.** It contains the time on each line, and on clean data those times add up to most of the total reading time. That is why B and C come out the same. What gaze adds beyond the clock is therefore the difference C − A, which this data cannot tell from zero or from a gain of about 0.1. A small gaze set with no time in it (share of time per line, fixations per second, regressions per line), chosen in advance, would be the sharper test. It would be exploratory, because the labels have now been seen.

The findings from step 3 still hold:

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

- **Too many:** a look back to the end of the previous line right after a return sweep, then a second sweep. In one child's reading the two sweeps are a second apart, and the authors' fixations place the gaze back at the right end of the line above between them. Another child does the same.
- **Too few:** a line change made without a leftward jump of 0.45 of the line width. One child goes from line 6 to 7 with a 421 px drop; the threshold is 540 px.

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

**Time on each line.** Spearman ρ across children with the clean value, for each of the 7 lines, computed the same way as the table above (output of `ablation_quality.py`, "Time on each line: ρ with the clean value"). The second column counts the children measured in both conditions. In a noisy condition a child counts if measured in at least one of the 20 seeds, so the count can be one above the seed-0 count in the table further down. The ρ says nothing about the readings that were refused.

| Condition | Children measured in both | Line 1 | Line 2 | Line 3 | Line 4 | Line 5 | Line 6 | Line 7 | Lowest ρ |
|---|---|---|---|---|---|---|---|---|---|
| 30/s | 43 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| 30/s, 0.4° | 44 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| 30/s, 2° | 44 | 0.99 | 1.00 | 1.00 | 1.00 | 0.99 | 0.99 | 0.99 | 0.99 |
| 30/s, 0.4°, drift 2° | 43 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| 30/s, 0.4°, drift 4° | 43 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| 30/s, 2°, drift 2° | 44 | 0.99 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 0.99 | 0.99 |
| 30/s, 2°, drift 4° | 44 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| 15/s, 0.4° (rate limit relaxed) | 44 | 0.99 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 0.99 |

This table shows that the children keep their order, not that the values hold. Time on a line is the summed duration of the fixations assigned to it (`dwellPerLineMs` in `packages/gaze/src/analysis/metrics.ts`), so it depends on fixation detection as well as on the line assignment. From the medians in the table above, fixation count times mean fixation duration is about 79 s on clean data, about 71 s at 0.4° and about 45 s at 2°, so the seconds per line are probably close at 0.4° and well short at 2°. That is arithmetic on medians, not a measured value: adding the median time per line to `line_dwell_table` would settle it. When the line count matches, the assignment itself agrees with `aoi_line` whatever the degradation (table above). Total reading time needs no such check: it is the same number in every condition, because the clock is not degraded.

**Does "measurable" select on reading time?** Pooled over groups, the median total reading time is 86 s (IQR 67–132) for measurable readings and 89 s (67–134) for refused ones on clean data. At 30 per second it is 85 s against 93 s. There is no large selection on speed overall. Model A is still compared with C on exactly the same children.

### Does gaze beat the stopwatch?

The analysis, fixed in advance in `research/notebooks/ablation_eval.py`:

- **Models:** (A) log total reading time; (B) the `gazeResult` measures, logged: fixation count, mean fixation, mean first fixation of a line, regressions and time on each of the 7 lines; (C) A and B together. B on clean data is the ceiling.
- **Fitting:** L2 logistic regression with C = 1, not tuned. Scaling is fitted on each training fold.
- **Validation:** 5-fold stratified cross-validation by child, repeated 10 times.
- **Uncertainty:** a percentile bootstrap over children that refits the whole cross-validation in each resample (1,000 resamples), and a permutation test with 200 shuffles. Its smallest possible p is 1/201 = 0.005.
- **Not-measurable readings:** not filled in. A is run on all 70 children and on exactly the measurable ones. No measured reading was dropped for a missing per-line value, in any condition or seed.
- **Noisy conditions:** the median AUC over 20 seeds, with the range in square brackets. Intervals in round brackets, and the C − A interval, are for seed 0 only. The "C − A, seed 0" column gives that seed's own difference, so each interval can be read around its own point. In the one-seed rows (clean, 30/s) it is simply C − A. In the noisy rows the spread across seeds (for example 0.85 to 0.93 for C at 2°) is about as large as half the C − A interval, so read the two together.

| Condition | A, all 70: AUC (95% CI) | Children measurable | A, same children | B | C | C − A, seed 0 | C − A, same children (95% CI) |
|---|---|---|---|---|---|---|---|
| clean, 250/s | 0.92 (0.82–0.97) | 44 | 0.90 (0.77–0.98) | 0.95 (0.83–0.99) | 0.95 (0.83–0.99) | +0.05 | −0.02 to +0.12 |
| 30/s | 0.92 (0.83–0.96) | 43 | 0.90 (0.74–0.98) | 0.94 (0.81–0.99) | 0.94 (0.81–0.99) | +0.04 | −0.03 to +0.16 |
| 30/s, 0.4° | 0.92 (0.81–0.97) | 43 | 0.90 (0.73–0.98) | 0.92 [0.91–0.96] (0.75–0.98) | 0.92 [0.91–0.96] (0.75–0.98) | +0.03 | −0.05 to +0.11 |
| 30/s, 2° | 0.92 (0.82–0.97) | 43 | 0.90 (0.75–0.98) | 0.89 [0.85–0.93] (0.73–0.98) | 0.89 [0.85–0.93] (0.73–0.98) | −0.01 | −0.09 to +0.07 |
| 30/s, 0.4°, drift 2° | 0.92 (0.82–0.97) | 43 | 0.90 (0.75–0.98) | 0.92 [0.90–0.96] (0.77–0.98) | 0.92 [0.90–0.96] (0.77–0.98) | +0.03 | −0.06 to +0.11 |
| 30/s, 0.4°, drift 4° | 0.92 (0.82–0.96) | 43 | 0.90 (0.76–0.98) | 0.92 [0.90–0.95] (0.76–0.99) | 0.92 [0.90–0.95] (0.76–0.99) | +0.01 | −0.08 to +0.14 |
| 30/s, 2°, drift 2° | 0.92 (0.82–0.97) | 44 | 0.90 (0.75–0.98) | 0.89 [0.87–0.92] (0.72–0.98) | 0.89 [0.87–0.92] (0.72–0.98) | −0.01 | −0.10 to +0.05 |
| 30/s, 2°, drift 4° | 0.92 (0.81–0.97) | 43 | 0.90 (0.75–0.98) | 0.90 [0.88–0.92] (0.74–0.97) | 0.90 [0.88–0.92] (0.74–0.97) | +0.01 | −0.09 to +0.09 |
| 15/s, 0.4°, rate limit relaxed | 0.92 (0.82–0.97) | 44 | 0.90 (0.76–0.98) | 0.91 [0.90–0.92] (0.76–0.97) | 0.91 [0.89–0.93] (0.76–0.97) | +0.00 | −0.08 to +0.07 |

How "C − A, seed 0" was obtained: the earlier `--real` output was not kept, and the frozen script prints only the median and range over seeds. A read-only helper imported `ablation_eval.py` unchanged and called its own `load`, `condition_rows` and `cross_validated` on seed 0. A seed's AUC uses fixed folds and none of the bootstrap's random draws, so this is the value the `--real` run computed. The same helper reproduces every median in the table above to two decimals. The helper itself is not in the repository.

Accuracy at 0.5 follows the same pattern. A on all 70 gives 0.83 (0.73–0.91), against 0.50 for the larger group. On the measurable children, A gives 0.79–0.80 and C gives 0.77–0.89, against 0.55–0.56 for the larger group. Every model in every condition beats shuffled labels (permutation p = 0.005, the smallest possible).

**In plain words:** every interval overlaps, and every C − A interval contains zero. The best case for gaze is clean lab data, at +0.05 in AUC (0.95 against 0.90), and it holds at +0.02 to +0.04 down to 30 per second with 0.4° noise. The difference cannot be told from noise with 44 children, and it cannot be ruled out either: the same intervals reach +0.11 to +0.16. At webcam-like noise of 2°, the point estimate for gaze is at or below time alone.

**What the selection does to A.** Restricting to measurable children costs reading time a little: 0.90 against 0.92 on all 70. Comparing C with A on all 70 would make gaze look worse than it is, which is why the comparison above uses the same children.

### The evaluation checked on shuffled labels first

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

- **Run before the split review.** The real-label run came before the split was reviewed. The review, done afterwards, found nothing to change in the analysis, so the numbers stand as planned in advance. It ran the code on made-up children and did not reproduce the real-data numbers. From here on the evaluation script is frozen: any change to it would be made knowing the results.
- **Too small to settle the question it asks.** The comparison of gaze plus time with time alone rests on 43–44 children. In a simulation with made-up children of this size and this starting point (time alone near AUC 0.89), run during the review, the C − A interval came out above zero in about 8% of datasets when gaze truly added 0.04, about a third when it added 0.07, and about 70% when it added 0.09. The made-up features are not correlated like the real ones, so these are orders of magnitude. In the same simulation, when gaze added nothing, C came out about 0.025 below A on average: eleven extra features cost a little with 35 children to train on, so zero is not the neutral point and the comparison leans slightly against gaze.
- **The label may contain the clock.** A dyslexia diagnosis usually rests partly on timed reading tests, so part of how well reading time separates these groups may be built into the label. How the children were diagnosed is not known to us (`etdd70-dataset.md`).
- **The authors' request.** The dataset's authors ask to be contacted before research use (a request, not a condition of the CC BY 4.0 licence; `etdd70-dataset.md`). They were not written to before this run, though our own notes said to write first. Pedro wrote to them on 2026-11-28, after the analysis had been run.
- **Same text, same children, no external test.** All results are cross-validated within the 70 children on one text. No held-out cohort was used.
- **Czech, read aloud, lab tracker, one text.** The degradation imitates rate, white noise and slow drift. It does not imitate head movement, lighting, motion blur, frame-time jitter, an estimator's own smoothing, or noise that is correlated from sample to sample, as real webcam noise is.
- **7 lines.** Our layout has 3 to 5. With fewer lines there are fewer chances to miscount, so the refusal rate here is probably an overestimate for our texts. That has not been measured.
- **The dot check is not simulated.** In the product a reading can also be refused for `check-failed`, which this experiment cannot show.
- **The extra and missing sweeps were read from a handful of children**, not classified for all 26 miscounted readings.
- **70 children.** A gap of 12 points in the share measurable between groups is within chance at this size. Differences in accuracy of a few points will not be distinguishable either.
