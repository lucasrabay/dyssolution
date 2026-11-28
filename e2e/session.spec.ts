// End-to-end check of the session contract: a request goes in, the session
// calibrates, takes the reader through a silent reading and one aloud, and a
// version 1 record comes out. On the session check page (`?check=1&session=1`)
// with `?sim=1`: no camera, the gaze package's simulated estimator following
// the dots and then a planned reader over the real text. So the calibration,
// the dot check on the reading layout, the recording and the analysis all run
// in a real browser; only the eyes are simulated.

import { expect, test } from '@playwright/test'
import { watch } from './helpers.ts'

const WAIT = { timeout: 120_000 }

test('request in → calibration → two readings → version 1 record out', async ({ page, baseURL }) => {
  const expectClean = await watch(page, baseURL!)

  await page.goto('/?check=1&session=1&sim=1')

  // --- Calibration: 13 dots, 5 validation dots, the dot check ----------------------
  await page.getByRole('button', { name: 'Começar' }).click(WAIT)
  await expect(page.locator('.sess-cal-stage[data-stage="dotcheck"]')).toBeVisible(WAIT)
  await page.getByRole('button', { name: 'Continuar', exact: true }).click(WAIT)

  // --- Each reading: a dot on the first word, then the text, then the space bar ----
  for (const firstLine of ['O barco saiu cedo do porto', 'A feira abre toda quarta']) {
    const stage = page.locator('.reading-stage')
    await expect(stage).toHaveAttribute('data-recording', 'true', WAIT)
    await expect(page.getByTestId('start-marker')).toHaveCount(0)
    await expect(stage).toContainText(firstLine)
    // The simulated reader has gone through the text.
    await expect(stage).toHaveAttribute('data-reader-done', 'true', WAIT)
    await page.keyboard.press('Space')
    // Between the two readings there is a pause screen.
    const next = page.getByRole('button', { name: 'Continuar', exact: true })
    if (firstLine.startsWith('O barco')) await next.click()
  }

  // --- The record ---------------------------------------------------------------
  const pre = page.getByTestId('session-record')
  await expect(pre).toBeVisible()
  await expect(pre).toHaveAttribute('data-provenance', 'simulado')
  const record = JSON.parse(await pre.innerText())

  expect(record.contractVersion).toBe(1)
  expect(Number.isNaN(Date.parse(record.startedAt))).toBe(false)
  // Nothing measured the screen, and the simulated camera shows no face to judge distance by.
  expect(record.screen).toEqual({ widthCm: null, distanceCm: null })
  expect(record.check.estimator).toBe('mediapipe')
  expect(record.check.passed).toBe(true)
  expect(record.check.correctLinePct).toBeGreaterThanOrEqual(80)

  expect(record.readings.map((r: { textId: string; mode: string }) => [r.textId, r.mode])).toEqual([
    ['check.silenciosa', 'silent'],
    ['check.voz-alta', 'aloud'],
  ])
  for (const reading of record.readings) {
    expect(reading.readingMs).toBeGreaterThan(2000)
    expect(reading.wordsPerMinute).toBeCloseTo((reading.wordCount * 60_000) / reading.readingMs, 3)
    expect(reading.gazeQuality.lineChangesExpected).toBe(3)
    expect(reading.gaze.status, JSON.stringify({ gaze: reading.gaze, quality: reading.gazeQuality })).toBe('measured')
    expect(reading.gaze.measures.lineDwellMs).toHaveLength(4)
    expect(reading.gaze.measures.lineDwellMs.every((ms: number | null) => ms !== null && ms > 0)).toBe(true)
  }
  expect(record.readings[0].wordCount).toBe(22)
  expect(record.readings[0].voice).toBeNull()
  // The page passes no microphone: a reading aloud says so and keeps its clock and gaze.
  expect(record.readings[1].voice).toEqual({ status: 'not-measurable', reasons: ['no-microphone'] })

  await page.screenshot({ path: 'e2e/screenshots/session-record.png', fullPage: true })
  await expectClean()
})
