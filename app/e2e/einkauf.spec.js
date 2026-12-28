import { test, expect, openShopping, quickAdd, shopRow } from './fixtures.js'

test('von Hand eingetragen steht unter Einkaufen – auch Grundvorrat', async ({ page }) => {
  await openShopping(page)
  await quickAdd(page, 'Klopapier')
  await expect(shopRow(page, 'Klopapier')).toBeVisible()
  await quickAdd(page, 'Mehl')   // Grundvorrat: von Hand dazugeschrieben = muss gekauft werden
  await expect(shopRow(page, 'Mehl')).toBeVisible()
})

test('Kreis hakt ab, Rückgängig holt den Artikel zurück, Eintrag öffnet Details', async ({ page }) => {
  await openShopping(page)
  await quickAdd(page, 'Klopapier')
  const row = shopRow(page, 'Klopapier')
  await row.locator('.check').click()
  await expect(page.locator('.v-snackbar')).toContainText('Klopapier im Wagen')
  await expect(row).toHaveCount(0)   // wandert unter „im Wagen“
  await page.getByRole('button', { name: 'Rückgängig' }).click()
  await expect(row).toBeVisible()
  await expect(row).not.toHaveClass(/checked/)

  await row.locator('.row-name').click()
  await expect(page.locator('.sheet-title')).toHaveText('Klopapier')
})

test('Toast steht unter der Titelzeile', async ({ page }) => {
  await openShopping(page)
  await quickAdd(page, 'Klopapier')
  const bar = await page.locator('.v-app-bar').boundingBox()
  const toast = await page.locator('.v-snackbar__wrapper').boundingBox()
  expect(toast.y).toBeGreaterThanOrEqual(bar.y + bar.height)
})

test('freien Artikel bearbeiten: Text und Menge', async ({ page }) => {
  await openShopping(page)
  await quickAdd(page, 'Klopapier')
  await shopRow(page, 'Klopapier').locator('.row-name').click()
  const sheet = page.locator('.sheet')
  await sheet.getByPlaceholder('Artikel').fill('Klopapier 3-lagig')
  await sheet.getByPlaceholder('Menge').fill('2')
  await sheet.getByRole('button', { name: 'Speichern' }).click()
  const row = shopRow(page, 'Klopapier 3-lagig')
  await expect(row).toBeVisible()
  await expect(row.locator('.row-amount')).toHaveText('2')
})

test('Merkliste: abhaken mit Rückgängig, Eintrag öffnet Details', async ({ page }) => {
  await openShopping(page)
  await page.getByRole('button', { name: 'Ziel wählen' }).click()
  await page.locator('.target-list .v-list-item', { hasText: 'Merkliste Markt' }).click()
  await quickAdd(page, 'Pülmittel')
  const row = shopRow(page, 'Pülmittel')
  await row.locator('.check').click()
  await expect(page.locator('.v-snackbar')).toContainText('Pülmittel erledigt')
  await page.getByRole('button', { name: 'Rückgängig' }).click()
  await expect(row).not.toHaveClass(/checked/)
  await row.locator('.row-name').click()
  await expect(page.locator('.sheet-place')).toContainText('Merkliste')
  await expect(page.getByText('Einsortieren …')).toHaveCount(0)
})

test('„Hinzufügen zu“ öffnen scrollt den Hintergrund nicht', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Mausrad gibt es in mobilem WebKit (Playwright) nicht')
  await openShopping(page)
  for (const t of ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12']) await quickAdd(page, `Artikel ${t}`)
  const y0 = await page.evaluate(() => { window.scrollTo(0, 300); return window.scrollY })
  expect(y0).toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Ziel wählen' }).click()
  const list = page.locator('.target-list')
  await expect(list).toBeVisible()
  const box = await list.boundingBox()
  await page.mouse.move(box.x + 40, box.y + box.height / 2)
  await page.mouse.wheel(0, 500)
  await page.keyboard.press('Escape')
  await expect(list).toBeHidden()
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)
})

test('aus dem Plan holen, abhaken, Einkauf fertig: Offenes bleibt', async ({ page }) => {
  await page.goto('/einkauf')
  await page.getByRole('button', { name: 'Aus Plan holen' }).click()
  await page.getByRole('button', { name: 'Holen', exact: true }).click()
  await expect(page.locator('.v-snackbar')).toContainText('aus dem Plan geholt')
  for (const name of ['Ghetti', 'Hackleisch', 'Maten']) await expect(page.getByText(name, { exact: true })).toBeVisible()

  await page.getByRole('button', { name: /^Einkaufen/ }).first().click()
  await shopRow(page, 'Hackleisch').locator('.check').click()
  await expect(page.locator('.v-snackbar')).toContainText('Hackleisch im Wagen')
  await page.locator('.finish-btn').click()
  await page.getByRole('dialog').getByRole('button', { name: 'Einkauf fertig' }).click()
  await expect(page.locator('.v-snackbar')).toContainText('Einkauf fertig')
  await page.getByRole('button', { name: /^Einkaufen/ }).first().click()
  await expect(shopRow(page, 'Maten')).toBeVisible()
  await expect(page.getByText('Hackleisch', { exact: true })).toHaveCount(0)
})
