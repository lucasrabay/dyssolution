# What the ETDD70 dataset contains, and whether the webcam ablation can run on it

Answered by: Pedro Veloso · Date: 2026-11-28 · Confidence: high for what the files contain (downloaded and inspected); medium for how dyslexia was defined (the paper is paywalled and was not read)

## Answer

Yes, the ablation can run as planned. ETDD70 ships **raw binocular gaze at 250 Hz** for every child and task. Word and line boxes for the connected text are given in the same screen pixels as the gaze. The authors' code gives the pixels per degree (37.12). From these the gaze can be degraded to webcam quality in degrees, and every fixation can be given a line again. Two things are missing: audio, and a published account of how dyslexia was diagnosed.

## What it changes in the product

**Feasible as planned, with three adjustments:**

1. **Start from `*_raw.csv`, never from the shipped fixations.** In `*_fixations.csv`, `fix_y` has been snapped to the centre of a line. Only 7 distinct values occur in task 4, and they are the line centres. `orig_fix_y` holds the measured height, and in 7% of task 4 fixations (1,155 of 15,964) the snap moved the fixation more than half a line gap. The shipped fixations and their `aoi_line` therefore already contain a line correction, method undocumented, that a webcam pipeline would not have. Degrade the raw samples, then run our own fixation detection and line assignment on them.
2. **Use the shipped `aoi_line` as a reference, not as ground truth.** It is the best available label for "which line was this fixation on", so it can score our line assignment (research question F3) on degraded data. It is the authors' corrected answer, though, not an observation.
3. **Report the result in degrees and in line pitches.** ETDD70 lines are 92 px apart, which is **2.48°**. The planned webcam error of 2–4° is one to one and a half line pitches, so line assignment by gaze height will fail, as it did in our prototype sessions (`prototype-sessions.md`). The ablation has to use the method we actually ship, counting return sweeps. A return sweep spans about 1,200 px (32°), well above webcam noise. If line-level measures do not beat total reading time on ETDD70 at 2–4°, this is the likely reason, and it would apply to our layout too.

The total-reading-time baseline needs nothing extra. Each raw file runs from the text appearing to the gaze landing on the closing cross (gaze-contingent end), which is the same interval as our `readingMs`. The only difference is that their reading ends with a look at the cross, where ours ends with a key press.

ETDD70 cannot help with the voice measure: it has no audio.

## Evidence

| Paper or source | Language | Age group | Sample size | Eye tracker and sampling rate | What it found |
|---|---|---|---|---|---|
| Dostalova, Svaricek, Sedmidubsky, Culemann, Sasinka, Zezula & Cenek (2024, v2 2025), *ETDD70: Eye-Tracking Dyslexia Dataset*, Zenodo, [10.5281/zenodo.17513247](https://doi.org/10.5281/zenodo.17513247) (concept DOI [10.5281/zenodo.13332133](https://doi.org/10.5281/zenodo.13332133)) | Czech | 9–10, 4th grade | 70 (35 + 35) | SMI, 250 Hz, binocular; 1680×1050 screen | The dataset itself. Inspected in full; details below. |
| Sedmidubsky, Dostalova, Svaricek & Culemann (2024), *ETDD70: Eye-tracking dataset for classification of dyslexia using AI-based methods*, SISAP 2024, Springer LNCS, [10.1007/978-3-031-75823-2_3](https://doi.org/10.1007/978-3-031-75823-2_3) | Czech | 9–10 | 70 | as above | Paywalled, not read. Its README reports "around 90%" accuracy for the best model. |
| Authors' classifier code, [gitlab.fi.muni.cz/xsedmid/dyslex](https://gitlab.fi.muni.cz/xsedmid/dyslex) (`properties.json`, `model_training.ipynb`) | | | | | `degrees_visual_angle_pixels: 37.1168`. Five-fold `RepeatedStratifiedKFold` over records. Each child has one record per task, so a per-task model is split by child. |
| Svaricek, Dostalova, Sedmidubsky & Sasinka, *Platforma DYSLEX*, [is.muni.cz/publication/2394324](https://is.muni.cz/publication/2394324/en/Platforma-DYSLEX/Svaricek-Dostalova-Sedmidubsky-Sasinka) | Czech | 9–10 | 70 | SMI 250 Hz, 1680×1050 monitor | Confirms the screen resolution. Seen only through a search summary: the page returned no text when fetched. |

### The five questions

**1. Raw gaze, and at what rate?** Yes. `Subject_<id>_<task>_raw.csv` has columns `time` (microseconds), left and right x and y in screen pixels, left and right pupil, `stimfile` and `subject_id`. All 210 files (70 children × 3 tasks) run at a median of exactly 250 Hz, with gaps of at most 8 ms. There are no empty values. Track loss is coded as `0,0`: about 1% of samples in task 4 (worst child 7%). Coordinates can fall slightly outside the screen. Readings of the meaningful text last 46–404 s, median 86 s. The processed files are also there: `*_fixations.csv` (I2MC, minimum 40 ms, both eyes averaged), `*_saccades.csv` and `*_metrics.csv`. The metrics include whole-trial values (fixation count, mean fixation duration, dwell time, within-line and between-line regressions) and values for each line and each word.

**2. Text layout for the connected text?** Yes. `rois/Meaningful_Text_rois.csv` has 7 `line` boxes and 100 `sub-line` (word) boxes, each with x, y, width, height and the word's text, in the same screen-pixel frame as the gaze. Lines are 29 px tall with their tops at y = 184, 276, …, 736 (92 px apart, 2.48°), starting at x = 239 and about 1,200 px wide. Text is Times New Roman, black on grey, double spacing. The stimulus image `tasks_stimuli/meantext.jpg` is 1152×720, a scaled copy of the 1680×1050 screen (factor 1.458). The ROI boxes line up with the text in the image at that scale. Pseudo-text has 7 lines at nearly the same positions (`Pseudo_Text_rois.csv`; two of its line boxes are 34 px tall).

**3. Participants and labels.** `dyslexia_class_label.csv` maps a four-digit `subject_id` (1003–1996) to `class_id` 0 = non-dyslexic, 1 = dyslexic: 35 and 35. The IDs match the data files one to one, and no other personal data ships. The authors define dyslexia only by recruitment. Children with dyslexia were "pupils diagnosed with dyslexia", found through a psychological counselling centre. Controls "showed no symptoms of dyslexia" and were recruited through schools' counselling services. Not found without the paper: which tests made the diagnosis, whether ADHD or low IQ excluded a child, and whether the controls were tested or only not referred.

**4. Audio or reading-aloud timing?** No audio, and no word or voice timing. All three tasks are read **aloud**, so total reading time is a reading-aloud time from first look to closing look. It is not the time spent speaking. This matches our `aloud` mode, not `silent`.

**5. Licence and use.** CC BY 4.0, both versions. That allows our use, including derived results and publication, with attribution: cite the dataset and the SISAP paper. The 2025 version adds a request, not a licence condition: "We kindly ask users to contact us (at nicol.dostalova@mail.muni.cz) prior to any research use." We should have written to them before running the ablation, not only before publishing. We did not: Pedro wrote to them on 2026-11-28, after the ablation had been run (`G2-ablation-etdd70.md`, Limits). The data stays out of git: it is a recording of real children, and `research/sessions/` is ignored for this reason.

### Where the copy is

Downloaded from the Zenodo record 17513247 API with md5 checksums verified, into `research/sessions/etdd70/` (ignored by git). To get it again, download the six files of that record. `data.zip` is 134 MB and unpacks to 558 MB, plus 841 macOS `__MACOSX` files to skip.

## Limits

- **Czech, read aloud, lab tracker, one text per task.** Czech spelling is regular, like Portuguese, which helps. But every reading is aloud, there is a single meaningful text, and children kept their heads still in front of a 250 Hz remote tracker. Degrading the gaze imitates webcam noise and rate. It does not imitate head movement, lighting, or estimator drift over a reading.
- **7 lines, not our 3–5.** Time per line still exists, but the shapes of the two layouts differ, and our line gap is wider in degrees.
- **The lab data already needed line correction.** 7% of fixations were moved more than half a line gap. A degradation added on top of the raw samples is therefore slightly worse than "lab plus webcam noise", which errs on the safe side.
- **The viewing distance is inferred.** 37.12 px per degree comes from the authors' code, not the paper. It fits a 22" 1680×1050 monitor at about 60 cm.
- **Diagnosis unknown in detail.** The label is "diagnosed by a counselling centre" against "no symptoms". It is not a test score, so it cannot tell how severe a child's difficulty is.
- **Small.** 70 children. Any classifier needs a person-level split, a permutation test and bootstrap intervals (`CLAUDE.md`), and differences of a few points will not be distinguishable.
