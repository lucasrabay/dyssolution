# results

Owned by the **product** pair.

What the operator (teacher, clinician, parent or the adult reader) sees after an assessment, computed from an `AssessmentRecord` (`../assessment/types.ts`) and nothing else.

- `scoring.ts`: pure, rule-based scoring. Features (word-length effect, pseudowords, phonology, RAN, WCPM, eye–voice span, silent reading, questionnaires), quality gates, the three levels, a 0–100 index with an uncertainty interval, the profile and at most five explained flags. Never a probability of any condition.
- `references.ts`: provisional reference values from the literature, each with its source. Not PT-BR norms; every screen that uses them shows the "faixa de referência provisória" caveat.
- `OperatorResult.tsx`: the clean result screen (outcome, next step, "Baixar relatório (PDF)"). Wording follows decision 0007 (`i18n/claims.ts`): indicators, never a level or a score.
- `pdfContent.ts`, `pdfReport.ts`: the technical report as a PDF, built on the device with `pdf-lib` (loaded only on demand, standard fonts, nothing sent). `pdfContent.ts` holds what it says and is tested in node; `pdfReport.ts` draws it, with a QR code from `qr.ts`.
- `sessionFile.ts`: the session's data as a JSON file on the computer (decision 0008). While developing, the result screen saves it by itself, so a session is not lost with the tab; `?save=1` and `?save=0` force it on or off. Measures only: no video, audio, raw gaze or name. Its `sessionLength` is `short` for a session opened with `?short=1` (`texts/short.ts`), which the result screen and the report also say. Added by the core pair.
- `outcome.ts`: turns the scored record into one of: indicators found, none found, could not be measured.
- `summary.ts`: the report payload and the QR text. Derived scores only.
- `PrivacyBadge.tsx`: the "Processado neste aparelho" badge and the "O que sai do aparelho?" panel.
- `ParticipantEnd.tsx`: the participant's last screen, no scores.
- `demo.ts`: simulated records (`DEMO_RECORD` elevado, `DEMO_RECORD_LOW`, `DEMO_RECORD_INCONCLUSIVE`), loaded with Shift+D.

Wording that names a level or dyslexia lives only in `../../i18n/claims.ts` (see `docs/ux-brief.md` §2 and the open claims conflict with `docs/claims.md`).
