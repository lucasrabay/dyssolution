# Screen map

The assessment flow of `docs/ux-brief.md` §4 as it runs in the app (`apps/web/src/app/flow.tsx`, `steps.tsx`). Each step is on one surface: the **operator** (the adult: setup, questionnaire, results) or the **participant** (instructions and encouragement only, never speed, errors or scores).

```mermaid
flowchart TD
  classDef op fill:#e3f0f2,stroke:#0b5866,color:#0f2530
  classDef part fill:#fffdf8,stroke:#7d8f98,color:#0f2530
  classDef fall fill:#eceff1,stroke:#56636b,color:#0f2530,stroke-dasharray:4 3
  classDef hidden fill:#ffffff,stroke:#b9c3c8,color:#4b5e68,stroke-dasharray:2 2

  setup["0 · Operator setup<br/>context · age band · sensors<br/>Câmera + voz (recommended) / Só voz / Só toque<br/>language PT/EN"]:::op
  consent["Consent placeholder<br/>TCLE / TALE · LGPD art. 14<br/>skipped in the demo"]:::op
  env["1 · Environment check<br/>face oval · light · frame rate ≥ 20 Hz · mic level<br/>inline coaching"]:::part
  calib["2 · Gaze calibration<br/>9 points, then 5-point validation<br/>operator sees accuracy and precision in degrees"]:::part
  retry{"error too high?"}
  phon["3 · Consciência fonológica<br/>touch + audio"]:::part
  lex["5 · Decisão lexical<br/>'Essa palavra existe?' · touch"]:::part
  oral["6 · Leitura oral<br/>warm-up + 3 texts · mic (+ gaze)<br/>recalibrate between texts"]:::part
  silent["7 · Leitura silenciosa<br/>webcam · line level"]:::part
  quest["8 · Questionário<br/>ARHQ · teacher items · vision · literacy language"]:::op
  pend["9 · 'Parabéns, você terminou!'<br/>no scores"]:::part
  result["10 · Operator result<br/>level · profile · why · quality · next step · report"]:::op

  setup --> consent --> env
  env -- "camera + mic OK" --> calib
  env -- "camera denied or no face → Só voz" --> phon
  env -- "mic denied too → Só toque" --> phon
  calib --> retry
  retry -- "no" --> phon
  retry -- "yes, first time: auto-retry once" --> calib
  retry -- "yes, again → 'Continuar só com voz'" --> voiceonly["mode becomes Só voz<br/>calibration and silent reading<br/>marked 'não medido'"]:::fall
  voiceonly --> phon
  phon --> lex
  lex --> oral
  lex -. "Só toque" .-> quest
  oral -- "Câmera + voz" --> silent
  oral -. "Só voz: no camera" .-> quest
  silent --> quest
  quest --> pend --> result
  result -- "Nova avaliação" --> setup
  result -- "inconclusive: Refazer" --> env

  demo["Shift+D: pre-recorded session<br/>(live-failure fallback)"]:::hidden -.-> result
  observer["#/observer: presentation window<br/>live gaze + voice, second display"]:::hidden -.- oral
```

## Inside every participant module

```mermaid
flowchart LR
  classDef part fill:#fffdf8,stroke:#7d8f98,color:#0f2530
  intro["Intro<br/>one picture + recorded voice<br/>'Ouvir de novo'"]:::part --> practice["1–2 practice items<br/>feedback allowed"]:::part --> measured["Measured items<br/>no feedback on right or wrong"]:::part --> transition["'Muito bem! Vamos para a próxima.'"]:::part
  measured -. "bad signal" .-> coach["Inline retry with coaching<br/>never 'risco alto'"]:::part -.-> measured
```

Components for these: `ModuleIntro`, `Transition` and `ProgressSteps` (dots variant) in `apps/web/src/ui/components.tsx`.

## Fallback rules

| Trigger | What happens | What the result says |
|---|---|---|
| Operator picks **Só voz** | Calibration and silent reading do not run | "Sem câmera: leitura silenciosa não avaliada" |
| Operator picks **Só toque** | Calibration, oral and silent reading do not run | Each skipped module listed as not measured |
| Camera permission denied, or no face found | `EnvironmentCheck` calls `onFallback('voz')`; the flow downgrades | as Só voz, reason "permission" |
| Mic permission denied as well | `onFallback('toque')` | as Só toque, reason "permission" |
| Calibration error too high twice | `CalibrationFlow` offers "Continuar só com voz"; the flow downgrades to Só voz | calibration skipped, reason "quality" |
| Bad signal during a task | Inline retry with coaching on the same screen | per-module quality badge; never a level from bad data |
| Overall quality fails | Level **Inconclusivo** | "Não conseguimos medir bem desta vez." + reason + "Refazer" / "Continuar só com voz" |

## Surfaces

| Step | Surface | Owner (feature) |
|---|---|---|
| setup, consent | operator | `features/setup` |
| environment, calibration | participant | `features/session` |
| phonology, lexical | participant | `features/modules` |
| oralReading, silentReading | participant | `features/reading` |
| questionnaire | operator | `features/modules` |
| participantEnd | participant | `features/results` |
| result | operator | `features/results` |

RAN (rapid naming by voice) is built in `features/modules/ran` but left out of the flow by team decision (2026-11-28). To bring it back, add `ran` to `STEP_ORDER` in `apps/web/src/app/flow.tsx` and to the core modules in `features/results/scoring.ts`.

**Update (2026-11-28):** the flow is now the reading only: setup → environment → calibration → oral reading → silent reading → participant end → result. Phonological awareness, lexical decision, RAN and the questionnaire are built in `features/modules` but left out of `STEP_ORDER`, and the "Só toque" mode is no longer offered. The diagram above still shows the original battery.
