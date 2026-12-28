import { test as base, expect } from '@playwright/test'

export const API = `http://127.0.0.1:${process.env.E2E_API_PORT || 3101}`

// Jeder Test startet mit frischen Beispieldaten und ist schon angemeldet
export const test = base.extend({
  page: async ({ page }, use) => {
    const { token } = await (await fetch(`${API}/e2e/reset`, { method: 'POST' })).json()
    await page.addInitScript(t => localStorage.setItem('schompf.token', t), token)
    await use(page)
  },
})
export { expect }

/** Einkaufsliste öffnen, Reiter „Einkaufen“. */
export async function openShopping(page) {
  await page.goto('/einkauf')
  await page.getByRole('button', { name: /^Einkaufen/ }).first().click()
}

/** Über die Schnellzeile hinzufügen (Ziel wie gerade gewählt). */
export async function quickAdd(page, text) {
  const input = page.locator('.quick-input input')
  await input.fill(text)
  await input.press('Enter')
  await expect(page.locator('.v-snackbar')).toContainText(text)
}

/** Zeile unter „Einkaufen“ mit genau diesem Namen. */
export const shopRow = (page, name) => page.locator('.row').filter({ has: page.locator('.row-name', { hasText: new RegExp(`^${name}`) }) })
