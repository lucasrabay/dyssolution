import { useMemo } from 'react'
import { encodeQr } from './qr.ts'

/** A QR code drawn as one SVG path, generated on the device. */
export function QrCode({ text, label, size = 168 }: { text: string; label: string; size?: number }) {
  const { path, dim } = useMemo(() => {
    const qr = encodeQr(text, 'M')
    const quiet = 4
    let d = ''
    for (let y = 0; y < qr.size; y++)
      for (let x = 0; x < qr.size; x++) if (qr.modules[y][x]) d += `M${x + quiet} ${y + quiet}h1v1h-1z`
    return { path: d, dim: qr.size + quiet * 2 }
  }, [text])
  return (
    <svg className="rs-qr" role="img" aria-label={label} width={size} height={size} viewBox={`0 0 ${dim} ${dim}`} shapeRendering="crispEdges">
      <rect width={dim} height={dim} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  )
}
