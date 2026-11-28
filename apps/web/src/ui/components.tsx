// Shared building blocks. Owned by the design work; other features use them
// and ask for changes instead of editing them in passing. Everything renders
// from the tokens in tokens.css, so a brand is a token swap.
//
// Participant surfaces (instructions, encouragement) use ModuleIntro,
// Transition and ProgressSteps. Operator surfaces (setup, quality, results)
// use the rest. Participants never see speed, errors or scores.

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react'
import { defineStrings, fill, useLang } from '../i18n/index.tsx'
import { Icon, type IconName } from './icons.tsx'

export { Icon, type IconName } from './icons.tsx'
export { ageSkin, byAge, useAgeSkin, type AgeSkin, type AgeInput } from './age.ts'
export { BrandMark, BRAND_IDS, BRAND_NAMES, DEFAULT_BRAND, PRODUCT_NAME, setBrand, useBrand, useBrandStrings, useBrandSwitcher, type BrandId } from './brands/index.tsx'

const useS = defineStrings('ui', {
  pt: {
    simulated: 'simulado (demo)',
    replay: 'Ouvir de novo',
    speaking: 'Falando…',
    transition: 'Muito bem! Vamos para a próxima.',
    continue: 'Continuar',
    stepOf: 'Etapa {current} de {total}',
    langLabel: 'Idioma da interface',
    totalTime: 'tempo total de leitura',
    operatorTools: 'Para quem aplica',
    holdHint: 'Segure para continuar',
  },
  en: {
    simulated: 'simulated (demo)',
    replay: 'Listen again',
    speaking: 'Speaking…',
    transition: 'Well done! On to the next one.',
    continue: 'Continue',
    stepOf: 'Step {current} of {total}',
    langLabel: 'Interface language',
    totalTime: 'total reading time',
    operatorTools: 'For the person running it',
    holdHint: 'Hold to continue',
  },
})

/* ------------------------------------------------------------------ actions */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'md' | 'lg'
  /** An icon before the label. */
  icon?: IconName
  /** An icon after the label, e.g. arrowRight on a "next" action. */
  iconAfter?: IconName
}

export function Button({ variant = 'primary', size = 'md', icon, iconAfter, className = '', children, ...rest }: ButtonProps) {
  return (
    <button type="button" className={`btn btn-${variant} ${size === 'lg' ? 'btn-lg' : ''} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={size === 'lg' ? 22 : 20} />}
      {children}
      {iconAfter && <Icon name={iconAfter} size={size === 'lg' ? 22 : 20} />}
    </button>
  )
}

/* ------------------------------------------------------------------ layout */

/** A full screen with a title, an optional lead line and actions at the bottom. */
export function Screen({
  title,
  lead,
  children,
  actions,
  width = 'default',
  className = '',
}: {
  title?: ReactNode
  lead?: ReactNode
  children?: ReactNode
  actions?: ReactNode
  width?: 'narrow' | 'default' | 'wide'
  className?: string
}) {
  return (
    <section className={`screen screen--${width} ${className}`}>
      {title && <h1 className="screen-title">{title}</h1>}
      {lead && <p className="screen-lead">{lead}</p>}
      <div className="screen-body">{children}</div>
      {actions && <div className="screen-actions">{actions}</div>}
    </section>
  )
}

export function Card({ children, className = '', tone = 'default' }: { children: ReactNode; className?: string; tone?: 'default' | 'sunken' | 'outline' }) {
  return <div className={`card ${tone === 'default' ? '' : `card--${tone}`} ${className}`}>{children}</div>
}

/* ------------------------------------------------------------------ labels */

/** Marks a module or number that is not backed by a real measurement yet (operator surfaces only). */
export function SimulatedTag() {
  const s = useS()
  return <span className="tag tag-simulated">{s.simulated}</span>
}

export type BadgeTone = 'neutral' | 'accent' | 'low' | 'elevated' | 'inconclusive'

/**
 * A short status label. Level tones are the calm level colours (never red);
 * use them for quality too: low = good, elevated = fair, inconclusive = poor
 * or not measured. Always pair the tone with words, never colour alone.
 */
export function Badge({ tone = 'neutral', icon, children }: { tone?: BadgeTone; icon?: IconName; children: ReactNode }) {
  return (
    <span className={`badge badge--${tone}`}>
      {icon ? <Icon name={icon} size={14} /> : <span className="badge-dot" aria-hidden="true" />}
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ numbers */

/**
 * One measured value: label, value with unit, an optional caption, and an
 * optional baseline line. Show total reading time as the baseline next to
 * every gaze measure (CLAUDE.md).
 */
export function Stat({
  value,
  unit,
  label,
  caption,
  baseline,
  simulated = false,
  size = 'md',
}: {
  value: ReactNode
  unit?: ReactNode
  label: ReactNode
  caption?: ReactNode
  /** e.g. "1 min 12 s": rendered as "tempo total de leitura: 1 min 12 s". */
  baseline?: ReactNode
  simulated?: boolean
  size?: 'sm' | 'md' | 'lg'
}) {
  const s = useS()
  return (
    <div className={`stat stat--${size}`}>
      <div className="stat-label">
        {label}
        {simulated && <SimulatedTag />}
      </div>
      <div className="stat-value">
        {value}
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
      {caption && <div className="stat-caption">{caption}</div>}
      {baseline && (
        <div className="stat-baseline">
          <Icon name="clock" size={14} />
          <span>
            {s.totalTime}: <strong>{baseline}</strong>
          </span>
        </div>
      )}
    </div>
  )
}

/**
 * A horizontal level meter (mic level, light, frame rate, calibration error).
 * `target` draws the acceptable zone; `tone` colours the fill by quality.
 */
export function Meter({
  label,
  value,
  min = 0,
  max = 1,
  target,
  valueText,
  tone = 'accent',
  hint,
}: {
  label: ReactNode
  value: number | null
  min?: number
  max?: number
  /** Acceptable zone [from, to] in the same units as value. */
  target?: [number, number]
  /** What a screen reader and the right-hand label say, e.g. "18 Hz". */
  valueText?: string
  tone?: 'accent' | 'low' | 'elevated' | 'inconclusive'
  hint?: ReactNode
}) {
  const id = useId()
  const pct = (v: number) => `${Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100))}%`
  return (
    <div className={`meter meter--${tone}`}>
      <div className="meter-head">
        <span id={id} className="meter-label">{label}</span>
        <span className="meter-value">{valueText ?? (value === null ? '—' : String(value))}</span>
      </div>
      <div
        className="meter-track"
        role="meter"
        aria-labelledby={id}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value ?? undefined}
        aria-valuetext={valueText}
      >
        {target && <span className="meter-target" style={{ left: pct(target[0]), width: `calc(${pct(target[1])} - ${pct(target[0])})` }} />}
        {value !== null && <span className="meter-fill" style={{ width: pct(value) }} />}
      </div>
      {hint && <div className="meter-hint">{hint}</div>}
    </div>
  )
}

/**
 * A continuous score on a horizontal scale with its uncertainty and an
 * optional provisional reference band (the Compasso signature: every value
 * next to its reference interval, as on a lab report).
 */
export function ScoreScale({
  value,
  interval,
  band,
  min = 0,
  max = 100,
  startLabel,
  endLabel,
  bandLabel,
  label,
}: {
  value: number
  /** Uncertainty, e.g. a bootstrap interval [lo, hi]. */
  interval?: [number, number]
  /** Provisional reference band from the literature. */
  band?: [number, number]
  min?: number
  max?: number
  startLabel: ReactNode
  endLabel: ReactNode
  bandLabel?: ReactNode
  /** Full sentence for screen readers, e.g. "Pontuação 64, intervalo 55 a 72". */
  label: string
}) {
  const pct = (v: number) => `${Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100))}%`
  return (
    <figure className="scale" role="img" aria-label={label}>
      <div className="scale-track">
        {band && <span className="scale-band" style={{ left: pct(band[0]), width: `calc(${pct(band[1])} - ${pct(band[0])})` }} />}
        {interval && <span className="scale-interval" style={{ left: pct(interval[0]), width: `calc(${pct(interval[1])} - ${pct(interval[0])})` }} />}
        <span className="scale-point" style={{ left: pct(value) }} />
      </div>
      <figcaption className="scale-legend">
        <span>{startLabel}</span>
        {bandLabel && (
          <span className="scale-legend-band">
            <span className="scale-swatch" aria-hidden="true" />
            {bandLabel}
          </span>
        )}
        <span>{endLabel}</span>
      </figcaption>
    </figure>
  )
}

/* ------------------------------------------------------------------ disclosure */

/** Progressive disclosure on the native element: keyboard and screen readers for free. */
export function Disclosure({ summary, children, defaultOpen = false }: { summary: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="disclosure" open={defaultOpen}>
      <summary className="disclosure-summary">
        <span>{summary}</span>
        <Icon name="chevronDown" className="disclosure-chevron" />
      </summary>
      <div className="disclosure-body">{children}</div>
    </details>
  )
}

/**
 * Controls for the adult running the session, on a participant screen
 * (replay, recalibrate, skip, presentation mode). Closed by default, small
 * and muted, so the reader's screen shows only what the reader needs and
 * nothing pulls the eyes (docs/ux/usability-review.md, item 2).
 */
export function OperatorTools({ children, defaultOpen = false }: { children: ReactNode; defaultOpen?: boolean }) {
  const s = useS()
  return (
    <details className="op-tools" open={defaultOpen}>
      <summary className="op-tools-summary">
        <Icon name="person" size={16} /> {s.operatorTools}
      </summary>
      <div className="op-tools-body">{children}</div>
    </details>
  )
}

/**
 * A button that acts only after it is held down for `ms`, with the pointer or
 * with Enter/Space while focused. For the hand-off to the adult, so a child's
 * click does not open the result.
 */
export function HoldButton({ onDone, children, ms = 1200 }: { onDone: () => void; children: ReactNode; ms?: number }) {
  const s = useS()
  const [holding, setHolding] = useState(false)
  const hintId = useId()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const done = useRef(onDone)
  done.current = onDone
  const start = () => {
    if (timer.current) return
    setHolding(true)
    timer.current = setTimeout(() => {
      timer.current = null
      setHolding(false)
      done.current()
    }, ms)
  }
  const stop = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setHolding(false)
  }
  useEffect(() => stop, [])
  return (
    <button
      type="button"
      className="btn btn-secondary hold-btn"
      data-holding={holding}
      style={{ ['--hold-ms' as string]: `${ms}ms` }}
      aria-describedby={hintId}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          start()
        }
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') stop()
      }}
      onBlur={stop}
    >
      <span className="hold-btn-fill" aria-hidden="true" />
      <span className="hold-btn-label">{children}</span>
      <span id={hintId} className="visually-hidden">{s.holdHint}</span>
    </button>
  )
}

/* ------------------------------------------------------------------ choices */

export interface ChoiceOption<T extends string> {
  id: T
  label: ReactNode
  hint?: ReactNode
  icon?: IconName | IconName[]
  /** e.g. "Recomendado". */
  badge?: ReactNode
}

/**
 * A radio group drawn as option cards (classes choice, choice-row,
 * choice-option, is-on). Arrow keys move between options natively.
 */
export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  layout = 'row',
  description,
}: {
  label: ReactNode
  value: T | null
  options: ChoiceOption<T>[]
  onChange: (v: T) => void
  layout?: 'row' | 'cards' | 'chips'
  description?: ReactNode
}) {
  const name = useId()
  return (
    <fieldset className={`choice choice--${layout}`}>
      <legend>{label}</legend>
      {description && <p className="choice-description">{description}</p>}
      <div className="choice-row">
        {options.map((o) => {
          const icons = o.icon === undefined ? [] : Array.isArray(o.icon) ? o.icon : [o.icon]
          return (
            <label key={o.id} className={`choice-option ${value === o.id ? 'is-on' : ''}`}>
              <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
              {icons.length > 0 && (
                <span className="choice-icons" aria-hidden="true">
                  {icons.map((n) => (
                    <Icon key={n} name={n} size={layout === 'cards' ? 24 : 20} />
                  ))}
                </span>
              )}
              <span className="choice-label">{o.label}</span>
              {o.hint && <small>{o.hint}</small>}
              {o.badge && <span className="choice-badge">{o.badge}</span>}
              <span className="choice-indicator" aria-hidden="true" />
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

/** PT | EN switch for operator screens. */
export function LangToggle() {
  const s = useS()
  const { lang, setLang } = useLang()
  return (
    <div className="lang-toggle" role="group" aria-label={s.langLabel}>
      {(['pt', 'en'] as const).map((l) => (
        <button key={l} type="button" className="lang-toggle-option" aria-pressed={lang === l} onClick={() => setLang(l)} lang={l === 'pt' ? 'pt-BR' : 'en'}>
          {l === 'pt' ? 'PT' : 'EN'}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ participant */

/**
 * The intro of every module: one picture, a title, the spoken instruction
 * written out, and a button to hear it again. Put the start action in
 * `actions`. `speaking` shows that the recorded voice is playing.
 */
export function ModuleIntro({
  picture,
  title,
  instruction,
  onReplay,
  speaking = false,
  replayLabel,
  actions,
  children,
}: {
  picture: ReactNode
  title: ReactNode
  instruction?: ReactNode
  onReplay?: () => void
  speaking?: boolean
  replayLabel?: string
  actions?: ReactNode
  children?: ReactNode
}) {
  const s = useS()
  return (
    <section className="module-intro">
      <div className="module-intro-picture">{picture}</div>
      <h1 className="module-intro-title">{title}</h1>
      {instruction && <p className="module-intro-instruction">{instruction}</p>}
      {onReplay && (
        <button type="button" className={`btn btn-ghost module-intro-replay ${speaking ? 'is-speaking' : ''}`} onClick={onReplay} aria-live="polite">
          <span className="voice-bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <Icon name="speaker" />
          {speaking ? s.speaking : (replayLabel ?? s.replay)}
        </button>
      )}
      {children}
      {actions && <div className="module-intro-actions">{actions}</div>}
    </section>
  )
}

/**
 * The soft transition between modules ("Muito bem! Vamos para a próxima.").
 * Moves on by itself after `delayMs`; the button lets a keyboard or switch
 * user move on sooner. Never shows how the person did.
 */
export function Transition({ message, onDone, delayMs = 2200 }: { message?: ReactNode; onDone: () => void; delayMs?: number }) {
  const s = useS()
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  }, [onDone])
  useEffect(() => {
    const t = setTimeout(() => done.current(), delayMs)
    return () => clearTimeout(t)
  }, [delayMs])
  return (
    <section className="transition" role="status">
      <svg className="transition-mark" viewBox="0 0 64 64" width="88" height="88" aria-hidden="true">
        <circle className="transition-ring" cx="32" cy="32" r="29" />
        <path className="transition-check" d="M20 33.5l8 8 16-18" />
      </svg>
      <p className="transition-message">{message ?? s.transition}</p>
      <Button variant="secondary" onClick={onDone} iconAfter="arrowRight">
        {s.continue}
      </Button>
    </section>
  )
}

/**
 * Where the person is in the sequence. `dots` for participants (no labels,
 * no counts of right or wrong), `labeled` for the operator.
 */
export function ProgressSteps({
  total,
  current,
  labels,
  variant = 'dots',
  showCount = false,
}: {
  total: number
  /** Zero-based index of the current step. */
  current: number
  labels?: ReactNode[]
  variant?: 'dots' | 'labeled'
  /** Also write "Etapa 2 de 4" beside the dots. */
  showCount?: boolean
}) {
  const s = useS()
  const text = fill(s.stepOf, { current: Math.min(current + 1, total), total })
  if (showCount) {
    return (
      <div className="progress-count">
        <ProgressSteps total={total} current={current} labels={labels} variant={variant} />
        <span aria-hidden="true">{text}</span>
      </div>
    )
  }
  return (
    <ol className={`progress-steps progress-steps--${variant}`} aria-label={text}>
      {Array.from({ length: total }, (_, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo'
        return (
          <li key={i} className="progress-step" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="progress-step-dot" aria-hidden="true">
              {variant === 'labeled' && state === 'done' && <Icon name="check" size={12} />}
            </span>
            {variant === 'labeled' && labels?.[i] !== undefined && <span className="progress-step-label">{labels[i]}</span>}
          </li>
        )
      })}
    </ol>
  )
}
