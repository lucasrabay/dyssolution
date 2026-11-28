// Shared building blocks. Owned by the design work; other features use them
// and ask for changes instead of editing them in passing.

import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function Button({ variant = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  return <button type="button" className={`btn btn-${variant} ${className}`} {...rest} />
}

/** A full screen with a title, an optional lead line and actions at the bottom. */
export function Screen({ title, lead, children, actions }: { title?: ReactNode; lead?: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <section className="screen">
      {title && <h1 className="screen-title">{title}</h1>}
      {lead && <p className="screen-lead">{lead}</p>}
      <div className="screen-body">{children}</div>
      {actions && <div className="screen-actions">{actions}</div>}
    </section>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>
}

/** Marks a module or number that is not backed by a real measurement yet (operator surfaces only). */
export function SimulatedTag() {
  return <span className="tag tag-simulated">simulado (demo)</span>
}
