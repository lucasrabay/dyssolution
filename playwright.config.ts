import { defineConfig } from '@playwright/test'

// The end-to-end test runs against the production build of the web app by
// default, so asset paths and bundling are checked too. `E2E_TARGET=dev npm run
// e2e` uses the dev server. Its own port, so a running `npm run dev` is left alone.
const target = process.env.E2E_TARGET === 'dev' ? 'dev' : 'preview'
const port = 4273

export default defineConfig({
  testDir: 'e2e',
  timeout: 300_000,
  expect: { timeout: 45_000 },
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${port}`,
    viewport: { width: 1440, height: 900 },
    permissions: ['camera'],
    // Use the installed Google Chrome with `PW_CHANNEL=chrome`.
    channel: process.env.PW_CHANNEL || undefined,
    launchOptions: {
      args: [
        // Chrome's built-in fake camera: a synthetic test pattern, no real device, no prompt.
        '--use-fake-ui-for-media-stream',
        '--use-fake-device-for-media-stream',
        // WebGazer's face mesh needs WebGL; allow the software renderer when there is no GPU.
        '--enable-unsafe-swiftshader',
      ],
    },
    trace: 'retain-on-failure',
  },
  webServer: {
    command:
      target === 'dev'
        ? `npm run prepare-assets && npm run dev -w @dyssolution/web -- --port ${port} --strictPort`
        : `npm run build && npm run preview -w @dyssolution/web -- --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 240_000,
  },
})
