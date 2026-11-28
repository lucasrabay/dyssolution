// The quiet, persistent "Processado neste aparelho" badge and the panel it
// opens: "O que sai do aparelho?". It shows the exact report payload when a
// result exists. Everything is local, so it works the same in airplane mode.

import { useRef, useSyncExternalStore } from 'react'
import { useReport } from './reportStore.ts'
import { usePrivacyStrings } from './strings.ts'
import './results.css'

function subscribeOnline(listener: () => void): () => void {
  addEventListener('online', listener)
  addEventListener('offline', listener)
  return () => {
    removeEventListener('online', listener)
    removeEventListener('offline', listener)
  }
}

function useOnline(): boolean {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true)
}

function BadgeIcon() {
  return (
    <svg className="rs-badge-icon" viewBox="0 0 28 16" width="28" height="16" aria-hidden="true">
      <circle cx="5" cy="8" r="3.2" className="rs-badge-dot" />
      <rect x="14" y="7" width="11" height="8" rx="1.6" className="rs-badge-lock" />
      <path d="M16.5 7V5.2a3 3 0 0 1 6 0V7" className="rs-badge-shackle" />
    </svg>
  )
}

export function PrivacyBadge() {
  const s = usePrivacyStrings()
  const dialog = useRef<HTMLDialogElement>(null)
  const report = useReport()
  const online = useOnline()

  const open = () => dialog.current?.showModal()
  const close = () => dialog.current?.close()

  return (
    <>
      <button type="button" className="rs-badge" onClick={open} aria-haspopup="dialog" aria-label={s.badgeLabel}>
        <BadgeIcon />
        <span>{s.badge}</span>
      </button>
      <dialog
        ref={dialog}
        className="rs-privacy"
        aria-labelledby="rs-privacy-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
      >
        <div className="rs-privacy-inner">
          <header className="rs-privacy-head">
            <BadgeIcon />
            <h2 id="rs-privacy-title">{s.title}</h2>
          </header>
          <p>{s.lead}</p>
          <p className={`rs-privacy-net ${online ? '' : 'is-offline'}`} role="status">
            {online ? s.online : s.offline}
          </p>
          <h3>{s.neverTitle}</h3>
          <ul className="rs-privacy-never">
            <li>{s.never_video}</li>
            <li>{s.never_gaze}</li>
            <li>{s.never_audio}</li>
            <li>{s.never_name}</li>
          </ul>
          <h3>{s.onlyTitle}</h3>
          {report ? (
            <>
              <p>{s.onlyLead}</p>
              <pre className="rs-privacy-json" tabIndex={0}>
                {JSON.stringify(report.payload, null, 2)}
              </pre>
              <details className="rs-privacy-qr">
                <summary>{s.qrText}</summary>
                <pre className="rs-privacy-json" tabIndex={0}>
                  {report.text}
                </pre>
              </details>
            </>
          ) : (
            <p className="rs-muted">{s.noResult}</p>
          )}
          <div className="rs-privacy-actions">
            <button type="button" className="btn btn-primary" onClick={close} autoFocus>
              {s.close}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
