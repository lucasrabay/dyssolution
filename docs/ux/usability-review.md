# Usability review, 2026-11-28

**Method:** a walk through the whole flow at 1440×900 and at 1366×768, the common school laptop. It ran `?sim=1` in headless Chrome on `main` at 02dd31d, with every screen captured (test log T18). Each screen was then read against `docs/ux-brief.md` and outside guidance. **The bar is the team's: sober, almost clinical.** The app is mostly there; what is left is consistency, and operator controls showing on the child's screens.

## Fix first: the measurement or the flow is at stake

| # | Where | Problem | Change |
|---|---|---|---|
| 1 | Reading and calibration, 1366×768 | The "Processado neste aparelho" badge sits under the reading stage, so the page is 821 px tall in a 768 px window. **The text can scroll while the child reads.** | Hide the page footer on the reading and calibration stages; show the badge only between screens. |
| 2 | Transitions and module intros | **Operator controls show on the child's screen:** "Ver replay", "Recalibrar o olhar (opcional)", "Modo apresentação", "Pular esta etapa". The brief keeps the participant surface to instructions only; a child can click them, and they pull the eyes. | Move them behind an operator control: a small corner menu, or a keyboard shortcut listed on the setup screen. |
| 3 | Comprehension questions | Answers are small buttons, each as wide as its own text, so they are uneven, and they need the mouse (T02). | Equal, full-width options, with the keys 1–3 shown beside them. |
| 4 | "Sou o adulto: continuar" | The child can click through to the result. | Make it deliberate: press and hold, or a key only the adult is told. |

## Sober and clinical: consistency

| # | Where | Problem | Change |
|---|---|---|---|
| 5 | Whole flow | Three backgrounds in one session: grey (setup, consent, result), white (intros, check), cream (calibration, reading). | One rule: grey for operator screens, white for participant screens, cream only on the reading stage, where it is required. |
| 6 | Camera check | The "fique parado" box uses the warning orange, which the result reserves for a level. | Neutral or teal info box with a bold title. In a clinical UI, colour means status. |
| 7 | "Parabéns, você terminou!" | A star with brown confetti: the only decoration in the app, in a colour used nowhere else. | The same quiet check as the transitions. Keep the warm words. |
| 8 | Result screen | It has no header, and the language switch floats as a link. It looks unlike the PDF it summarises. | The same header as the PDF: the mark, date, participant line and language. Screen and report then read as one document. |
| 9 | Result screen and PDF | With no indicators, "Se a leitura continuar preocupando, procure a escola ou um profissional." appears twice (`noneSub`: `OperatorResult.tsx` lines 182 and 201, `pdfContent.ts` lines 61 and 177). | Say it once, under "O que fazer agora". |
| 10 | Setup | The lead says "Leva cerca de 10 minutos"; the summary beside it says "≈ 5,5 min". | Use the computed figure in the lead, or say "cerca de 5 a 10 minutos". |
| 11 | Whole flow | Nothing shows how far along the session is (about 6–10 min). | A quiet "Etapa 3 de 6" on non-reading screens. Never on the reading stage. |
| 12 | Calibration quality | Degrees and frame rate are shown to the child. | The child sees "Pronto"; the numbers go in an operator panel (or stay, labelled "para quem aplica", as now, but collapsed). |
| 13 | Consent vs other screens | Some screens are left-aligned, others centred. | Operator screens left-aligned in the setup's grid; participant screens centred. |

## What already works

- One accent colour, calm type, large reading text, plenty of space.
- Enter to move on everywhere; no page errors in either run.
- The privacy badge, and the "não é diagnóstico" claims in place.
- Font sizes:
  - nothing below 13 px;
  - body text 15–17 px;
  - reading text far larger.

## Outside guidance behind these

- **Head movement:**
  - head movement is the main cause of failure in webcam gaze;
  - studies tell participants plainly to keep still, light the face from the front, and check quality after calibration (TurkerGaze, arXiv 1504.06755; the Chiasm/WebGazer validation, arXiv 2611.04946).
  - This supports #1, #6 and #12.
- **Camera and microphone permission:**
  - explain the request before the browser asks for it;
  - ask at a moment of intent;
  - offer a path without the camera (web.dev, "Permission best practices" and the Google Meet case study).
  - The app does this; keep it.
- **Children 6–9 (NN/g, Google "Designing for kids"):**
  - cut cognitive load;
  - avoid unneeded sounds and visuals;
  - keep navigation simple;
  - use large targets.
  - This supports #2, #3 and #7.
