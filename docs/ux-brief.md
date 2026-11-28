# UI/UX build prompt — DRAFT v1 (28/11/2026)

> Status: draft v2 from the Q&A session, fitted to the repo `lucasrabay/dyssolution`. **Pending:** brand choice, and the claims conflict (see Open items).
> Paste everything below the line into a Claude Code session opened in `dyssolution/`.

---

## 0. Your role and the goal

You are a senior product designer + front-end engineer, and you build this alone. In **8 hours** you will build the complete assessment experience of a reading-difficulty screening product, polished enough to win a hackathon judged mainly by **tech/product people and investors**. It must feel like a real, trustworthy **health instrument**: calm, precise, honest, and technically impressive, with no gimmicks.

Read `CLAUDE.md`, `CONTRIBUTING.md`, `docs/privacy.md`, `docs/decisions/`, `research/evidence.md` and `packages/gaze/README.md` first. Their engineering, privacy and layout rules all apply. **Known conflict:** §2 and the voice/touch modules go beyond `docs/claims.md` and the "Ideas not decided" section of `CLAUDE.md`. The team has chosen to build them for the demo anyway; keep all such copy in one strings file so it can be switched back to the claims.md wording in one place.

## R. Repository fit (non-negotiable)

- Stack as it is: **Vite + React 19 + TypeScript strict, plain CSS** (`apps/web/src/ui/`), Hono server under `/api`. No Tailwind or UI kit unless you justify it; pin any new dependency exactly and say why.
- **Gaze is real**: build `<ReadingSession text onDone>` in `apps/web/src/features/session/` from the dysdetect pieces listed in `docs/decisions/0003-…`, behind the `./browser` entry of `@dyssolution/gaze`. Use `@dyssolution/gaze/testing` (simulated gaze) for building every other screen and for the pre-recorded fallback.
- The observer view (§5) needs a live gaze stream. Add an optional in-memory callback (e.g. `onLiveGaze`) to the session; raw samples still never leave the browser or get stored. Any change to `contract.ts` raises `CONTRACT_VERSION`.
- **Privacy rules bind the UI**: fonts, audio files and models are self-hosted in the app (no Google Fonts, no CDN, no runtime model download); no analytics. **Do not use the browser Web Speech API** for recognition: Chrome sends the audio to a server.
- **Voice, on device**: for timing (RAN, reading time, pauses) use local voice-activity detection on the mic stream. For word-level voice-follow, try a bundled on-device PT-BR recognizer restricted to the target text's words (e.g. vosk-browser with a small PT model; check its licence and size first). If it isn't working by hour 5, the observer view shows gaze + voice activity per line only, and says so.
- Modules not backed by a real measurement yet are labeled in the operator UI as "simulado (demo)".
- Text on screen in PT-BR via a strings file with an EN variant; code and docs in English. Branch `product/…`, never commit to `main`, run `npm run check` before calling it done.

## 1. The product in one paragraph

A browser app that screens **children (6+), teens and adults** for reading difficulty using **voice, touch and webcam gaze**, all processed **on the device**. It is sold to two kinds of customers:
- **Medical centers** (pediatria, fonoaudiologia, neuropsicologia): a fast, structured pre-assessment that helps professionals decide who needs a full evaluation, and gives them data to start it with.
- **Schools / secretarias de educação**: early identification under Lei 14.254/2021, so that children are not diagnosed late (mean age at diagnosis was 8.6 in an Instituto ABCD survey of 137 families; local studies found SUS speech-therapy waits of about a year and a half).

The output is never a diagnosis. It is a **structured signal + a clear recommendation of who to see next + what to do meanwhile**.

## 2. Positioning and copy (overrides CLAUDE.md §1 wording, keeps its intent)

- The product **may name dyslexia**, but only as one possible explanation a professional evaluates. It must never state or imply that the person has it, or a probability of having it.
- Approved result framing (PT-BR; provide EN equivalents):
  - Headline (elevated): **"Encontramos sinais de dificuldade na leitura que merecem uma avaliação profissional."**
  - Subline: "Isto não é um diagnóstico. Dificuldades como essa podem ter várias causas (dislexia, visão, atenção, linguagem ou falta de oportunidade de aprender), e só um profissional pode diferenciá-las."
  - Headline (low): "A leitura ficou dentro do esperado nesta triagem." + "Se as dificuldades continuarem no dia a dia, vale conversar com um profissional mesmo assim."
  - Inconclusive: "Não conseguimos medir bem desta vez." + concrete reason + "Refazer" / "Continuar só com voz".
- Forbidden: "risco de dislexia", "X% de chance", "diagnóstico", "detectamos dislexia", "problema de visão" as an explanation of gaze, red alarm colors, colored overlays, "dyslexia fonts".
- Medical-center mode uses professional language (e.g. "indicação de avaliação fonoaudiológica/neuropsicológica"). It is still **decision support for screening, not a diagnostic device**; keep a visible "Ferramenta de triagem — não substitui avaliação clínica" in the footer of every result/report.
- Gaze is explained as: "o olhar mostra onde a leitura trava, porque o cérebro demora mais para decodificar". Never as a vision problem.

## 3. Audiences, ages and operators

| Age band | Who runs it | Adaptation |
|---|---|---|
| **6–9** (1º–4º ano) | Adult-guided (teacher, parent, or clinician sets up and hands over) | Recorded voice for every instruction, big pictures, one action per screen, **CAIXA ALTA (letra bastão) at 6–7, normal case at 8+**, RAN with colors/objects (letters/digits if already reading) |
| **10–17** | Self-run, adult nearby | Less playful, longer texts, RAN letters/digits, comprehension questions |
| **18+** | Self-run | ARHQ-style self questionnaire, longer texts, no game framing, private result first |

**One universal design system, calm and minimal at the core**; age only changes the *skin* (illustration density, copy register, letter case, text length), never the layout of the measurement screens.

The operator (adult) and the participant have **separate surfaces**: the operator does setup and sees results; the participant only ever sees instructions and encouragement. **Participants never see speed, errors or scores during the test.**

## 4. The complete flow (build all of it)

Target ≤10 min for children. Every module has: intro (recorded voice + one picture) → 1–2 practice items → measured items → soft transition ("Muito bem! Vamos para a próxima.").

0. **Operator setup**: context (clínica / escola / autoavaliação), age band, language PT-BR/EN, sensors available. Present sensor mode as a first-class choice: **"Câmera + voz" (recommended) / "Só voz" / "Só toque"**; results later state what was not measured. The same fallback also triggers automatically on denied permission or bad signal. Consent: **skipped in the demo**, but leave a clearly marked placeholder step ("Consentimento — TCLE/TALE, LGPD art. 14").
1. **Environment check**: camera framing (face oval), light level, frame rate check (target ≥15 Hz effective), mic level. Friendly coaching inline: "Chegue um pouco mais perto da luz", "Centralize o rosto".
2. **Gaze calibration**: 9-point, game-like, high contrast (a dot that "pops" when looked at), then 5-point validation. Show the operator the **accuracy and precision in degrees**; if error is too high, auto-retry once, then offer "Continuar só com voz".
3. **Consciência fonológica** (touch + audio): hear a word, tap the picture that starts/ends with the same sound; syllables → phonemes.
4. **RAN by voice**: a grid of colors/objects (or letters/digits), name them as fast as possible; timing aligned to the known sequence.
5. **Decisão lexical cronometrada** (touch/keyboard): "Essa palavra existe?" Real words + pseudowords, 1–4 syllables → **word-length effect**.
6. **Leitura oral** (mic + gaze): warm-up text, then 3 short fixed texts, recalibration between texts, median of 3 → WCPM, errors, **eye-voice span**.
7. **Leitura silenciosa com olhar** (webcam): line-level only.
8. **Questionário** (form): ARHQ items (parent version for kids, self version for adults), teacher items when in school context, 2 vision questions (óculos? exame no último ano?), language of literacy.
9. **Participant end**: "Parabéns, você terminou!" celebration, no scores.
10. **Operator result** (§6).

**Reading screen rules (non-negotiable)**: one fixed layout for everyone; ordinary font (not a "dyslexia font"), ≥24 px (larger for 6–7-year-olds), the font's default letter spacing, 3–5 lines per screen, line gap ≥ ~3 cm (a webcam requirement for telling lines apart, not a reading aid), short lines, white/cream background, nothing else moving on screen. Evidence: `research/sources/4-layout-and-communication.md`.

## 5. Signature moments (what judges must remember)

1. **Live gaze + voice sync** (the hero). While the person reads aloud, an *observer view* shows the current line softly highlighted where the eyes are and each word "inking in" as the voice reaches it; the gap between them **is** the eye-voice span, drawn as a thin connecting band. **The reader's screen stays clean** (anything that moves or reacts on the reader's screen can draw the eyes and change the measures). Observer view = second window/display (projector) via a "Modo apresentação" shortcut; on a single screen, the same animation plays as an instant replay right after the text.
2. **Reading replay**: per-line timeline (time per line, fixations, return sweeps, lines marked "não atribuível"), with **"tempo total de leitura" always shown next to any gaze metric** as the baseline.
3. **Privacy you can see**: a persistent, quiet badge "Processado neste aparelho" (camera dot + lock). A "O que sai do aparelho?" panel shows the exact payload: scores only, no video, no raw gaze. Must work in airplane mode.
4. **Honest-science quality layer**: per-module quality badge (calibration error in degrees, effective Hz, % lines assignable). Bad signal → friendly inline retry during the task, never "risco alto".

## 6. Result screen (operator / adult-facing)

Order top to bottom:
1. **Level**: baixo / elevado / inconclusivo, with the §2 copy. Neutral, calm colors (no red).
2. **Profile**: decodificação / compreensão oral / misto, one plain sentence each.
3. **Why** (explainable flags, max 5): e.g. "Palavras longas foram lidas 2,3× mais devagar que as curtas (referência: ~1,4×)", "Nomeação rápida mais lenta que o esperado para a idade".
4. **Comparison**: within-person profile is primary (strengths vs weaknesses across modules); a **"faixa de referência provisória (literatura)"** is secondary, with a visible caveat that PT-BR norms are still being built.
5. **Continuous score** on a horizontal scale, with uncertainty shown.
6. **Quality per module** + what was not measured (e.g. "sem câmera: leitura silenciosa não avaliada").
7. **Next step**, three blocks:
   - **Quem procurar**: fonoaudiólogo, neuropsicólogo, psicopedagogo, plus an eye exam if the vision questions warrant it, each explained in one plain sentence. Clinic mode: suggested referral wording.
   - **Enquanto isso**: phonics with an adult, repeated reading, text-to-speech as an accommodation. No "the app will teach reading" claims.
   - **Relatório**: printable/PDF + QR summary to bring to the professional or school (scores, profile, quality, date, "não é diagnóstico").

## 7. Brand: generate options for the team to choose

"Dyssolution" stays the repo name only; the product gets a new name. Generate **4 complete brand directions**, 2 per mood, each with: name, tagline PT/EN, rationale, logo concept, palette (hex, with AA contrast checked), type pairing, one hero mock (result screen) and one reading-screen mock. Names must work in PT and EN, avoid vision metaphors, and must not contain "dislexia".
- **Clinical-trust**: clean white, deep blue/teal, precise data viz; feels like a health instrument a clinic would buy.
- **Scientific-editorial**: typographic, journal-like, monochrome + one accent; "honest science".
Starting name ideas (expand/replace): *Compasso* (reading pace + guidance), *Entrelinhas* (between the lines), *Sinal* (honest signal), *Trilha* (path to support).
Build the app with **design tokens** so the chosen direction is a single swap.

## 8. Interface language

PT-BR by default, **EN toggle** everywhere (including result and report). Test texts stay in PT-BR (they are the instrument); EN toggles UI chrome, instructions shown to the operator, and results.

Narration: **recorded human voice** (team member records PT-BR prompts). Build an audio-cue manifest (id → text → file) so recordings can be dropped in; use placeholder TTS until files exist.

## 9. Demo constraints

- Main device: **laptop webcam**. Subject: **a teammate** (adult) running the 6–9 or 18+ path. No child data.
- Must survive a live failure: a hidden shortcut loads a **pre-recorded session** and plays it through the same UI.
- Accessibility: WCAG AA contrast, keyboard operable, `prefers-reduced-motion`, large touch targets.

## 10. Build priority for 8 hours

Every module in §4 must be designed and clickable end to end. Gaze reading is real; the rest is as real as time allows, labeled "simulado (demo)" where it is not.

- **P0 (must be real)**: design system + tokens, operator setup, environment check, calibration + validation with degrees (real `ReadingSession`), oral/silent reading with the observer view and replay, lexical decision (touch timing is easy to make real), result screen, privacy badge/panel, PT/EN, pre-recorded fallback session.
- **P1 (real but simple)**: RAN timing via local voice activity, phonological awareness (touch + audio), questionnaire, printable report, inline retry coaching, word-level voice-follow.
- **P2 (can be simulated with realistic data)**: profile classifier (rule-based on the features), provisional reference band, age-skin variations beyond 6–9 and 18+.

## 11. Deliverables

1. The 4 brand directions (a single page to compare them).
2. Screen map / flow diagram of §4.
3. The working app in the repository.
4. A short list of every user-facing string (PT/EN), for review against §2.

## Open items

- [x] Repository + stack: `lucasrabay/dyssolution` (Vite, React 19, plain CSS, Hono)
- [ ] **Claims conflict**: §2 wording, voice/touch modules and the 3 levels contradict `docs/claims.md`, which needs a decision record signed by both pairs. Team chose to ignore it for now; resolve before anything is shown publicly. Note: ANVISA's own RDC 657 Q&A treats a self-test used "a título de triagem", with no diagnosis, as a class II SaMD (RDC 751/2022 Rule 11), so the "triagem" wording alone may bring the app into scope (`research/sources/5-privacy-regulation-validation.md`).
- [ ] WebGazer GPL question (decision 0002) before any public deploy
- [ ] Brand choice after seeing the 4 directions
- [ ] Who records the voice prompts
- [ ] Clinic vs school: should the demo show both contexts or one?
