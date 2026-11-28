import { chromium } from '@playwright/test'
const out = process.argv[2]
const [vw, vh] = (process.argv[3] ?? '1440x900').split('x').map(Number)
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
const errors = [], seen = new Set(), list = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()) })
const t0 = Date.now()
const shot = async (s, tag = '') => {
  const key = `${s.step}|${s.title}|${tag}`
  if (seen.has(key)) return
  seen.add(key)
  const n = String(list.length + 1).padStart(2, '0')
  const file = `${out}/${n}-${(s.step || 'x')}${tag ? '-' + tag : ''}.png`
  await page.screenshot({ path: file, fullPage: true })
  list.push({ n, t: ((Date.now() - t0) / 1000).toFixed(0), step: s.step, title: s.title, primary: s.primary, secondary: s.secondary, file })
}
await page.goto('http://localhost:5273/?sim=1')
await page.waitForTimeout(1200)
const state = () => page.evaluate(() => ({
  step: document.querySelector('.app')?.getAttribute('data-step'),
  title: (document.querySelector('.app-main h1, .app-main h2, h1')?.textContent ?? '').trim().slice(0, 70),
  reading: !!document.querySelector('.reading-stage[data-phase="reading"]'),
  phase: document.querySelector('.reading-stage')?.getAttribute('data-phase'),
  primary: [...document.querySelectorAll('.app-main button.btn-primary')].filter((b) => b.getClientRects().length && !b.disabled).map((b) => b.textContent.trim()),
  secondary: [...document.querySelectorAll('.app-main button.btn-secondary, .app-main button.btn-ghost')].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim()),
}))
await page.getByText('3º', { exact: true }).first().click().catch(() => {})
for (let i = 0; i < 150; i++) {
  const s = await state()
  if (s.step === 'result') break
  if (s.reading) {
    await page.waitForTimeout(1500); await shot(s, 'reading')
    await page.waitForSelector('.reading-stage[data-reader-done="true"]', { timeout: 180000 })
    await page.keyboard.press('Enter'); await page.waitForTimeout(900); continue
  }
  if (s.phase === 'marker' || s.phase === 'preparing') { await shot(s, s.phase); await page.waitForTimeout(500); continue }
  await shot(s)
  if (s.primary.length === 0 && s.secondary.length > 0) { await page.locator('.app-main button.btn-secondary:visible, .app-main button.btn-ghost:visible').first().click(); await page.waitForTimeout(900); continue }
  if (s.primary.length === 0) { await page.waitForTimeout(1500); continue }
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())
  await page.keyboard.press('Enter'); await page.waitForTimeout(1200)
}
await page.waitForTimeout(1000)
await shot(await state(), 'final')
console.log(JSON.stringify({ seconds: (Date.now() - t0) / 1000, errors, list }, null, 1))
await browser.close()
