# results

Owned by the **product** pair.

What the operator (teacher, clinician, parent or the adult reader) sees after an assessment, computed from an `AssessmentRecord` (`../assessment/types.ts`) and nothing else.

- `scoring.ts`: pure, rule-based scoring. Features (word-length effect, pseudowords, phonology, RAN, WCPM, eye–voice span, silent reading, questionnaires), quality gates, the three levels, a 0–100 index with an uncertainty interval, the profile and at most five explained flags. Never a probability of any condition.
- `references.ts`: provisional reference values from the literature, each with its source. Not PT-BR norms; every screen that uses them shows the "faixa de referência provisória" caveat.
- `OperatorResult.tsx`, `Report.tsx`: the result screen (order of `docs/ux-brief.md` §6) and the printable report with a QR code made on the device (`qr.ts`, no dependency).
- `summary.ts`: the report payload and the QR text. Derived scores only.
- `PrivacyBadge.tsx`: the "Processado neste aparelho" badge and the "O que sai do aparelho?" panel.
- `ParticipantEnd.tsx`: the participant's last screen, no scores.
- `demo.ts`: simulated records (`DEMO_RECORD` elevado, `DEMO_RECORD_LOW`, `DEMO_RECORD_INCONCLUSIVE`), loaded with Shift+D.

Wording that names a level or dyslexia lives only in `../../i18n/claims.ts` (see `docs/ux-brief.md` §2 and the open claims conflict with `docs/claims.md`).
