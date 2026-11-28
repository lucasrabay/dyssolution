# 0005. What decides whether a reading gets a gaze result

Date: 2026-11-28 · Status: proposed; accepted when one person from each pair has approved the pull request

## Context

[Decision 0004](0004-session-contract-v1.md) says a reading's gaze is either measures or reasons, decided by limits fixed in advance, and that changing a limit changes who gets a result. Making the session return that contract meant settling four things that each move that line. They were scattered (three files held three different frame-rate and accuracy limits) or decided by default.

## Decision

**1. The eyes leaving the text are not a line change.** One return sweep too many is set apart, and the reading stays measurable, only when all of these hold: every line change the text has was found and there is exactly one sweep more; it starts within 2.5 s of the end of the recording (`sweep.endGraceMs`); and no line is read after it, that is, the gaze does not go on to cover ground to the right (`dropExitSweep`). What the eyes rest on afterwards gets no line.

**2. A calibration fails above 4° of error, or with fewer than 4 validation dots scored** (`CALIBRATION_LIMITS`). A failed calibration means `check.passed` is false and every reading's gaze says `check-failed`.

**3. One frame-rate limit: 20 samples per second** (`QUALITY_LIMITS.minSamplesPerSecond`). The camera check and the calibration warn below it, where they used to warn below 15: a reading under 20 gives no gaze result, so it is said before anyone reads.

**4. Calibration uses 13 targets, and validation 5 others.** The grid is the prototype's. The validation dots sit away from every calibrated one.

Also fixed here: the screen assumed when it was not measured is 30 cm wide at 60 cm (`ASSUMED_SCREEN`), in one place instead of two that disagreed (30 and 34).

## Why

- **The exit sweep.** In the prototype's third session the eyes left the last line about 2 s before the key press and both estimators counted an eighth line change on a text with seven. Under decision 0004 that reading would be refused although every line was right, and 0004 left it to the session to deal with.
- **Why it needs "nothing read after it".** A first version only asked for one sweep too many near the end. A test of the dot check failed on it: a long regression counted as a sweep earlier in the text also gives one sweep too many, and then the last sweep is the real change to the last line, which is often read in under 2.5 s. Dropping it would report shifted lines as measured, which is worse than refusing. A line being read after the sweep tells the two apart.
- **Why not end by key press alone.** That session was ended by a key press, and the eyes still left early. Children look for the key.
- **Why not cut the last seconds of every recording.** It would throw away real fixations on the last line of every reading, and on a short last line the real sweep with them.
- **4° and 4 dots.** These were already what the calibration screen applied; they are now where the other limits are. Counting line changes needs no vertical accuracy, so the gate only screens out a fit that went wrong altogether. The dot check is the test that matters.
- **13 targets.** The MediaPipe estimator fits 12 features and an offset per axis. With 9 targets the fit is held in place by the ridge penalty more than by the targets. 13 is the grid the prototype's real sessions (about 2° of error) were run with; 9 had not been run on a face.
- **Validation away from calibration.** The centre validation dot was already on a calibrated position, and with the larger grid the other four would have sat beside one. An error measured where the fit was made is flattered.

Not chosen: turning the 4° gate into a hint to recalibrate. It may be the better rule for an estimator nobody has measured on many faces, and is the first thing to revisit.

## Consequences

- **More readings get a gaze result** (a reader who looks away at the end), and **fewer calibrations pass on slow laptops** (the warning moved from 15 to 20; the calibration itself is not blocked by it).
- **A known cost of the exit sweep.** The rule can still be fooled when two things happen together: an earlier false sweep, and a last line whose reading covers less than about a quarter of the line width in the estimate. Then the real last sweep is dropped and the lines after the false one are shifted. Keeping the last line of every text as wide as the others (the texts' validator already asks for 75%) keeps this rare. The set-apart sweep is kept in the analysis (`exitSweep`) so recordings can be checked for it.
- **Calibration takes about ten seconds longer** with 13 targets.
- **Everything here is provisional.** It rests on three prototype sessions and on simulated readers. None of it has been run on a real face since the change. Revisit with the first real sessions: the 2.5 s, the 4°, and above all whether the youngest readers' short lines (about 20 characters) can be counted at all, since a regression of two words there is close to the size of a return sweep.
