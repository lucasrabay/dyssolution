# Test log

Every test of the app goes here: automated runs, simulated readers, and people trying it. Each entry says what was tried, what came out, what went wrong and what we did about it. Open problems are collected at the end. This file is how we decide what to improve next.

## Rules

- **Simulated runs** (`?sim=1`, the demo records) may keep screenshots, the PDF and the driver script in a folder named after the entry (`T06-…/`). Nobody appears in them.
- **Real people:**
  - log only the setup, the derived numbers the PDF shows and what went wrong;
  - never a name, a face, a screenshot of the camera, a recording or raw gaze (docs/privacy.md);
  - no child takes part without CEP approval: team members only until then.
- **Add the entry the same day,** with the commit or PR that was running. When an issue is fixed, move it from Open to Fixed with the PR.

## Entry template

```markdown
### T00 · Title
- **Date / build:** 2026-11-28 · main abc1234 (or PR #00)
- **Kind:** automated (headless Chrome) | simulated reader | manual, team member | manual, outside tester
- **Setup:** context, age band, school year, sensor mode, device, browser, light
- **What we did:** the steps
- **Outcome:** what the screen and the PDF said; key numbers
- **Problems:** what went wrong or felt wrong (→ issue or PR)
- **Files:** folder, if any
```

## Index

| # | Date | Kind | What | Outcome |
|---|---|---|---|---|
| [T01](#t01--result-screen-and-pdf-report-demo-records) | 11-28 | automated | Result screen + PDF, three demo outcomes | Pass; 4 layout issues fixed before merge |
| [T02](#t02--enter-only-walk-through-the-whole-flow) | 11-28 | automated | Whole flow with Enter only | Pass; 2 screens still need a click |
| [T03](#t03--which-voice-speaks-the-instructions) | 11-28 | automated | Voice Chrome picks on a Mac | Fail: novelty voice "Eddy" → fixed |
| [T04](#t04--camera-only-mode-vitor) | 11-28 | automated | Camera-only mode, noisy-room button | Pass |
| [T05](#t05--simulated-slow-reader-65-wcpm) | 11-28 | simulated reader | Mildly slow reader, 3º ano (meant) | No indicators at 81% of reference |
| [T06](#t06--simulated-dyslexic-reader-44-wcpm) | 11-28 | simulated reader | Dyslexic reader, 3º ano | Both indicators found |
| [T07](#t07--narration-studio) | 11-28 | automated | Record → save → import one line | Pass |
| [T08](#t08--team-members-first-impressions) | 11-28 | manual, team member | First impressions while building | 5 changes made |
| [T09](#t09--human-narration-recorded-and-played-in-the-flow) | 11-28 | manual + automated | Team member records the 3 instructions | Pass: all 3 recorded, played in the flow |
| [T10](#t10--session-data-file-lucas) | 11-28 | automated | Session data file saved at the result | Pass; no real session end to end yet |
| [T11](#t11--simulated-reader-after-the-merge-with-main) | 11-28 | simulated reader | Typical vs dyslexic reader on the new reading screen | Pass: 5.3 s vs 19.4 s on screen 1 |
| [T12](#t12--screen-width-estimate-vitor-pr-34) | 11-28 | automated | Screen width estimated, not assumed | e2e fail: record carries the estimate |
| [T13](#t13--new-logo-in-the-app-favicon-and-pdf) | 11-28 | automated | New D mark in app, favicon, PDF | Pass, all 4 directions |
| [T14](#t14--keep-still-and-glasses-notes-vitor) | 11-28 | automated | Keep-still and glasses notes on the camera check | Pass |
| [T15](#t15--the-start-dot-only-at-the-start-of-a-text-lucas) | 11-28 | simulated reader | Start dot on continued screens | Pass: 5 dots in 12 screens, was 12 |
| [T16](#t16--short-session-for-trying-the-app-out-lucas) | 11-28 | simulated reader | `?short=1`: one text aloud, one silent | Pass: 7 screens for an adult, was 36 |
| [T17](#t17--first-real-session-with-a-data-file) | 11-28 | manual, real reader | Full adult session, camera and voice | "Could not be measured", wrongly: 0% of lines shown for 72% |
| [T18](#t18--usability-walk-at-two-screen-sizes) | 11-28 | automated | Whole flow captured at 1440×900 and 1366×768 | 13 findings; reading screen scrolls at 768 px |
| [T19](#t19--sober-clinical-ui-changes) | 11-28 | automated | Review items 2–13 implemented, flow re-walked | Pass; awaiting team test |
| [T20](#t20--team-member-session-calibration-failed-twice) | 11-28 | manual, team member | Real session on the sober-UI branch | Calibration failed twice; cause not recorded |
| [T21](#t21--calibration-failure-screen-and-file) | 11-28 | automated | Forced calibration failure (`?sim=1&calibracao=falha`) | Pass: plain-words screen, file saved |
| [T22](#t22--shorter-calibration-retries) | 11-28 | automated | Retry redoes only what failed; rounds stop once lost | Pass: 38 s and 36.5 s (simulated timing) |
| [T23](#t23--team-member-session-good-calibration-refused-on-the-silent-text) | 11-28 | manual, team member | Real session 17:58, 8–9 anos, camera and voice | "Não foi possível medir" with calibration 2.3°: fixed, now a result without gaze |
| [T24](#t24--short-session-button-on-setup) | 11-28 | automated | "Sessão curta de teste" button on setup | Pass |
| [T25](#t25--short-session-notes-without-not-a-result) | 11-28 | automated | "Não vale como resultado" taken off setup and the result | Pass |

---

### T01 · Result screen and PDF report (demo records)
- **Date / build:** 2026-11-28 · PR #24
- **Kind:** automated (headless Chrome, desktop 1280×900 and mobile 390×844)
- **Setup:** Shift+D demo record, then Shift+E / Shift+L / Shift+I for the three outcomes
- **What we did:** opened each outcome, clicked "Baixar relatório (PDF)", read every PDF page
- **Outcome:** all three screens render, the PDF downloads, no console errors, no request left the device. The PDF is 1–2 A4 pages.
- **Problems (all fixed in #24):**
  - the footer claim appeared twice;
  - "Nova avaliação" repeated "Refazer" when the reading could not be measured;
  - tables split across pages lost their header;
  - a stray paragraph pushed one report onto a nearly empty second page.

  Also: the first PDF in the dev server took more than 30 s, because Vite loads pdf-lib on first use. The production build doesn't do this.
- **Files:** `T01-pdf-report-walk/`

### T02 · Enter-only walk through the whole flow
- **Date / build:** 2026-11-28 · PR #27
- **Kind:** automated (headless Chrome, `?sim=1`, fake camera and microphone)
- **Setup:** defaults (school, 8–9, no school year, camera + voice)
- **What we did:** pressed only Enter from setup to result; clicked only where there is no main button
- **Outcome:** 36 steps. Each Enter moved exactly one screen, and a held key never skipped one. No page errors.
- **Problems:** the comprehension questions and "Parabéns, você terminou!" (the operator hand-off) still need a click. → open

### T03 · Which voice speaks the instructions
- **Date / build:** 2026-11-28 · main before #28
- **Kind:** automated (Chrome on macOS, the voice list)
- **Outcome:** the first Brazilian Portuguese voice Chrome lists on a Mac is "Eddy (Portuguese (Brazil))", an Apple novelty voice. The app used it, and a team member found it "creepy".
- **Problems:** fixed in #28 (`pickVoice`: no novelty voices, natural ones first, Luciana here). Luciana still sounds synthetic: the team member did not like it either. → human narration, #31 (decision 0009)

### T04 · Camera-only mode (Vitor)
- **Date / build:** 2026-11-28 · PR #26 (reported by the author)
- **Kind:** automated (headless Chrome, `?sim=1` and Chrome's fake camera)
- **Outcome:**
  - camera-only went setup → camera check → calibration → silent reading → question → end → result, and the result showed "Só câmera" with oral reading "não avaliada";
  - the noisy-room button switched the check to camera only;
  - no page errors.

  The merged code passed `npm run check` (488 tests).
- **Problems:** after a failed calibration the fallback still offers "Continuar só com voz", which turns on the microphone the reader wanted off. Camera-only reads only one silent text. → open

### T05 · Simulated slow reader (65 WCPM)
- **Date / build:** 2026-11-28 · PR #30 (first profile)
- **Kind:** simulated reader (`?sim=1&leitor=dislexia`, first version), headless Chrome
- **Setup:**
  - context: school, 8–9, camera + voice;
  - school year: meant to be 3º ano, but the driver missed the 3º button, so it ran with none;
  - fake microphone: slow, hesitant speech (macOS Luciana at 95 words/min with pauses);
  - the driver pressed Enter when the simulated gaze reached the end of each screen.
- **Outcome:** "Não encontramos indicadores nesta sessão."
  - Oral: 65 words correct/min against a reference of ~80 (flag below 56).
  - Silent: 64 words/min against ~88 (flag below 62).
  - Quality: all "Bom"; 8 of 8 line changes detected.
- **Problems:**
  - **The cutoff:** a reader at 81% of the reference shows no indicator; the flag fires only below 70%. → research pair to review.
  - **Silent reading just missed:** at 64 against a cutoff of 62, it was not flagged.
  - **Negative eye–voice span** (−0.6 words): an artefact, because the fake microphone loops a recording that doesn't follow the text.
- **Files:** `T05-sim-slow-reader/`

### T06 · Simulated dyslexic reader (44 WCPM)
- **Date / build:** 2026-11-28 · PR #30
- **Kind:** simulated reader (`?sim=1&leitor=dislexia`), headless Chrome
- **Setup:**
  - as T05, with 3º ano selected;
  - the reader adds a word-length effect (3 ms per pixel of word), refixations (75%) and regressions (30%).
- **What we did:** 12 reading screens (warm-up, 3 oral texts, silent text) and 4 questions, then the result and the PDF. About 6 minutes.
- **Outcome:** "Esta leitura apresentou indicadores associados à dislexia." "Vários indicadores apontaram na mesma direção."
  - Oral: 44 words correct/min (reference 80).
  - Silent: 45 words/min (reference 88); total silent time 60.4 s.
  - The PDF lists who to look for, what to do meanwhile, and method and limits.
  - No page errors.
- **Problems:**
  - **Mean fixation 813 ms:** too long for a real child. The simulated refixations merge into single fixations at webcam resolution, so the profile needs tuning.
  - **Negative eye–voice span:** the same artefact as T05.
- **Files:** `T06-sim-dyslexic-reader/` (`driver.mjs` reruns it: start `npm run dev`, then `node driver.mjs <folder with voice.wav>`)

### T07 · Narration studio
- **Date / build:** 2026-11-28 · PR #31
- **Kind:** automated (headless Chrome, fake microphone)
- **What we did:** opened `npm run voice -- studio`, recorded 3 s of the first line, stopped, saved
- **Outcome:** the take was imported as an MP3, the badge turned "gravado", and `recorded.ts` listed it. No page errors. The test take was then deleted.
- **Files:** `T07-narration-studio/`

### T08 · Team member's first impressions
- **Date / build:** 2026-11-28 · main during PRs #14–#28
- **Kind:** manual, team member (operator view)
- **What they said, and what changed:**
  - **The task games were off-topic:** the picture game and the symbol naming felt like "a buzzfeed test" → removed; the flow is eye tracking and reading only (#19).
  - **The result screen was too technical** → clean screen plus the PDF report (#24).
  - **The "Terminei" button was bad**: it pulls the eyes and the mouse off the text → Enter (#27).
  - **The voice was creepy** → natural voice (#28), then human narration (#31).
  - **The product name** → Dyssolution.

### T09 · Human narration, recorded and played in the flow
- **Date / build:** 2026-11-28 · PR #31
- **Kind:** manual, team member (recording), then automated (headless Chrome, `?sim=1`)
- **What we did:**
  - a team member recorded the 3 lines in `npm run voice -- studio`, re-recording one (`reading.oral.intro`, saved twice);
  - we measured the files;
  - we walked the flow to the oral-reading intro.
- **Outcome:**
  - **Files:** oral intro 6.6 s, next 3.8 s, silent intro 6.0 s.
  - **Loudness:** −19.4, −18.2 and −19.2 LUFS (even); peaks at −2.3 dB (no clipping); silence trimmed.
  - **In the app:** the intro fetched `/audio/pt/reading.oral.intro.mp3` instead of the synthetic voice, with no errors.
- **Problems:** none in the files. A person still needs to listen to the voice in a real session.

### T10 · Session data file (Lucas)
- **Date / build:** 2026-11-28 · PR #33 (reported by the author; CI rerun on merge)
- **Kind:** automated (unit tests, Playwright on the production build)
- **What we did:**
  - **Production build, `?save=1`:** loaded the demo record, received the download and read the JSON;
  - **Deployed build without the flag:** checked it neither saves nor offers the file.
- **Outcome:** 537 unit tests and e2e pass. The file holds the assessment record, the session record, the commit and the device. No video, audio, raw gaze or name.
- **Problems:**
  - not yet checked with a real session end to end;
  - the screen size is assumed (30 cm), so degrees are wrong on an external monitor;
  - a second session in the same tab makes the browser ask before downloading again.

  → open
- **From now on:** every real session under `npm run dev` leaves a `dyssolution-sessao-….json`. Put it in `research/sessions/` (outside git), and add a line here.

### T11 · Simulated reader after the merge with main
- **Date / build:** 2026-11-28 · PR #30 merged with main (reading screen from contract v1, `TextReading.tsx`)
- **Kind:** simulated reader, headless Chrome, fake camera
- **What we did:** pressed Enter to the first reading screen, timed it until `data-reader-done`, for `?sim=1` and `?sim=1&leitor=dislexia`
- **Outcome:** typical reader 5.3 s, dyslexic reader 19.4 s on the same screen (about 158 vs 43 words/min). No page errors. `npm run check` 540 tests, CI green.
- **Problems:** none new. The T06 driver now waits for `data-reader-done`.

### T12 · Screen width estimate (Vitor, PR #34)
- **Date / build:** 2026-11-28 · PR #34
- **Kind:** automated (CI: unit tests and e2e)
- **Outcome:** unit tests pass (543; the estimate is within 8% on 10 laptop screens and 12% on monitors, against 43–50% off for the fixed 30 cm). **e2e fails:** `e2e/session.spec.ts:47` expects `screen.widthCm` null and gets the estimate.
- **Problems:** the record's `screen.widthCm` means "measured, or null where a default was used" (`contract.ts`). An estimate there hides that it was guessed. → changes requested on #34: use the estimate for the degrees, keep the record null (or a contract change with both pairs).

### T13 · New logo in the app, favicon and PDF
- **Date / build:** 2026-11-28 · branch `product/logo-d-mark`
- **Kind:** automated (headless Chrome under `npm run dev`; the PDF from the Shift+D demo)
- **What we did:**
  - screenshotted the setup header in the four visual directions;
  - loaded `/favicon.svg`;
  - downloaded and rendered the demo PDF.
- **Outcome:**
  - **App:** the D mark shows in every direction, coloured by its tokens.
  - **Favicon:** served.
  - **PDF:** the mark sits beside "DYSSOLUTION" in the header.
  - **Checks:** no page errors; `npm run check` 543 tests.
- **Problems:** none. `docs/ux/brands.html` still shows the old per-direction marks (noted in `docs/ux/logo.md`).

### T14 · Keep-still and glasses notes (Vitor)
- **Date / build:** 2026-11-28 · PR #38 (reported by the author; CI on merge)
- **Kind:** automated (headless Chrome, fake camera and microphone)
- **Outcome:** both notes show on the camera check, real and `?sim=1`, only when the camera is used. `npm run check` 540 tests; CI check and e2e pass.
- **Problems:** none found. Still to see with a real reader: whether "fique parado" holds through a whole session, and how often readers take their glasses off.

### T15 · The start dot only at the start of a text (Lucas)
- **Date / build:** 2026-11-28 · PR #37
- **Kind:** simulated reader, headless Chromium, production build, `?sim=1`, 3º ano
- **What we did:** walked the whole flow with Enter and recorded, for each reading screen, whether the dot on the first word was shown
- **Outcome:** 12 reading screens, the dot on 5 of them: the warm-up and the first screen of each of the four texts. Before, it was on all 12 (and on all 36 for an adult). The flow reached the result with no page errors.
- **Problems:**
  - testers reported the sessions as too long, which is what prompted this. The adult set is 36 screens and about 960 words; before #20 it was 5 screens. → a short session for testers, T16
  - a screen that continues a text now starts with the eyes at the end of the screen before. Its reading allows one second for them to arrive; not yet tried with a real reader.
  - with no dot between screens, a second press of Enter would end the next screen unread. → Enter is ignored for the first 0.8 s of a screen (same PR).

### T16 · Short session for trying the app out (Lucas)
- **Date / build:** 2026-11-28 · the pull request that adds this entry, on top of #37
- **Kind:** simulated reader, headless Chromium, production build, `?sim=1`
- **What we did:** walked the whole flow with Enter four times: `?short=1` as an adult and as 3º ano, the full session as 3º ano, and `?short=1` as an adult again pressing Enter a second time right after every screen appeared
- **Outcome:**

  | Session | Reading screens | Dots | Questions |
  |---|---|---|---|
  | Short, adult | 7 (was 36) | 3 | 0 |
  | Short, 3º ano | 6 (was 12) | 3 | 2 |
  | Full, 3º ano | 12 | 5 | 4 |

  - The short session's result screen says "Sessão curta, para testar o aplicativo… Não vale como resultado."
  - All 7 second presses of Enter were ignored.
  - Every run reached the result with no page errors.
- **Problems:**
  - a short session is not a result: one text errs by about a school year in reading speed, and an adult's cut texts are about 85 words each where the research asks for 230 (190 words in the whole session, against 959). Its file says `sessionLength: "short"` so it is kept apart.
  - not yet tried by a person.

### T17 · First real session with a data file
- **Date / build:** 2026-11-28 · main dc8db85 (before the dot fix, the Enter guard and the screen-width estimate)
- **Kind:** manual, real reader (adult). Read from the session's data file only; the file stays outside git.
- **Setup:** 18+, camera + voice, full session (36 reading screens, about 8 minutes), a MacBook in fullscreen, Chrome, screen width not measured (30 cm assumed). Glasses and light not noted: the file's `note` was left empty.
- **Outcome:** the result said the reading could not be measured, for one reason: "Só 0% das linhas puderam ser atribuídas ao olhar".
  - **The measuring itself worked.** About 30 samples per second, 100% valid; calibration 2.5°; dot check 100% of lines right.
  - **Gaze per screen:** 22 of the 25 screens that were really read gave a gaze result. The 3 that did not were each off by one line change.
  - **Silent text:** 7 of 9 screens measured, 72% of its lines timed, 227 words per minute.
- **Problems:**
  - **0% shown for 72%.** A text's gaze is all or nothing over its screens (`mergeReadings`), and the line share was taken from the joined text, so two screens off by one line change gave 0 and the session was refused. → fixed in the pull request that adds this entry: the share is counted over the screens. With it, the same record scores as measured, with no indicators.
  - **One bad screen still voids a text's gaze measures.** At 22 of 25 screens, a 9-screen text passes whole about one time in three. → open: keep the measured screens, or shorter texts (decision 0006)
  - **The third text aloud was pressed through:** 55 s on its first screen, then nine screens in under 2 s, recorded as readings at thousands of words per minute. → the Enter guard of #37 stops the fast presses; a floor on reading time is still open
  - **Voice heard almost nothing:** `no-speech` on 24 of the 26 screens read aloud, so no reading speed aloud. The file cannot say whether the reader went quiet or the detector missed the speech. → open
  - **The quality table read "27 de 27" line changes** for the silent text: a screen with one too few and a screen with one too many cancel in the sum. → open

### T18 · Usability walk at two screen sizes
- **Date / build:** 2026-11-28 · main 02dd31d (before T15 to T17 above; numbered after them because they merged first)
- **Kind:** automated (headless Chrome, `?sim=1`, fake camera and microphone, Enter only, first answer clicked)
- **What we did:** walked setup → result twice, at 1440×900 and 1366×768, and captured all 20 screens. We then measured font sizes and checked what fits above the fold.
- **Outcome:**
  - **Timing and errors:** 141 s per walk; no page errors.
  - **Font size:** smallest 13 px.
  - **Above the fold at 1366×768:** "Começar avaliação" is visible on setup without scrolling.
- **Problems:** see `docs/ux/usability-review.md`. The one that touches measurement: **at 1366×768 the reading page is 821 px tall** (the privacy badge under the stage), so it can scroll while the child reads. → open
- **Files:** `T18-usability-walk/` (`driver.mjs` reruns it: start `npm run dev`, then `node driver.mjs <folder for the screenshots> 1366x768`)

### T19 · Sober, clinical UI changes
- **Date / build:** 2026-11-28 · branch `product/sober-clinical-ui`
- **Kind:** automated (headless Chrome, `?sim=1`, 1440×900 and 1280×800), then the team tests by hand
- **What we did:** re-walked the whole flow after the `docs/ux/usability-review.md` items 2–13 (item 1, the screen size, left out on purpose). Answers were given with the 2 key; the result was opened by holding the button; the operator tools were opened on the calibration and intro screens.
- **Outcome:**
  - **Checks:** 142 s, no page errors; `npm run check` 550 tests; `npm run e2e` 4 passed.
  - **Operator controls:** behind "Para quem aplica" on every participant screen.
  - **Progress:** "Etapa n de 4" shows between tasks and is hidden over the reading text and the dots.
  - **Hand-off:** the result opens only after a one-second hold.
- **Problems:** none in the run; the team's hand test is still to come.

### T20 · Team member session: calibration failed twice
- **Date / build:** 2026-11-28, about 14:34 · branch `product/sober-clinical-ui` under `npm run dev`
- **Kind:** manual, team member (adult)
- **Setup:** camera + voice, MacBook (Apple M5), Chrome
- **What happened:**
  - the reader followed the dots;
  - the app said "Vamos tentar mais uma vez" and ran the calibration again by itself;
  - after the second round it showed the failure screen ("Vamos tentar de novo");
  - the reader thought they had done something wrong.
- **What we know:**
  - **Pass rules:** a round fails if the camera frames could not be fitted, if the error on the 5 check dots is above 4°, or if the moving-dot check puts the gaze on the right line less than 80% of the time;
  - **Retry:** the first failure retries automatically; the second shows the screen.
  - The dev-server log has no errors.
- **What we don't know:** which of the three reasons it was. The session never reached the result, so no session file was saved. On this branch the degrees are folded under "Para quem aplica", so nobody saw them.
- **Problems:**
  - a failure leaves no record;
  - the failure screen does not say it is not the reader's fault, or what to change;
  - the automatic retry looks like the reader is being asked to redo it.

  → open

### T21 · Calibration failure screen and file
- **Date / build:** 2026-11-28 · branch `product/sober-clinical-ui`
- **Kind:** automated (headless Chrome, `?sim=1&calibracao=falha&save=1`: the simulated gaze ignores the dots)
- **Outcome:**
  - **Rounds:** both failed on accuracy (10.7° and 11.0°, limit 4°).
  - **Between rounds:** "A câmera precisa de mais uma rodada…" now stays 3 s.
  - **Failure screen:** "Não é culpa sua…", one tip for the reason, and "Para quem aplica: erro de 11,0°…". The details are open.
  - **File:** `dyssolution-sessao-…-calibracao.json` was saved with both rounds' measures and no samples.
  - **Checks:** no page errors.
- **Problems:** none. A real failure under `npm run dev` now leaves this file in Downloads, which answers T20's question next time.

### T22 · Shorter calibration retries
- **Date / build:** 2026-11-28 · branch `product/sober-clinical-ui`
- **Kind:** automated (headless Chrome, simulated gaze, so the dots run at simulated speed)
- **Change:**
  - **Moving dot missed (`lines`):** the retry redoes only the moving dot; the 13 dots and the check dots are kept.
  - **No usable face (`fit`):** no automatic retry; the round also stops after 3 dots with no face frame.
  - **Check dots (`accuracy`):** they stop as soon as the 4° limit cannot be met, even with no error on the dots left.
- **Outcome:**
  - **`?sim=1&calibracao=linhas`:** moving dot missed, then only the moving dot again, then passed. 38.0 s; a full second round would add the 13 dots and the check dots, about 20 s here and 35–50 s at real speed.
  - **`?sim=1&calibracao=falha`:** the check dots stopped after 2 of 5 in both rounds. 36.5 s.
  - **Checks:** no page errors.
- **Screen size (asked the same day):** not the cause on a 13" Mac. The estimate since #34 is 29.2 cm against the 30 cm assumed before, which makes the error in degrees about 3% smaller, so passing is slightly easier. Kept.

### T23 · Team member session: good calibration, refused on the silent text
- **Date / build:** 2026-11-28 17:58 · branch `product/sober-clinical-ui` (before the merge with main)
- **Kind:** manual, team member, MacBook (Apple M5), 8–9 anos, camera and voice
- **Outcome:**
  - **Camera:** good. Calibration 2.3° on the first round, moving dot 85%, 28–30 samples/s.
  - **Reading aloud:** gaze measured on 6 of 9 screens; the other 3 missed a line change (two) or had too few fixations (one).
  - **Silent text:** both screens failed the line check (2 of 4 and 1 of 4 line changes). They took 4.8 s and 4.5 s (about 290 words/min against about 180 aloud), and the question was answered wrong, so the text was probably skimmed.
  - **Result:** "Não foi possível medir: só 0% das linhas" on screen and in the PDF.
- **Problems:**
  - **The line gate looked only at the silent text.** → fixed: it pools every line read with the camera, aloud and silent (`sessionLinePct`). Here that is 20 of 46 lines, 43%, still under 50%.
  - **A good camera session was refused for the line share alone.** → fixed: when the camera and the calibration passed and only the line share fell short, the result leaves the gaze measures out by itself, as "Continuar só com voz" did, and says why in a banner and in the PDF. Gaze still never decides that result. This session now reads "Não encontramos indicadores" on reading speed aloud.
  - **Branch was behind main:** #37, #41 and #43 (the per-screen line share) were missing. → merged.
  - **"Não medido: Sem calibração do olhar"** was shown when the gaze was left out though the calibration passed. → fixed: "Medidas do olhar deixadas de fora".
  - **The line check is all or nothing per screen** (the exact number of line changes). → open, both pairs (decision 0005).
  - **A fast reader's first line change on a continued screen was dropped** by the 1 s wait for the eyes to arrive (#37). → fixed by #46 (Vitor), folded into this branch: the first line change counts once line 1 has started.

---

### T24 · Short-session button on setup
- **Date / build:** 2026-11-28 · branch `product/short-session-button` (numbered after #42's T19–T23)
- **Kind:** automated (`e2e/short-session-button.spec.ts`, production build, headless Chrome)
- **Outcome:**
  - **Short button:** "Sessão curta de teste" starts the session with `?short=1` and keeps the other switches (`?sim=1`).
  - **Main button:** "Começar avaliação" clears `?short=1`, so a session is always the one its button says.
  - **Checks:** no page errors; `npm run check` passes.
- **Problems:** none.

### T25 · Short-session notes without "not a result"
- **Date / build:** 2026-11-28 · branch `product/short-hint-no-result-line`
- **Kind:** automated (`npm run check`, `e2e/short-session-button.spec.ts`)
- **Change:** the team asked to drop "Não vale como resultado." from the line under the short-session button and from the short-session note on the result and in the PDF. Both still say it is a short session for trying the app out.
- **Outcome:** 577 unit tests; the button's e2e test passes. No page errors.
- **Problems:** none.

---

## Open problems

| From | Problem | Next step |
|---|---|---|
| T20 | Why the team member's calibration failed is unknown | Next failure leaves `…-calibracao.json` (T21): read it |
| T05 | A reader at 70–80% of the reference speed shows no indicator | Research pair: review the 0.7 cutoff against Brazilian norms |
| T06 | The simulated dyslexic profile gives too-long fixations (813 ms) | Tune the profile: more, shorter fixations |
| T05, T06 | Eye–voice span can't be judged with a looped fake microphone | Test with a team member reading aloud |
| T04 | After a failed calibration, camera-only still offers "só com voz" | Offer redo, or end without gaze |
| T04 | Camera-only measures one silent text, not three | Read the oral texts silently in that mode |
| T02, T18 | Questions and the hand-off screen need a click | Equal full-width answers with keys 1–3 (review #3) |
| T18 | Reading page scrolls at 1366×768; operator buttons on the child's screens | `docs/ux/usability-review.md` #1, #2 |
| T17 | One real session so far, an adult on a MacBook | More readers and computers: `?short=1` (T16) and send the data file; children only after CEP approval |
| T17 | One screen off by a line change voids the gaze measures of its whole text | Keep the measured screens when joining, or shorter texts: a decision for both pairs |
| T17 | Voice was `no-speech` on 24 of 26 screens read aloud | A team member reads aloud with the detector's level on screen; check the 400 words per voiced minute limit |
| T17 | A screen pressed through is recorded as a reading | A floor on reading time, app-side |
| T17 | "Trocas de linha detectadas" sums over screens, so +1 and −1 cancel | Show screens whose count matched |
| T10 | The data file's `note` was left empty in the first real session | Ask for the monitor size and glasses before the session starts |

## Fixed

| From | Problem | Fixed in |
|---|---|---|
| T01 | Duplicate footer, repeated button, table headers, near-empty page | #24 |
| T03 | Novelty voice "Eddy" spoke the instructions | #28 |
| T08 | Task games, technical result screen, Terminei button | #19, #24, #27 |
| T03 | Synthetic voice disliked | Human narration, #31 (T09) |
