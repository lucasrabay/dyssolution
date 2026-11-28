// The short test session has its own button on the setup screen, so nobody
// has to type `?short=1`. Each button decides the session: the short one sets
// the switch, the main one clears it.

import { expect, test } from '@playwright/test'
import { watch } from './helpers.ts'

test('the short-session button starts a short session, the main button a full one', async ({ page, baseURL }) => {
  const expectClean = await watch(page, baseURL!)

  await page.goto('/?sim=1')
  await expect(page.getByText('Para testar o aplicativo', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Sessão curta de teste' }).click()
  await expect(page.getByRole('heading', { name: 'Consentimento' })).toBeVisible()
  expect(new URL(page.url()).searchParams.get('short')).toBe('1')
  expect(new URL(page.url()).searchParams.get('sim')).toBe('1')

  await page.goto('/?sim=1&short=1')
  await page.getByRole('button', { name: 'Começar avaliação' }).click()
  await expect(page.getByRole('heading', { name: 'Consentimento' })).toBeVisible()
  expect(new URL(page.url()).searchParams.has('short')).toBe(false)

  await expectClean()
})
