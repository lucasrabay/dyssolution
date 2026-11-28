# 0007. Present the product as a dyslexia screening prototype

Date: 2026-11-28 · Status: proposed, needs one reviewer from each pair. `docs/claims.md` is unchanged until then.

## Context

`docs/claims.md` says the product describes how a person read a text and may not say "screening", "risk" or "signs of dyslexia". `docs/ux-brief.md` already goes the other way: it calls the product a "triagem", shows three levels and a score, and lists this as an open "claims conflict" that needs a decision record signed by both pairs. The team's intent, stated on 2026-11-28, is a screening tool that points people to a professional, names dyslexia, and is never presented as a certainty.

Research tracks F and H are answered (`research/findings/F1` to `F5`, `H1` to `H3`), and the literature is summarised in `research/evidence.md`. This record settles the conflict with that evidence in hand.

Two directions were considered: screen for dyslexia only, or also for ADHD and tell the two apart by reading pattern.

## Decision

1. **The product is presented as a screening prototype for dyslexia** ("triagem de dislexia"). Its purpose is to tell a person when a professional assessment is worth seeking. It is never presented as a diagnosis or as certain.
2. **Dyslexia only.** No claim about ADHD or any other condition.
3. **A result is a list of indicators, not a verdict.** Each indicator is one measure compared with a written reference, and the page says which indicators were found. Suspicion is stronger when independent indicators agree: reading time from gaze, reading aloud, and family history.
4. **Every result says other causes are possible and that only a professional can tell them apart**, using the subline already in the UX brief.
5. **Every result page says the tool is in validation and is not a diagnosis.** No accuracy figure is shown as the app's own until the app has been validated.
6. **Until validation, the screening output is for the demo and for approved research only.** No public link where families or schools run it.
7. **Unchanged:** a reading that fails its quality limits gives no result (the contract already enforces this); no session with a child outside a study approved by a research ethics committee (H1); video and audio never leave the browser.

## Why

What supports it (numbers and their limits are in `research/evidence.md`):

- Readers with dyslexia are slower and fixate more, and reading time is the strongest single signal. On the Swedish laboratory data, reading time alone nearly matched the full gaze model; on Serbian data gaze added to it. Reading time per line and per text is what a webcam keeps (F4).
- A webcam can measure reading well enough to reproduce a laboratory effect (Serrano-Carot et al. 2026, in F1 and F2).
- Oral reading rate has Brazilian reference values by school year, and the voice task measures it.
- Comparable tools are offered as screening with "not a diagnosis" wording (Lexplore, Dytective; H2), and Lei 14.254/2021 asks for early identification without naming a protocol.
- The expert consensus accepts "risk / no risk" screening when it leads to support (Carroll et al. 2025, in H3). Pointing to a professional and to the school is that next step.

Why dyslexia only:

- Children with ADHD alone read like typical readers in gaze measures (Caldani et al. 2022, n = 96), and in the one Portuguese study fixations on long, rare words separated dyslexia from inattentive ADHD (Pereira et al. 2023, 59 children). Reading gives no ADHD pattern to find.
- The same results are a point in the product's favour: the screening should not be set off by ADHD alone.

What the findings say against it, and what this decision does about each:

| Finding | What it says | How this decision answers it |
|---|---|---|
| H2, and `research/sources/5-privacy-regulation-validation.md` | Naming a condition and referring by result is a medical device once distributed, even free. ANVISA's own Q&A treats a self-test "a título de triagem" as class II | Point 6: demo and approved research only. Public release needs validation and an ANVISA classification first |
| H3 | A category from one unvalidated session is not supported; verbal levels overstate certainty; an "inconclusive" category harms | Indicators are listed, not summed into a level or score; no "baixo / elevado"; a failed reading is "não foi possível medir" |
| Specificity (answers A4; H3) | No classifier has been tested against poor readers without dyslexia | Point 4, the vision questions and the referral: the professional separates the causes |
| F2 | No study validates webcam gaze for this | Point 5: no accuracy claimed for the app |
| H3, label evidence | Teachers and parents may expect less of a child labelled dyslexic | The page speaks of indicators in one reading and never says the person has dyslexia |

What we chose not to do: claim ADHD; show a level, a score or a probability; describe reading without saying what it is for, which the team judges leaves the product without a purpose.

## Where this differs from `docs/ux-brief.md`

The brief's §2 and §6 are the product pair's current copy. This decision keeps most of it and changes four things, which the reviewers should settle explicitly:

| UX brief | This decision | Reason |
|---|---|---|
| "Sinais de dificuldade na leitura"; dyslexia named only as one possible cause; "risco de dislexia" forbidden | "Triagem de dislexia" and "indicadores associados à dislexia", with the brief's "várias causas" subline kept | The team's choice on 2026-11-28 to name the condition. "Risco de dislexia" stays forbidden |
| Level: baixo / elevado / inconclusivo | No level; the indicators found are listed | H3 |
| Continuous score on a scale | No score | H3; no validated scale exists |
| "A leitura ficou dentro do esperado nesta triagem." | "Esta leitura não apresentou indicadores associados à dislexia." | There are no Portuguese norms to be "within", and a clean session must not reassure. It says what was looked for, as the headline with indicators does, and speaks of this reading only |

The brief's "Não conseguimos medir bem desta vez" with a concrete reason, its footer "Ferramenta de triagem — não substitui avaliação clínica", its ban on red alarm colours and its next-step blocks all stand.

## Consequences

- **`docs/claims.md` is replaced by the text below** when this is approved.
- **`CLAUDE.md` ("no 'screening' wording anywhere"), `README.md` ("shows no dyslexia score") and the status note at the top of `research/answers-2026-11-28.md` repeat the old rule** and must be reworded in the same pull request. `docs/ux-brief.md` §2 and §6 change as in the table above.
- **The core pair owes a written rule for each indicator**: the measure, the reference it is compared with, and the source of that reference. Candidates: reading time against the degradation experiment on open laboratory data; oral reading rate against the Brazilian values by school year (Alves et al. 2021, flagged in `research/sources/README.md` as optimistic); a first-degree relative with reading difficulty. An indicator without a written source is not shown.
- **`SessionRecord` needs an indicators field**, which is a contract change and needs a reviewer from each pair.
- **Family history now feeds the result.** The consent text must say so, the answers are health data (H1), and the rule proposed in H1 that questionnaire answers never touch a result has to change with it.
- **The wording proposed at the end of H2 and H3 is superseded where it bans "triagem", naming dyslexia, or a referral shown because of a result.** Their other points stand: claims count wherever they are made, a failed reading is not a result, no reassurance from a clean session.
- **Revisit when** a validation study gives the app's own sensitivity and specificity, or before any public release, whichever comes first.

## Proposed text for `docs/claims.md`

```markdown
# What the product may say

Owned by the core pair. Changing this file needs one reviewer from each pair and a decision record.

## The rule today

The product is a **screening prototype for dyslexia**. It measures how a person reads and says when the reading shows indicators associated with dyslexia, so the person can seek a professional assessment. It does not diagnose, it is not certain, and it is still in validation. See decision 0007.

| Say | Do not say |
|---|---|
| "Triagem de dislexia", "rastreio" | "Diagnóstico", "teste de dislexia", "exame", "laudo" |
| "Esta leitura apresentou indicadores associados à dislexia." | "Você tem dislexia", "detectamos dislexia", "risco de dislexia" |
| "Isto não é um diagnóstico. Dificuldades como essa podem ter várias causas (dislexia, visão, atenção, linguagem ou falta de oportunidade de aprender), e só um profissional pode diferenciá-las." under every result with indicators | Anything about ADHD or another condition as a finding |
| "Vários indicadores apontaram na mesma direção." with the indicators listed | A level, score, percentage or probability for the person ("elevado", "78%") |
| "Recomendamos uma avaliação com fonoaudiólogo ou psicólogo. Converse também com a escola." | "Problema de visão" as an explanation of gaze |
| "Esta leitura não apresentou indicadores associados à dislexia. Se a leitura continuar preocupando, procure a escola ou um profissional." | "Sem risco", "leitura normal", "dentro do esperado", "fique tranquilo" |
| "Não foi possível medir esta leitura." with the likely reason | "Inconclusivo" as a result, or any result when the quality limits fail |
| "Ferramenta de triagem em validação. Não substitui avaliação clínica." on every results page | "Validado", "comprovado", or an accuracy figure presented as the app's own |
| A research result stated as research, with its source and its limits | Fixation counts or durations compared with other readers or laptops; anything about saccade size or speed |

Screen text is Portuguese. The same rule applies to the pitch, the README, the site and messages to schools.

## What a result is

- A list of indicators. Each one is a measure compared with a written reference whose source is recorded.
- More indicators agreeing means a stronger suspicion. The page shows which ones, not a sum.
- Indicators come from reading time by gaze, reading aloud, and family history. Family history is used only with the adult's consent to that use.

## Limits

- Demo and approved research only. No public link until the app has its own validation and its regulatory status is settled (H2).
- No session with a child outside a study approved by a research ethics committee (H1).
- Dyslexia only. Reading does not show ADHD.

## Why

- The measurement is coarse: plan for 15 to 30 samples per second and 2° to 4° of error. It tells lines apart, not words.
- The app's own accuracy is not measured. The supporting evidence is from laboratory eye trackers and from oral reading studies, in `research/evidence.md`, `research/findings/` and decision 0007.
- No published study has validated webcam gaze for identifying dyslexia (F2).

## What would change it

A validation study with the app's own sensitivity and specificity, and a decision record that both pairs sign.
```
