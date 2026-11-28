// The session's data file: when the result screen appears, the browser saves
// one JSON file to the computer, by itself. While developing that happens for
// every real session; this test runs the production build, where it has to be
// asked for with `?save=1`, and uses the demo record (Shift+D) as the session.

import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { watch } from './helpers.ts'

test('a finished session saves its data file by itself', async ({ page, baseURL }) => {
  const expectClean = await watch(page, baseURL!)

  await page.goto('/?save=1')
  await page.locator('body').click({ position: { x: 5, y: 5 } })
  const download = page.waitForEvent('download')
  await page.keyboard.press('Shift+D')

  const file = await download
  expect(file.suggestedFilename()).toMatch(/^dyssolution-sessao-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2}\.json$/)
  const data = JSON.parse(readFileSync(await file.path(), 'utf8'))
  expect(data.format).toBe('dyssolution.session-file/1')
  expect(data.app.contractVersion).toBe(1)
  expect(data.app.commit).toMatch(/^[0-9a-f]{7,}$|^unknown$/)
  expect(data.assessment.setup.ageBand).toBeTruthy()
  expect(data.assessment.modules.oralReading.texts.length).toBeGreaterThan(0)
  expect(data.device.screenPx.width).toBeGreaterThan(0)
  expect(data.assumedScreen).toEqual({ widthCm: 30, distanceCm: 60 })
  // Measures only.
  const text = JSON.stringify(data)
  for (const key of ['"samples"', '"video"', '"audio"', '"image"']) expect(text).not.toContain(key)

  // The screen says where it went, and offers it again.
  const note = page.getByTestId('session-file')
  await expect(note).toHaveAttribute('data-saved', file.suggestedFilename())
  await expect(note).toContainText(file.suggestedFilename())
  await expect(note.getByRole('button', { name: 'Baixar de novo' })).toBeVisible()

  await expectClean()
})

test('a deployed build does not save or offer the file unless asked', async ({ page }) => {
  let downloads = 0
  page.on('download', () => (downloads += 1))
  await page.goto('/')
  await page.locator('body').click({ position: { x: 5, y: 5 } })
  await page.keyboard.press('Shift+D')
  await expect(page.locator('.rs-root')).toBeVisible()
  await expect(page.getByTestId('session-file')).toHaveCount(0)
  await page.waitForTimeout(500)
  expect(downloads).toBe(0)
})
