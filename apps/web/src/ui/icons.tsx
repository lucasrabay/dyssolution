// One authored icon set: 24-unit grid, 1.75 stroke, round caps, currentColor.
// No eye or vision glyphs on purpose: the camera reads where reading slows
// down, it does not test eyesight.

import type { ReactElement } from 'react'

const PATHS = {
  speaker: (
    <>
      <path d="M4 9.5h3.5L12 5.75v12.5L7.5 14.5H4z" />
      <path d="M15.5 9.25a4 4 0 0 1 0 5.5M18.25 6.75a7.5 7.5 0 0 1 0 10.5" />
    </>
  ),
  camera: (
    <>
      <rect x="2.75" y="6.5" width="13" height="11" rx="2.25" />
      <path d="M15.75 10.25l5.5-3v9.5l-5.5-3" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.75 11a6.25 6.25 0 0 0 12.5 0M12 17.25V21M9 21h6" />
    </>
  ),
  touch: (
    <>
      <path d="M9.5 13V5.75a1.75 1.75 0 0 1 3.5 0V11" />
      <path d="M13 10.5a1.75 1.75 0 0 1 3.5 0v1a1.75 1.75 0 0 1 3.5 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7l-2.6-4a1.75 1.75 0 0 1 2.9-1.9L9.5 14" />
    </>
  ),
  form: (
    <>
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <circle cx="12" cy="7.75" r="0.6" fill="currentColor" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.5v4h-4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  school: <path d="M3.5 20.5h17M5.5 20.5V10L12 5.5l6.5 4.5v10.5M10 20.5v-5h4v5M10.5 10.5h3" />,
  clinic: <path d="M4 20.5h16M6 20.5V6.5A1.5 1.5 0 0 1 7.5 5h9A1.5 1.5 0 0 1 18 6.5v14M12 8.5v5M9.5 11h5M10 20.5v-3h4v3" />,
  person: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
  report: (
    <>
      <path d="M7 3.5h7l4 4v13H7z" />
      <path d="M14 3.5v4h4M9.5 12.5h6M9.5 16h6" />
    </>
  ),
  device: (
    <>
      <rect x="3" y="5" width="18" height="12" rx="1.75" />
      <path d="M8.5 20.5h7M12 17v3.5" />
    </>
  ),
} satisfies Record<string, ReactElement>

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 20, label, className = '' }: { name: IconName; size?: number; label?: string; className?: string }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  )
}
