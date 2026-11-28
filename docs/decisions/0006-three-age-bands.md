# 0006. Three age bands, each with its own texts and its own yardstick

Date: 2026-11-28 · Status: proposed, needs one reviewer from each pair

## Context

The product could be offered to children, adults and older people. Eye movements during reading change sharply with age even without any reading difficulty, so one text and one cutoff cannot serve everyone.
- In 1st grade the mean fixation lasts 519 ms and in 2nd grade 349 ms (Strandberg 2023).
- A younger typical reader looks like an older dyslexic one.

We have to say which ages the product serves and what each reads.

## Decision

Three bands. Each has its own 3 fixed test texts, one warm-up text and its own yardstick.

| Band | Who | Texts | Yardstick |
|---|---|---|---|
| **1. 3rd grade** | 8–9 years | About 46 words, about 10 sentences of about 4.6 words, about 8 lines. Frequent words from LexPorBR Infantil or school textbooks | Provisional cutoff of 65.7 words per minute |
| **2. 4th and 5th grade** | 9–11 years | Same format, with vocabulary and sentences at the 4th-grade level. Up to about 80 words if reading time must stay near 35–40 s | Provisional cutoffs of 70.9 (4th) and 91.4 (5th) words per minute |
| **3. Adults** | 18 and over | About 230–265 words, adult vocabulary | **No cutoff exists**: show measures only, no level |

**What every band shares:**
- narrative texts with meaning;
- the same layout in every session;
- black type on white;
- a common font;
- the median of the 3 test texts.

**Extra questions for adults:** education level and the language of literacy, besides the questions every reader answers.

**Out of scope:**
- **1st and 2nd grade:** reading difficulty there is mostly not yet being literate.
- **6th to 9th grade:** not researched.
- **Older adults:** no study supports the product for them.

**This weekend:**
- only adults of the team are measured;
- band 2 texts are written first, because that is the product we present;
- band 3 texts follow if there is time.

## Why

**Children (bands 1 and 2):**
- **Separation is published from age 9–10:** 95.6%, internal validation only (Benfatto 2016).
- **The yardstick moves by grade.** The grade cutoffs above come from oral reading on paper (Cogo-Moreira 2023), so on screen they are provisional.
- **Grades can be grouped from 4th grade on, not before.** The research answers in [respostas-pesquisa-.md](respostas-pesquisa-.md) (§B2) say:
  - up to 3rd grade, compare within one grade, because the change from one grade to the next is larger than any group effect;
  - from 4th to 6th grade, 1–2 grades can be grouped.
  - That is why 3rd grade stands alone and 4th–5th are one band.
- **Below 3rd grade the data is unreliable:**
  - 34–44% of Brazilian children are not literate at the end of 2nd grade;
  - in an independent Lexplore validation, 16 of 48 beginning readers produced no gaze data.

**Adults (band 3):**
- **The effect persists:** reading speed g = 1.67 (Franzen 2021, 35 + 32) and total time g = 1.04 (Rossier-Bisaillon 2025, 10 + 14).
- **The studies disagree** on fixation duration and regressions, and none has more than 35 readers per group.
- **Low schooling** produces the same pattern without dyslexia: 269 ms fixations and 30.7% regressions (Barnes 2017).
- **The texts must be longer.**
  - Adults read silently at 238–260 words per minute (Brysbaert 2019), so a 46-word text gives about 11 s of reading.
  - The French adult studies used texts of 231–265 words.

**Older adults:**
- **No study of dyslexia screening by eye tracking in older people was found.**
- **Ageing itself changes reading:**
  - older readers skip more, make longer saccades and regress more (Rayner et al. 2006, secondary);
  - condensed spacing hurts them more, for visual reasons (McGowan et al. 2019).
- **Uncorrected near vision:** 826 million people worldwide had impaired near vision from uncorrected presbyopia in 2015 (Fricke et al. 2018).
- **Illiteracy:** in Brazil, 20.3% of people aged 65 and over are illiterate, against 7.0% of everyone aged 15 and over (Censo 2022).
- **Webcam:** in older adults it served coarse decisions but not fixation points.

**What we chose not to do:**
- **Children, adults and older people as the three bands:** the older band has no evidence and too many confounders.
- **One text for every age:** a child's text gives an adult about 11 s of data.

## Consequences

- **Texts:** product writes 3 test texts and 1 warm-up text per band, and keeps them fixed and matched within the band (same lines, words per line ±1, same spread of word lengths).
- **Norms:** there are no Brazilian norms for reading on a screen for any band. Band 3 shows no level at all until there is a yardstick, which follows decision 0005 for adults.
- **Tension with the research answers:**
  - [respostas-pesquisa-.md](respostas-pesquisa-.md) §0 limits the public to fully literate readers and asks who certifies that;
  - a 3rd grader is at the edge of that criterion;
  - if the pairs keep that criterion, band 1 is the first thing to drop.
- **Lines per screen: open, core decides.**
  - the research answers propose 3–5 lines per screen with about 3 cm between lines;
  - the prototype counted line changes correctly with 8 lines at 66 px spacing ([prototype-sessions.md](../../research/findings/prototype-sessions.md));
  - a band 3 text of about 250 words needs several screens either way.
- **Revisit:**
  - before any test with children, which needs ethics approval (CEP) and the guardian's consent;
  - if the pairs decide to serve older adults;
  - when the first own norms exist.

Sources and full numbers: [research/findings/D-E-test-text.md](../../research/findings/D-E-test-text.md).
