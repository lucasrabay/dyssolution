# ETDD70 ablation: extraction

Degrades the lab gaze of the ETDD70 dataset to webcam-like quality and runs it through the pipeline we ship (`analyzeRecording` and `gazeResult` from `@dyssolution/gaze`). Nothing of the pipeline is reimplemented here. The result is `research/findings/G2-ablation-etdd70.md`.

## Where the data must be

`research/sessions/etdd70/` (ignored by git), as described in `research/findings/etdd70-dataset.md`:

```
research/sessions/etdd70/raw/dyslexia_class_label.csv
research/sessions/etdd70/x/data/Subject_<id>_T4_Meaningful_Text_raw.csv
research/sessions/etdd70/x/data/Subject_<id>_T4_Meaningful_Text_fixations.csv   (only for the aoi_line agreement)
research/sessions/etdd70/x/rois/Meaningful_Text_rois.csv
```

`x/` is `data.zip`, `rois.zip` and `tasks_stimuli.zip` from Zenodo record 17513247 unpacked together (skip `__MACOSX`). Other places can be given with `--data` and `--labels`.

## How to run

From the repository root, Node 22.18 or later:

```sh
node research/ablation/extract.ts                  # all 70 children, 20 seeds: about 2 minutes
node research/ablation/extract.ts --only 1003 --seeds 2 --out research/sessions/etdd70/trial
pip install -r research/notebooks/requirements.txt # the exact versions the results were run with
python research/notebooks/ablation_quality.py      # step 3: share measurable, line changes, aoi_line agreement, measures, time per line
python research/notebooks/ablation_eval.py --check # step 4 on shuffled labels: must give chance (about 35 min)
python research/notebooks/ablation_eval.py --check --shuffles 30 --perm-checks 0  # the intervals only (about 5 min)
python research/notebooks/ablation_eval.py --real  # step 4 on the real labels
```

The real labels have been used (2026-11-28), so `ablation_eval.py` is frozen: a change to it would be made knowing the results. A new question goes in a separate script, labelled exploratory.

It writes `research/sessions/etdd70/ablation/rows.csv` (one row per child, condition, seed, pipeline variant and limit set) and `run.json` (the conditions, parameters, geometry and a check of the noise scale). **The rows are data about real children: never commit them.** Only aggregate tables go into the finding.

## What the conditions are

| Condition | Samples per second | Noise (RMS sample to sample) | Drift at the end of the reading | Seeds |
|---|---|---|---|---|
| `clean250` | 250 (as recorded) | none | none | 1 |
| `r30` | 30 | none | none | 1 |
| `r30_n0.4`, `r30_n2` | 30 | 0.4°, 2° | none | 20 |
| `r30_n0.4_d2`, `r30_n0.4_d4`, `r30_n2_d2`, `r30_n2_d4` | 30 | 0.4°, 2° | 2°, 4° | 20 |
| `r15_n0.4` | 15 | 0.4° | none | 20 |

- **Gaze:** the two eyes averaged. An eye coded `0,0` is track loss. When one eye is lost the other is used alone, and when both are lost the sample is invalid (`x` and `y` null).
- **Rate:** resampled by time. Sample *k* is the lab sample nearest to *k*/rate seconds, at most 2 ms off. Track loss stays track loss. There is no frame-time jitter and no motion blur.
- **Noise:** white Gaussian, independent from sample to sample, with vertical SD 1.5 times horizontal. The number is the RMS-S2S it produces, the precision measure of `analysis/calibration.ts`. `run.json` checks this with the package's `angularDistanceDeg` (0.401° and 2.004°).
- **Drift:** an offset that grows linearly from 0 at the first sample to the given size at the last, in a random direction for each seed.
- **Geometry:** `ScreenGeometry` of 1680 px, 60 cm distance and 47.4 cm width, which gives `degToPx(1) = 37.1168` px, the authors' figure. The script fails if it does not.
- **Pipeline variants:** `default` is `DEFAULT_PIPELINE`. `noExitGrace` sets `sweep.endGraceMs` to 0, which turns off the exit sweep of pull request #25.
- **Limit sets:** `default` is `QUALITY_LIMITS`. `anyRate` sets `minSamplesPerSecond` to 0, and it is used for `r15_n0.4` only.
- **Not simulated:** the dot check. ETDD70 has none, so `checkPassed` is `true` and `accuracyDeg` is `null`.
- **The clock:** total reading time is the span of the raw file, from the text appearing to the gaze landing on the closing cross. It is the same in every condition, because the app's clock does not depend on the camera.
