// Walks one whole session in headless Chrome with simulated gaze. Args: outDir name query sensorLabel ageLabel
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'
const [out, name, query, sensor, age] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
const ctx = await b.newContext({ viewport: { width: 1470, height: 923 }, acceptDownloads: true })
const p = await ctx.newPage()
const errs = [], files = []
p.on('pageerror', (e) => errs.push('pageerror: ' + String(e)))
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)) })
p.on('request', (r) => { const u = new URL(r.url()); if (!['localhost', '127.0.0.1'].includes(u.hostname) && !u.protocol.startsWith('data') && !u.protocol.startsWith('blob')) errs.push('external request: ' + r.url()) })
p.on('download', async (d) => { const f = `${out}/${name}-${d.suggestedFilename()}`; await d.saveAs(f); files.push(f) })
await p.goto(`http://localhost:5273/?${query}`)
await p.waitForTimeout(800)
const t0 = Date.now()
let last = '', stuck = 0, steps = []
let result = null
let stageKey = '', stageAt = 0
while (Date.now() - t0 < 420000) {
  const st = await p.evaluate(() => {
    const vis = (e) => e && e.getClientRects().length > 0
    const stage = document.querySelector('.reading-stage')
    return {
      step: document.querySelector('.app')?.dataset.step ?? '',
      h1: document.querySelector('.app-main h1, .app h1')?.textContent?.trim() ?? '',
      stage: stage ? `${stage.dataset.phase}/${stage.dataset.readerDone}` : '',
      cal: document.querySelector('.sess-cal-stage')?.dataset.stage ?? '',
      question: [...document.querySelectorAll('.rd-question-option, .rd-question button')].some(vis),
      hold: vis(document.querySelector('.hold-btn')),
    }
  })
  const key = `${st.step}|${st.h1}|${st.stage}|${st.cal}`
  if (key !== last) { steps.push(`${((Date.now() - t0) / 1000).toFixed(0)}s ${key}`); last = key; stuck = 0 } else stuck++
  if (stuck > 700) { steps.push('STUCK'); await p.screenshot({ path: `${out}/${name}-stuck.png` }); break }
  if (/result/i.test(st.step) && !/participant/i.test(st.step)) {
    await p.waitForTimeout(1200)
    result = await p.evaluate(() => ({
      head: [...document.querySelectorAll('.rs-outcome-head, .rs-outcome-label, h1, h2')].map((e) => e.textContent.trim()).filter(Boolean).slice(0, 4),
      banner: document.querySelector('.rs-banner')?.textContent?.trim() ?? null,
      reasons: [...document.querySelectorAll('.rs-reasons li')].map((e) => e.textContent.trim()),
      short: !!document.querySelector('[data-testid="short-session"]'),
      quality: [...document.querySelectorAll('table tr, .rs-quality li')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 8),
    }))
    await p.screenshot({ path: `${out}/${name}-result.png`, fullPage: true })
    // the PDF too
    const pdfBtn = p.getByRole('button', { name: /PDF/ })
    if (await pdfBtn.count()) { await pdfBtn.first().click(); await p.waitForTimeout(2500) }
    break
  }
  try {
    if (st.step === 'setup') {
      await p.getByRole('radio', { name: new RegExp(sensor) }).first().check({ force: true }).catch(() => p.getByText(sensor, { exact: false }).first().click())
      await p.getByRole('radio', { name: new RegExp('^' + age) }).first().check({ force: true }).catch(() => p.getByText(age, { exact: true }).first().click())
      await p.waitForTimeout(200)
      await p.locator('.app-main .btn-primary:visible, .setup .btn-primary:visible').first().click()
      await p.waitForTimeout(800); continue
    }
    if (st.stage) {
      // Simulated eyes end a camera reading; with voice only, a reader presses Enter after reading (about 3 words a second).
      if (st.stage !== stageKey) { stageKey = st.stage; stageAt = Date.now() }
      const voiceOnly = /voz$/i.test(sensor) && /Só/.test(sensor)
      if (st.stage.endsWith('/true') || (voiceOnly && st.stage.startsWith('reading') && Date.now() - stageAt > 5000)) { await p.keyboard.press('Enter'); stageKey = ''; await p.waitForTimeout(600) } else await p.waitForTimeout(200)
      continue
    }
    if (st.question) { await p.keyboard.press('1'); await p.waitForTimeout(700); continue }
    if (st.hold) { const h = p.locator('.hold-btn').first(); await h.hover(); await p.mouse.down(); await p.waitForTimeout(1600); await p.mouse.up(); await p.waitForTimeout(800); continue }
    if (st.cal && st.cal !== 'intro') { await p.waitForTimeout(300); continue }
    const prim = p.locator('.app .btn-primary:visible:not([disabled])').first()
    if (await prim.count()) { await prim.click({ timeout: 2000 }); await p.waitForTimeout(900); continue }
    await p.waitForTimeout(400)
  } catch (e) { steps.push('action error: ' + String(e).slice(0, 120)); await p.waitForTimeout(500) }
}
await p.waitForTimeout(1500)
const summary = { name, query, sensor, age, seconds: Math.round((Date.now() - t0) / 1000), result, errs, files, steps }
writeFileSync(`${out}/${name}.json`, JSON.stringify(summary, null, 1))
console.log(JSON.stringify({ name, seconds: summary.seconds, head: result?.head, banner: result?.banner, reasons: result?.reasons, short: result?.short, errs: errs.length, files: files.length, last: steps.slice(-2) }))
await b.close()
