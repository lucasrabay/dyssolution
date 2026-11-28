// End-to-end check of the camera, the frame clock and the estimators, on the
// estimator check page (`?check=1`) with Chrome's fake camera and `?test=1`.
//
// The fake camera shows a test pattern, not a face, so the real estimators
// produce no valid gaze here; they only have to load, run and emit a sample per
// camera frame. The test-mode synthetic provider supplies gaze that follows the
// calibration dots, which exercises the calibration path end to end.

import { expect, test } from '@playwright/test'
import { count, REAL, watch } from './helpers.ts'

test('camera on → every estimator running → calibration', async ({ page, baseURL }) => {
  const expectClean = await watch(page, baseURL!)

  await page.goto('/?check=1&test=1')
  await expect(page.getByRole('heading', { name: 'Verificação dos estimadores' })).toBeVisible()

  // --- Camera on, every provider running --------------------------------------
  await page.getByRole('button', { name: 'Ativar câmera' }).click()
  await expect(page.getByTestId('camera-on')).toBeVisible()
  await expect(page.getByTestId('provider-synthetic')).toHaveAttribute('data-state', 'running')
  for (const name of REAL) {
    await expect(page.getByTestId(`provider-${name}`)).toHaveAttribute('data-state', 'running', { timeout: 90_000 })
  }

  // --- One sample per camera frame from each of them ---------------------------
  for (const name of [...REAL, 'synthetic']) {
    await expect.poll(() => count(page, `samples-${name}`), { message: `${name} samples` }).toBeGreaterThan(30)
  }
  // Nothing is calibrated yet, so no estimate is valid.
  expect(await count(page, 'valid-synthetic')).toBe(0)

  // --- Calibration --------------------------------------------------------------
  await page.getByRole('button', { name: 'Calibrar' }).click()
  await expect(page.getByTestId('calibration-stage')).toBeVisible()
  await expect(page.getByTestId('calibration-done')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByTestId('calibration-stage')).toHaveCount(0)

  // The synthetic provider followed the dots and now estimates gaze. The page
  // refreshes its table a few times per second, so wait for the numbers.
  await expect.poll(() => count(page, 'calibration-synthetic')).toBeGreaterThan(20)
  await expect.poll(() => count(page, 'valid-synthetic')).toBeGreaterThan(20)
  // The real estimators ran on the camera frames but had no face to work with.
  for (const name of REAL) {
    await expect(page.getByTestId(`face-${name}`)).toHaveText('não')
    expect(await count(page, `calibration-${name}`), `${name} calibration frames`).toBe(0)
    expect(await count(page, `valid-${name}`), `${name} valid samples`).toBe(0)
    await expect(page.getByTestId(`provider-${name}`)).toHaveAttribute('data-state', 'running')
  }

  // Samples stay locked to camera frames: the frame clock must not drop to its
  // polling fallback because model start-up kept the page busy.
  await expect(page.getByTestId('frame-clock')).toHaveAttribute('data-mode', 'video-frame')
  await page.screenshot({ path: 'e2e/screenshots/estimator-check.png', fullPage: true })

  await expectClean()
})
