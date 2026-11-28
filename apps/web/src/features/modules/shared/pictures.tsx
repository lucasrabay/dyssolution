// Original inline-SVG pictures for the task modules (no external images).
// Drawn on a 100 × 100 box with a dark outline and a small flat palette set in
// modules.css (.ill-*), so they stay legible at phone size and in print.

import type { ReactElement } from 'react'

const P: Record<string, ReactElement> = {
  sol: (
    <>
      <g className="ill-stroke-only">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1="50" y1="14" x2="50" y2="24" transform={`rotate(${a} 50 50)`} />
        ))}
      </g>
      <circle className="ill-yellow" cx="50" cy="50" r="20" />
    </>
  ),
  lua: <path className="ill-pale" d="M60 16 A35 35 0 1 0 60 84 A27 27 0 1 1 60 16 Z" />,
  casa: (
    <>
      <rect className="ill-cream" x="24" y="48" width="52" height="36" />
      <polygon className="ill-red" points="16,50 50,20 84,50" />
      <rect className="ill-brown" x="44" y="62" width="13" height="22" />
      <rect className="ill-blue" x="29" y="56" width="10" height="10" />
      <rect className="ill-blue" x="62" y="56" width="10" height="10" />
    </>
  ),
  cama: (
    <>
      <rect className="ill-brown" x="12" y="32" width="9" height="52" rx="2" />
      <rect className="ill-brown" x="80" y="52" width="8" height="32" rx="2" />
      <rect className="ill-white" x="21" y="54" width="59" height="12" />
      <rect className="ill-white" x="24" y="44" width="20" height="10" rx="4" />
      <rect className="ill-blue" x="40" y="50" width="40" height="20" rx="3" />
      <line className="ill-stroke-only" x1="12" y1="74" x2="88" y2="74" />
    </>
  ),
  pato: (
    <>
      <path className="ill-blue-soft" d="M10 82 Q30 76 50 82 Q70 88 90 82 L90 90 L10 90 Z" />
      <ellipse className="ill-yellow" cx="56" cy="64" rx="28" ry="15" />
      <path className="ill-yellow" d="M78 58 L90 50 L86 64 Z" />
      <circle className="ill-yellow" cx="34" cy="38" r="13" />
      <path className="ill-orange" d="M22 36 L8 41 L22 45 Z" />
      <circle className="ill-ink" cx="32" cy="34" r="2.5" />
      <path className="ill-stroke-only" d="M46 62 Q58 70 70 60" />
    </>
  ),
  bola: (
    <>
      <circle className="ill-red" cx="50" cy="50" r="32" />
      <path className="ill-white" d="M22 38 Q50 52 78 38 L80 46 Q50 60 20 46 Z" />
      <path className="ill-stroke-only" d="M50 18 Q36 50 50 82" />
    </>
  ),
  boca: (
    <>
      <path className="ill-red" d="M14 50 Q32 30 50 40 Q68 30 86 50 Q68 78 50 76 Q32 78 14 50 Z" />
      <path className="ill-white" d="M22 50 Q50 58 78 50 Q50 64 22 50 Z" />
    </>
  ),
  mesa: (
    <>
      <rect className="ill-brown" x="12" y="38" width="76" height="9" rx="2" />
      <rect className="ill-brown" x="19" y="47" width="7" height="38" />
      <rect className="ill-brown" x="74" y="47" width="7" height="38" />
      <line className="ill-stroke-only" x1="26" y1="56" x2="74" y2="56" />
    </>
  ),
  dedo: (
    <>
      <rect className="ill-skin" x="30" y="58" width="40" height="30" rx="12" />
      <rect className="ill-skin" x="40" y="12" width="20" height="56" rx="10" />
      <rect className="ill-white" x="44" y="16" width="12" height="11" rx="5" />
      <path className="ill-stroke-only" d="M44 40 Q50 43 56 40 M44 52 Q50 55 56 52" />
    </>
  ),
  mala: (
    <>
      <path className="ill-stroke-only" d="M38 34 L38 24 Q38 20 42 20 L58 20 Q62 20 62 24 L62 34" />
      <rect className="ill-brown" x="16" y="34" width="68" height="48" rx="7" />
      <rect className="ill-orange" x="30" y="34" width="7" height="48" />
      <rect className="ill-orange" x="63" y="34" width="7" height="48" />
    </>
  ),
  maca: (
    <>
      <path className="ill-red" d="M50 32 Q30 20 20 40 Q14 62 32 80 Q42 88 50 82 Q58 88 68 80 Q86 62 80 40 Q70 20 50 32 Z" />
      <path className="ill-stroke-only" d="M50 32 Q50 22 56 14" />
      <path className="ill-green" d="M54 22 Q66 10 76 18 Q66 28 54 22 Z" />
    </>
  ),
  sapo: (
    <>
      <ellipse className="ill-green" cx="50" cy="64" rx="34" ry="20" />
      <circle className="ill-green" cx="32" cy="40" r="11" />
      <circle className="ill-green" cx="68" cy="40" r="11" />
      <circle className="ill-white" cx="32" cy="40" r="6" />
      <circle className="ill-white" cx="68" cy="40" r="6" />
      <circle className="ill-ink" cx="32" cy="41" r="2.5" />
      <circle className="ill-ink" cx="68" cy="41" r="2.5" />
      <path className="ill-stroke-only" d="M34 64 Q50 74 66 64" />
    </>
  ),
  sapato: (
    <>
      <path className="ill-blue" d="M12 74 L14 46 Q16 40 24 42 L40 48 Q48 52 56 58 L80 62 Q90 64 90 74 L90 80 L12 80 Z" />
      <rect className="ill-white" x="12" y="76" width="78" height="7" rx="3" />
      <path className="ill-stroke-only" d="M36 50 L44 44 M42 54 L50 48 M48 58 L56 52" />
    </>
  ),
  dado: (
    <>
      <rect className="ill-white" x="20" y="20" width="60" height="60" rx="10" />
      {[
        [34, 34], [66, 34], [50, 50], [34, 66], [66, 66],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} className="ill-ink" cx={x} cy={y} r="5" />
      ))}
    </>
  ),
  vaca: (
    <>
      <path className="ill-stroke-only" d="M30 28 Q22 16 14 20 M70 28 Q78 16 86 20" />
      <ellipse className="ill-white" cx="20" cy="38" rx="9" ry="5" />
      <ellipse className="ill-white" cx="80" cy="38" rx="9" ry="5" />
      <ellipse className="ill-white" cx="50" cy="50" rx="26" ry="28" />
      <path className="ill-ink" d="M30 36 Q36 28 44 34 Q42 44 32 44 Z" />
      <path className="ill-ink" d="M62 52 Q72 48 74 58 Q66 64 60 58 Z" />
      <ellipse className="ill-pink" cx="50" cy="70" rx="18" ry="11" />
      <circle className="ill-ink" cx="44" cy="70" r="2.5" />
      <circle className="ill-ink" cx="56" cy="70" r="2.5" />
      <circle className="ill-ink" cx="40" cy="50" r="3" />
      <circle className="ill-ink" cx="60" cy="44" r="3" />
    </>
  ),
  vaso: (
    <>
      <path className="ill-green" d="M50 50 Q36 30 28 34 Q34 46 50 50 Z" />
      <path className="ill-green" d="M50 50 Q64 26 74 30 Q66 46 50 50 Z" />
      <path className="ill-green" d="M50 50 Q48 24 52 14 Q58 30 50 50 Z" />
      <rect className="ill-orange" x="26" y="48" width="48" height="10" rx="2" />
      <path className="ill-orange" d="M30 58 L70 58 L64 86 L36 86 Z" />
    </>
  ),
  gato: (
    <>
      <path className="ill-orange" d="M22 44 L24 14 L44 32 Z M78 44 L76 14 L56 32 Z" />
      <circle className="ill-orange" cx="50" cy="54" r="30" />
      <circle className="ill-ink" cx="39" cy="48" r="3.5" />
      <circle className="ill-ink" cx="61" cy="48" r="3.5" />
      <path className="ill-pink" d="M46 58 L54 58 L50 63 Z" />
      <path className="ill-stroke-only" d="M50 63 Q45 69 41 66 M50 63 Q55 69 59 66 M14 56 L34 60 M14 66 L34 64 M86 56 L66 60 M86 66 L66 64" />
    </>
  ),
  sino: (
    <>
      <circle className="ill-stroke-only" cx="50" cy="16" r="5" />
      <path className="ill-yellow" d="M50 20 Q28 22 28 50 L26 70 Q18 74 18 78 L82 78 Q82 74 74 70 L72 50 Q72 22 50 20 Z" />
      <circle className="ill-orange" cx="50" cy="83" r="6" />
    </>
  ),
  faca: (
    <g transform="rotate(-35 50 50)">
      <path className="ill-grey" d="M46 8 Q60 20 58 56 L44 56 Z" />
      <rect className="ill-brown" x="42" y="56" width="18" height="34" rx="5" />
      <circle className="ill-white" cx="51" cy="66" r="2" />
      <circle className="ill-white" cx="51" cy="80" r="2" />
    </g>
  ),
  fogo: (
    <>
      <path className="ill-orange" d="M50 10 Q62 30 70 38 Q84 54 78 70 Q72 88 50 90 Q28 88 22 70 Q16 52 32 36 Q34 48 42 50 Q38 28 50 10 Z" />
      <path className="ill-yellow" d="M50 46 Q60 60 62 70 Q62 82 50 84 Q38 82 38 70 Q40 60 50 46 Z" />
    </>
  ),
  mao: (
    <>
      <rect className="ill-skin" x="26" y="20" width="11" height="40" rx="5.5" />
      <rect className="ill-skin" x="39" y="12" width="11" height="46" rx="5.5" />
      <rect className="ill-skin" x="52" y="14" width="11" height="44" rx="5.5" />
      <rect className="ill-skin" x="65" y="24" width="10" height="36" rx="5" />
      <path className="ill-skin" d="M26 50 L76 50 L76 70 Q76 88 54 88 L46 88 Q30 88 26 76 L14 54 Q12 46 20 48 Z" />
    </>
  ),
  peixe: (
    <>
      <path className="ill-blue" d="M70 50 L90 32 L90 68 Z" />
      <ellipse className="ill-blue" cx="44" cy="50" rx="32" ry="20" />
      <circle className="ill-white" cx="28" cy="45" r="5" />
      <circle className="ill-ink" cx="28" cy="45" r="2.2" />
      <path className="ill-stroke-only" d="M48 34 Q56 50 48 66" />
    </>
  ),
  livro: (
    <>
      <path className="ill-white" d="M50 30 Q34 20 12 24 L12 76 Q34 72 50 80 Z" />
      <path className="ill-white" d="M50 30 Q66 20 88 24 L88 76 Q66 72 50 80 Z" />
      <path className="ill-stroke-only" d="M20 36 L42 38 M20 46 L42 48 M20 56 L42 58 M58 38 L80 36 M58 48 L80 46 M58 58 L80 56" />
      <path className="ill-blue" d="M12 76 Q34 72 50 80 Q66 72 88 76 L88 84 Q66 80 50 88 Q34 80 12 84 Z" />
    </>
  ),
  copo: (
    <>
      <path className="ill-white" d="M26 16 L74 16 L66 86 L34 86 Z" />
      <path className="ill-blue-soft" d="M29 42 L71 42 L66 86 L34 86 Z" />
    </>
  ),
  dente: (
    <path className="ill-white" d="M30 18 Q50 26 70 18 Q86 16 84 36 Q82 56 74 66 L70 86 Q66 92 62 86 L56 66 Q50 60 44 66 L38 86 Q34 92 30 86 L26 66 Q18 56 16 36 Q14 16 30 18 Z" />
  ),
}

export function hasPicture(id: string): boolean {
  return id in P
}

/** One picture. `label` is its name for assistive technology; omit for decoration. */
export function Picture({ id, label, className = '' }: { id: string; label?: string; className?: string }) {
  return (
    <svg
      className={`pic ${className}`}
      viewBox="0 0 100 100"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {P[id] ?? null}
    </svg>
  )
}

/** The intro picture of each module; `playful` adds friendly extras for children. */
export function IntroArt({ module, playful, upper = false }: { module: 'phonology' | 'ran' | 'lexical'; playful: boolean; upper?: boolean }) {
  return (
    <svg className={`intro-art ${playful ? 'is-playful' : ''}`} viewBox="0 0 240 140" aria-hidden="true" focusable="false">
      {module === 'phonology' && (
        <>
          <path className="ill-accent" d="M34 56 L48 56 L66 40 L66 100 L48 84 L34 84 Z" />
          <path className="ill-stroke-only" d="M76 54 Q86 70 76 86 M86 46 Q100 70 86 94" />
          {[118, 158, 198].map((x, i) => (
            <g key={x}>
              <rect className="ill-white" x={x - 18} y="48" width="36" height="44" rx="6" />
              <g transform={`translate(${x - 14} 56) scale(0.28)`}>{P[['bola', 'boca', 'sol'][i]]}</g>
            </g>
          ))}
        </>
      )}
      {module === 'ran' && (
        <>
          {[0, 1, 2].flatMap((r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <g key={`${r}-${c}`} transform={`translate(${42 + c * 32} ${18 + r * 36}) scale(0.28)`}>
                {P[['sol', 'casa', 'bola', 'peixe', 'copo'][(r * 2 + c) % 5]]}
              </g>
            )),
          )}
        </>
      )}
      {module === 'lexical' && (
        <>
          <rect className="ill-white" x="48" y="30" width="144" height="70" rx="10" />
          <text className="intro-art-word" x="120" y="76" textAnchor="middle">{upper ? "CASA?" : "casa?"}</text>
          <rect className="ill-accent" x="56" y="110" width="58" height="20" rx="6" />
          <rect className="ill-white" x="126" y="110" width="58" height="20" rx="6" />
        </>
      )}
      {playful && (
        <g className="intro-art-extras">
          <path className="ill-yellow" d="M214 20 L218 30 L228 32 L220 38 L222 48 L214 42 L206 48 L208 38 L200 32 L210 30 Z" />
          <path className="ill-yellow" d="M22 112 L25 119 L32 120 L27 124 L28 131 L22 127 L16 131 L17 124 L12 120 L19 119 Z" />
          <circle className="ill-pink" cx="226" cy="118" r="5" />
          <circle className="ill-blue-soft" cx="14" cy="22" r="6" />
        </g>
      )}
    </svg>
  )
}
