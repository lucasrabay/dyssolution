// Shared by the end-to-end tests.

import { expect, type Page } from '@playwright/test'

/** The estimators that read the camera, as opposed to the simulated one. */
export const REAL = ['webgazer', 'mediapipe'] as const

/** The number shown in a table cell. */
export async function count(page: Page, testId: string): Promise<number> {
  return Number(await page.getByTestId(testId).innerText())
}

/** Collects everything that must stay empty: errors, failed requests, requests to other hosts. */
export async function watch(page: Page, baseURL: string) {
  const pageErrors: string[] = []
  const badResponses: string[] = []
  const externalRequests: string[] = []
  const origin = new URL(baseURL).origin

  page.on('pageerror', (err) => pageErrors.push(err.message))
  page.on('response', (res) => {
    if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`)
  })
  page.on('request', (req) => {
    const url = req.url()
    if (url.startsWith('data:') || url.startsWith('blob:')) return
    if (new URL(url).origin !== origin) externalRequests.push(url)
  })
  // Anything the page's own policy had to block (a dependency trying to phone home).
  await page.addInitScript(() => {
    const blocked: string[] = []
    ;(window as unknown as { __blocked: string[] }).__blocked = blocked
    document.addEventListener('securitypolicyviolation', (e) => blocked.push(`${e.violatedDirective} ${e.blockedURI}`))
  })

  return async () => {
    expect(pageErrors, 'uncaught page errors').toEqual([])
    expect(badResponses, 'HTTP errors').toEqual([])
    expect(externalRequests, 'requests to other hosts').toEqual([])
    const blocked = await page.evaluate(() => (window as unknown as { __blocked: string[] }).__blocked)
    expect(blocked, 'connections blocked by the content security policy').toEqual([])
  }
}
