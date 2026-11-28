# Decisions

One short file per decision that outlives a chat: the licence, the estimators, data leaving the browser, product claims, and contract changes that break the other side.

Name the file `NNNN-short-title.md` with the next number. Never rewrite an old decision; add a new one that replaces it and say so in both.

## Template

```markdown
# NNNN. Title

Date: YYYY-MM-DD · Status: accepted | replaced by NNNN

## Context
What forced the decision, in two or three sentences.

## Decision
What we do.

## Why
The reasons, and what we chose not to do.

## Consequences
What gets easier, what gets harder, and what would make us revisit it.
```

## Index

| # | Decision |
|---|---|
| [0001](0001-one-repo-web-and-server.md) | One repository with a web app, a small server and a gaze package |
| [0002](0002-two-estimators-and-the-licence.md) | Carry both estimators, pick one per session, and what that does to the licence |
| [0003](0003-what-came-from-dysdetect.md) | What was copied from the prototype |
| [0004](0004-session-contract-v1.md) | Version 1 of the session contract, and audio |
| [0005](0005-what-decides-a-gaze-result.md) | What decides whether a reading gets a gaze result: the exit sweep, the calibration gate, 20 samples per second, 13 targets (proposed) |
| [0006](0006-three-age-bands.md) | Three age bands, each with its own texts and its own yardstick (proposed) |
| [0007](0007-dyslexia-screening-prototype.md) | Present the product as a dyslexia screening prototype, settling the claims conflict (proposed) |
| [0008](0008-save-session-data-to-a-file.md) | Save each session's data to a file on the computer, while developing (proposed) |
| [0009](0009-recorded-narration.md) | The spoken instructions are recorded by a team member (proposed) |
