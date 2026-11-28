import { chromium } from '@playwright/test'
const out = process.argv[2]
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${out}/voice.wav`, '--autoplay-policy=no-user-gesture-required'],
})
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)
await page.goto('http://localhost:5273/?sim=1&leitor=dislexia')
await page.waitForTimeout(1000)
// Setup: school, 8–9, 3º ano, camera + voice.
await page.getByText('3º', { exact: true }).first().click().catch(() => log('no 3º option'))
await page.screenshot({ path: `${out}/01-setup.png` })
const state = () => page.evaluate(() => ({
  step: document.querySelector('.app')?.getAttribute('data-step'),
  title: document.querySelector('h1')?.textContent?.trim().slice(0, 60) ?? '',
  simEnd: Number(document.querySelector('.reading-stage')?.getAttribute('data-sim-end') ?? NaN),
  now: performance.now(),
  primary: [...document.querySelectorAll('.app-main button.btn-primary')].filter((b) => b.getClientRects().length && !b.disabled).map((b) => b.textContent),
  secondary: [...document.querySelectorAll('.app-main button.btn-secondary')].filter((b) => b.getClientRects().length).map((b) => b.textContent),
}))
let screens = 0
let shotReading = false
for (let i = 0; i < 120; i++) {
  const s = await state()
  if (s.step === 'result') break
  if (!Number.isNaN(s.simEnd)) {
    // A reading screen: wait for the simulated reader to reach the end, then Enter.
    const wait = Math.max(0, s.simEnd - s.now) + 400
    log(`reading screen ${++screens} (${s.step}): reader needs ${(wait / 1000).toFixed(1)} s`)
    if (!shotReading) { await page.waitForTimeout(3000); await page.screenshot({ path: `${out}/02-reading.png` }); shotReading = true }
    await page.waitForTimeout(Math.max(0, s.simEnd - (await state()).now) + 400)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(800)
    continue
  }
  if (s.primary.length === 0 && s.secondary.length > 0) {
    log(`click "${s.secondary[0]}" on "${s.title}"`)
    await page.locator('.app-main button.btn-secondary:visible').first().click()
    await page.waitForTimeout(800)
    continue
  }
  if (s.primary.length === 0) { await page.waitForTimeout(1500); continue } // calibration dots, loading
  log(`Enter -> "${s.primary[0]}" on "${s.title}"`)
  await page.evaluate(() => (document.activeElement instanceof HTMLElement) && document.activeElement.blur())
  await page.keyboard.press('Enter')
  await page.waitForTimeout(1200)
}
await page.waitForTimeout(800)
await page.screenshot({ path: `${out}/03-result.png`, fullPage: true })
log('result:', (await page.locator('.rs-outcome').innerText()).replace(/\n+/g, ' / '))
const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Baixar relatório/ }).click()])
await dl.saveAs(`${out}/relatorio.pdf`)
log('pdf saved; errors:', errors)
await ctx.close()
await browser.close()
