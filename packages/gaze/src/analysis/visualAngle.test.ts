import { describe, expect, it } from 'vitest'
import type { ScreenGeometry } from '../types.ts'
import { angularDistanceDeg, cmPerPx, degToPx, pxToDeg } from './visualAngle.ts'

// 34 cm wide screen showing 1440 CSS px, viewed from 60 cm.
const G: ScreenGeometry = { screenWidthCm: 34, screenWidthPx: 1440, distanceCm: 60 }
const CENTER = { x: 720, y: 450 }

describe('px <-> degrees', () => {
  it('converts one degree to the expected number of pixels', () => {
    // 2 * 60 cm * tan(0.5 deg) = 1.0472 cm; at 34/1440 cm per px that is 44.35 px.
    expect(cmPerPx(G)).toBeCloseTo(0.023611, 6)
    expect(degToPx(1, G)).toBeCloseTo(44.35, 1)
    expect(pxToDeg(44.35, G)).toBeCloseTo(1, 3)
  })

  it('round-trips in both directions', () => {
    for (const px of [1, 10, 66, 250, 1440]) expect(degToPx(pxToDeg(px, G), G)).toBeCloseTo(px, 8)
    for (const deg of [0.1, 0.75, 1.5, 5, 20]) expect(pxToDeg(degToPx(deg, G), G)).toBeCloseTo(deg, 10)
  })

  it('gives the line spacing of the default text in degrees', () => {
    // 30 px font x 2.2 line height = 66 px between lines.
    expect(pxToDeg(66, G)).toBeCloseTo(1.488, 2)
  })

  it('scales with viewing distance and screen size', () => {
    expect(pxToDeg(100, { ...G, distanceCm: 30 })).toBeGreaterThan(pxToDeg(100, G))
    expect(pxToDeg(100, { ...G, screenWidthCm: 68 })).toBeGreaterThan(pxToDeg(100, G))
  })
})

describe('angularDistanceDeg', () => {
  it('matches atan(offset / distance) for a point straight to the side of the centre', () => {
    const offsetPx = 300
    const expected = (Math.atan((offsetPx * cmPerPx(G)) / G.distanceCm) * 180) / Math.PI
    expect(angularDistanceDeg(CENTER, { x: CENTER.x + offsetPx, y: CENTER.y }, G, CENTER)).toBeCloseTo(expected, 10)
  })

  it('agrees with pxToDeg for a short segment centred on the line of sight', () => {
    const a = { x: CENTER.x - 20, y: CENTER.y }
    const b = { x: CENTER.x + 20, y: CENTER.y }
    expect(angularDistanceDeg(a, b, G, CENTER)).toBeCloseTo(pxToDeg(40, G), 6)
  })

  it('is zero for identical points and symmetric', () => {
    const a = { x: 100, y: 120 }
    const b = { x: 900, y: 700 }
    expect(angularDistanceDeg(a, a, G, CENTER)).toBeCloseTo(0, 10)
    expect(angularDistanceDeg(a, b, G, CENTER)).toBeCloseTo(angularDistanceDeg(b, a, G, CENTER), 12)
  })

  it('gives a smaller angle for the same pixel length far from the centre', () => {
    const central = angularDistanceDeg({ x: 700, y: 450 }, { x: 740, y: 450 }, G, CENTER)
    const peripheral = angularDistanceDeg({ x: 1380, y: 450 }, { x: 1420, y: 450 }, G, CENTER)
    expect(peripheral).toBeLessThan(central)
  })
})
