# UX: brand, design system, screen map

- `brands.html`: the four brand directions side by side (open the file in a browser; it makes no network request). Regenerate its fonts, tokens and palette tables with `node docs/ux/build-brands.mjs` after changing any token file.
- `screen-map.md`: the flow of `docs/ux-brief.md` §4 with surfaces and sensor fallbacks.

## Brands

The recommended direction, **Compasso**, is the default: its values are `:root` in `apps/web/src/ui/tokens.css`, and `apps/web/index.html` sets `<html data-brand="compasso">`. The other three override the same variables under `[data-brand="<id>"]` in `apps/web/src/ui/brands/`. A brand is only a token swap; no component knows which brand is active, except `BrandMark`, which draws the mark and name.

- In development, `/?brand=trilha` (or `entrelinhas`, `sinal`) opens the app in that direction.
- `useBrandSwitcher()` (exported from `ui/components.tsx`) makes Shift+B cycle the four; call it once in `App.tsx`. It does nothing in a production build.
- `apps/web/src/ui/brands/brands.test.ts` fails if any brand drops below WCAG AA on the pairs in `ui/contrast.ts`, declares a token that `tokens.css` does not have, or touches the reading tokens.

**The reading screen is not brandable.** `--font-reading`, `--color-reading-*` and `--reading-*` are the instrument: Noto Sans, 32 px from `ReadingSession` (24 pt), leading 3.5 (a 112 px line pitch, about 3 cm), 34-character measure, cream `#FFFDF8`, text `#1A1A1A`.

## Fonts

All SIL Open Font License 1.1, self-hosted under `apps/web/public/fonts/<family>/` with their `OFL.txt`. Latin subset (covers Portuguese and English), variable weight axis. Copied from these exactly pinned npm packages, all released more than a week before 28/11/2026:

| Family | Package | Used by |
|---|---|---|
| Noto Sans | `@fontsource-variable/noto-sans@5.3.0` | reading text, every brand |
| Public Sans | `@fontsource-variable/public-sans@5.3.0` | Compasso |
| Hanken Grotesk | `@fontsource-variable/hanken-grotesk@5.3.0` | Trilha |
| Source Serif 4 (roman + italic) | `@fontsource-variable/source-serif-4@5.3.1` | Entrelinhas display |
| Source Sans 3 | `@fontsource-variable/source-sans-3@5.3.1` | Entrelinhas UI |
| Archivo | `@fontsource-variable/archivo@5.3.0` | Sinal |

The files are copied rather than installed as dependencies so the web package gains no runtime dependency and the browser only ever asks its own address. Faces are declared in `ui/fonts.css`; a browser downloads one only when a rule uses it.

## Components (`apps/web/src/ui/components.tsx`)

| Component | Surface | Use |
|---|---|---|
| `Button` | both | `variant` primary / secondary / ghost, `size` md / lg, optional `icon`, `iconAfter` |
| `Screen` | both | title, lead, body, actions; `width` narrow / default / wide. Participant screens centre themselves |
| `Card` | operator | `tone` default / sunken / outline |
| `SimulatedTag` | operator | "simulado (demo)" on anything not backed by a real measurement |
| `Badge` | operator | `tone` neutral / accent / low / elevated / inconclusive. Use level tones for quality too (low = good, elevated = fair, inconclusive = poor). Always with words |
| `Stat` | operator | value + unit + label + caption; `baseline` adds "tempo total de leitura: …" (show it next to every gaze measure) |
| `Meter` | operator | mic level, light, Hz, calibration error; `target` draws the acceptable zone; `role="meter"` |
| `ScoreScale` | operator | continuous score with its interval and the provisional reference band (Compasso's signature) |
| `Disclosure` | operator | native `<details>` |
| `ChoiceGroup` | operator | radio group as option cards (`row`, `cards`, `chips`); arrow keys work |
| `LangToggle` | operator | PT / EN |
| `ModuleIntro` | participant | picture + title + written instruction + "Ouvir de novo" replay; `speaking` shows the voice playing |
| `Transition` | participant | "Muito bem! Vamos para a próxima.", moves on by itself, button for keyboard users |
| `ProgressSteps` | both | `dots` for participants (no labels, no scores), `labeled` for the operator |
| `Icon` | both | one authored 24-grid set, no eye or vision glyphs |
| `BrandMark` | operator | the active brand's mark and name |

Class names other features use are kept: `btn*`, `screen*`, `card`, `tag`, `tag-simulated`, `reading-stage`, `reading-text`, `reading-line`, `reading-word`, `reading-done`, `calibration-stage`, `calibration-dot` (add `is-hit` to make it pop), `choice*`, `app`, `app-main`, `app-footer`.

## Age skin

`useAgeSkin(record?.setup)` sets `<html data-age>`: `early` (6–7, or 6–9 without an exact age), `child` (8–9), `teen` (10–17), `adult` (18+). The CSS uses it for letter case (CAIXA ALTA for `early` on participant instructions, titles and transitions), instruction size and illustration density (`.illo-extra` hides for teen and adult). Copy register and length come from the strings; `byAge(skin, { early, child, teen, adult })` picks them. The skin never changes the layout of a measurement screen, and the reading text is never transformed: texts for 6–7 should be written in capitals if that is wanted.
