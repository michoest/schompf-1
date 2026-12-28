import { test, expect } from './fixtures.js'

// „Frühere Tage“: neue Tage erscheinen oberhalb, der bisher oberste Tag bleibt an seiner Stelle
async function staysInPlace(page, button, firstDay) {
  const day = page.locator(firstDay).first()
  await expect(day).toBeVisible()
  const id = await day.getAttribute('id')
  const before = await page.locator(`#${id}`).evaluate(el => el.getBoundingClientRect().top)
  await page.getByRole('button', { name: button }).click()
  await page.waitForTimeout(600)
  const after = await page.locator(`#${id}`).evaluate(el => el.getBoundingClientRect().top)
  expect(Math.abs(after - before)).toBeLessThan(2)
}

test('Planen: „Frühere Tage“ lässt die Ansicht stehen', async ({ page }) => {
  await page.goto('/plan')
  await page.waitForTimeout(500)                      // Planen springt anfangs zu heute
  await page.evaluate(() => window.scrollTo(0, 0))    // wie von Hand nach oben zum Knopf gescrollt
  await staysInPlace(page, 'Frühere Tage', '.day')
})

test('Kochen: „Frühere Tage“ lässt die Ansicht stehen', async ({ page }) => {
  await page.goto('/kochen')
  await staysInPlace(page, 'Frühere Tage', '[id^=koch-]')
})
