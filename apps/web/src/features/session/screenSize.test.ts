import { describe, expect, it } from 'vitest'
import { detectPlatform, estimateScreenWidth, type ScreenReading } from './screenSize.ts'

/** Physical width of a panel from its diagonal (inches) and aspect, cm. */
const widthOf = (diagonalIn: number, ax: number, ay: number) => (diagonalIn * 2.54 * ax) / Math.hypot(ax, ay)

// Common screens, with the CSS px the browser reports at the default
// scaling, and their real width.
const SCREENS: { name: string; reading: ScreenReading; realCm: number }[] = [
  { name: 'MacBook 13.3" Retina', reading: { platform: 'mac', widthPx: 1440, heightPx: 900, devicePixelRatio: 2 }, realCm: widthOf(13.3, 16, 10) },
  { name: 'MacBook Air 13.6"', reading: { platform: 'mac', widthPx: 1470, heightPx: 956, devicePixelRatio: 2 }, realCm: widthOf(13.6, 2560, 1664) },
  { name: 'MacBook Pro 14.2"', reading: { platform: 'mac', widthPx: 1512, heightPx: 982, devicePixelRatio: 2 }, realCm: widthOf(14.2, 3024, 1964) },
  { name: 'MacBook Pro 16.2"', reading: { platform: 'mac', widthPx: 1728, heightPx: 1117, devicePixelRatio: 2 }, realCm: widthOf(16.2, 3456, 2234) },
  { name: 'Laptop 13.3" 1080p at 150%', reading: { platform: 'windows', widthPx: 1280, heightPx: 720, devicePixelRatio: 1.5 }, realCm: widthOf(13.3, 16, 9) },
  { name: 'Laptop 14" 1080p at 150%', reading: { platform: 'windows', widthPx: 1280, heightPx: 720, devicePixelRatio: 1.5 }, realCm: widthOf(14, 16, 9) },
  { name: 'Laptop 15.6" 1366x768 at 100%', reading: { platform: 'windows', widthPx: 1366, heightPx: 768, devicePixelRatio: 1 }, realCm: widthOf(15.6, 16, 9) },
  { name: 'Laptop 15.6" 1080p at 125%', reading: { platform: 'windows', widthPx: 1536, heightPx: 864, devicePixelRatio: 1.25 }, realCm: widthOf(15.6, 16, 9) },
  { name: 'Chromebook 11.6" 1366x768', reading: { platform: 'chromeos', widthPx: 1366, heightPx: 768, devicePixelRatio: 1 }, realCm: widthOf(11.6, 16, 9) },
  { name: 'Chromebook 14" 1080p at 125%', reading: { platform: 'chromeos', widthPx: 1536, heightPx: 864, devicePixelRatio: 1.25 }, realCm: widthOf(14, 16, 9) },
  { name: 'Monitor 24" 1080p', reading: { platform: 'windows', widthPx: 1920, heightPx: 1080, devicePixelRatio: 1 }, realCm: widthOf(23.8, 16, 9) },
  { name: 'Monitor 27" 1440p', reading: { platform: 'windows', widthPx: 2560, heightPx: 1440, devicePixelRatio: 1 }, realCm: widthOf(27, 16, 9) },
  { name: 'Monitor 27" 5K on a Mac', reading: { platform: 'mac', widthPx: 2560, heightPx: 1440, devicePixelRatio: 2 }, realCm: widthOf(27, 16, 9) },
]

const errorPct = (est: number, real: number) => (100 * (est - real)) / real

describe('estimateScreenWidth', () => {
  it('is within 8% on laptops, MacBooks and Chromebooks at their default scaling', () => {
    for (const s of SCREENS.filter((x) => !x.name.startsWith('Monitor'))) {
      const est = estimateScreenWidth(s.reading)!
      expect(Math.abs(errorPct(est.widthCm, s.realCm)), s.name).toBeLessThan(8)
    }
  })

  it('stays within its stated margin on every common screen', () => {
    for (const s of SCREENS) {
      const est = estimateScreenWidth(s.reading)!
      expect(Math.abs(errorPct(est.widthCm, s.realCm)), s.name).toBeLessThanOrEqual(est.marginPct + 0.5)
    }
  })

  it('beats the fixed 30 cm on every common screen but one, and by far on monitors', () => {
    let worse = 0
    for (const s of SCREENS) {
      const est = estimateScreenWidth(s.reading)!
      if (Math.abs(errorPct(est.widthCm, s.realCm)) > Math.abs(errorPct(30, s.realCm))) worse++
    }
    expect(worse).toBeLessThanOrEqual(1)
    const monitor = SCREENS.find((s) => s.name === 'Monitor 24" 1080p')!
    expect(Math.abs(errorPct(30, monitor.realCm))).toBeGreaterThan(40)
    expect(Math.abs(errorPct(estimateScreenWidth(monitor.reading)!.widthCm, monitor.realCm))).toBeLessThan(15)
  })

  it('tells a MacBook screen from an external monitor on a Mac', () => {
    expect(estimateScreenWidth({ platform: 'mac', widthPx: 1440, heightPx: 900, devicePixelRatio: 2 })!.source).toBe('mac-builtin')
    expect(estimateScreenWidth({ platform: 'mac', widthPx: 2560, heightPx: 1440, devicePixelRatio: 2 })!.source).toBe('os-scaling')
    expect(estimateScreenWidth({ platform: 'mac', widthPx: 1920, heightPx: 1080, devicePixelRatio: 1 })!.source).toBe('os-scaling')
  })

  it('widens the margin for a MacBook at a scaled resolution, which it gets about 17% too wide', () => {
    const scaled = estimateScreenWidth({ platform: 'mac', widthPx: 1680, heightPx: 1050, devicePixelRatio: 2 })!
    const real = widthOf(13.3, 16, 10)
    expect(scaled.marginPct).toBe(20)
    expect(Math.abs(errorPct(scaled.widthCm, real))).toBeGreaterThan(15)
    expect(Math.abs(errorPct(scaled.widthCm, real))).toBeLessThanOrEqual(scaled.marginPct)
    expect(estimateScreenWidth({ platform: 'mac', widthPx: 1440, heightPx: 900, devicePixelRatio: 2 })!.marginPct).toBe(5)
  })

  it('gives nothing for an empty reading', () => {
    expect(estimateScreenWidth({ platform: 'windows', widthPx: 0, heightPx: 0, devicePixelRatio: 1 })).toBeNull()
  })
})

describe('detectPlatform', () => {
  it('reads the client hint first, then the user agent', () => {
    expect(detectPlatform('', 'macOS')).toBe('mac')
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows')
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('mac')
    expect(detectPlatform('Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)')).toBe('chromeos')
    expect(detectPlatform('Mozilla/5.0 (X11; Linux x86_64)')).toBe('linux')
    expect(detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('mac')
  })
})
