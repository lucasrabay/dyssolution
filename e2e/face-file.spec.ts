// Optional check with a real face in the camera feed.
//
// Chrome can play a file as its fake camera. Point FACE_VIDEO at an .mjpeg or
// .y4m file that shows a face and run:
//
//   FACE_VIDEO=/absolute/path/face.mjpeg npx playwright test e2e/face-file.spec.ts
//
// With a still image the eyes never move, so the gaze estimates mean nothing.
// What this verifies is the plumbing the default test cannot reach: both real
// estimators find the face, accept calibration frames and emit valid samples.
// It is skipped when FACE_VIDEO is not set. Keep the file out of git: it shows
// a person.

import { expect, test } from '@playwright/test'
import { count, REAL, watch } from './helpers.ts'

const faceVideo = process.env.FACE_VIDEO

test.use({
  launchOptions: {
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      '--enable-unsafe-swiftshader',
      ...(faceVideo ? [`--use-file-for-fake-video-capture=${faceVideo}`] : []),
    ],
  },
})

test('real estimators find the face, calibrate and emit valid samples', async ({ page, baseURL }) => {
  test.skip(!faceVideo, 'set FACE_VIDEO to an .mjpeg or .y4m file showing a face')
  const expectClean = await watch(page, baseURL!)

  await page.goto('/?check=1')
  await page.getByRole('button', { name: 'Ativar câmera' }).click()
  for (const name of REAL) {
    await expect(page.getByTestId(`provider-${name}`)).toHaveAttribute('data-state', 'running', { timeout: 90_000 })
    await expect(page.getByTestId(`face-${name}`)).toHaveText('sim')
  }

  await page.getByRole('button', { name: 'Calibrar' }).click()
  await expect(page.getByTestId('calibration-done')).toBeVisible({ timeout: 90_000 })
  for (const name of REAL) {
    expect(await count(page, `calibration-${name}`), `${name} calibration frames`).toBeGreaterThan(10)
    await expect.poll(() => count(page, `valid-${name}`), { message: `${name} valid samples` }).toBeGreaterThan(30)
  }

  await expectClean()
})
