import { test, expect } from './fixtures.js'

// #15: Auswahlfelder dürfen auf dem iPhone kein Eingabefeld fokussieren (Safari verschiebt sonst die Ansicht,
// Tippen landet auf dem falschen Eintrag) – und die Auswahl muss trotzdem funktionieren.
test('Produkt bearbeiten: Laden und Abschnitt per Tippen wählen, ohne Texteingabe', async ({ page }) => {
  await page.goto('/verwaltung/produkte')
  const row = page.locator('.block .v-list-item').last()
  await row.scrollIntoViewIfNeeded()
  await row.tap()
  const dialog = page.locator('.v-dialog .v-card')
  const laden = dialog.locator('.v-select', { hasText: 'Laden' }).first()
  await laden.tap()
  await expect(laden.locator('input')).toHaveAttribute('readonly', '')
  await page.locator('.v-menu .v-list-item', { hasText: 'Markt' }).tap()
  await expect(laden).toContainText('Markt')
  const abschnitt = dialog.locator('.v-select', { hasText: 'Abschnitt' }).first()
  await abschnitt.tap()
  await page.locator('.v-menu .v-list-item', { hasText: 'Metzger' }).tap()
  await expect(abschnitt).toContainText('Metzger')
})
