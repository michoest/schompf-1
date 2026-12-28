import { test, expect } from './fixtures.js'

// #15: In Fenstern keine schwebenden Menüs (verrutschten in Safari auf dem iPhone) – eingebaute Auswahl des Geräts.
test('Produkt bearbeiten: Laden und Abschnitt mit der Geräte-Auswahl, wird gespeichert', async ({ page }) => {
  await page.goto('/verwaltung/produkte')
  await page.locator('.block .v-list-item', { hasText: 'Vorrat 29' }).tap()
  const dialog = page.locator('.v-dialog .v-card')
  await expect(dialog.locator('.v-menu, .v-select')).toHaveCount(0)   // nirgends ein Vuetify-Menü
  const laden = dialog.locator('.native-select', { hasText: 'Laden' }).first()
  await laden.locator('select').selectOption({ label: 'Markt' })
  const abschnitt = dialog.locator('.native-select', { hasText: 'Abschnitt' }).first()
  await abschnitt.locator('select').selectOption({ label: 'Metzger' })
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await expect(dialog).toBeHidden()

  await page.locator('.block .v-list-item', { hasText: 'Vorrat 29' }).tap()
  await expect(laden.locator('select option:checked')).toHaveText('Markt')
  await expect(abschnitt.locator('select option:checked')).toHaveText('Metzger')
})

test('Produkt bearbeiten: Auswahl leeren mit ✕', async ({ page }) => {
  await page.goto('/verwaltung/produkte')
  await page.locator('.block .v-list-item', { hasText: 'Vorrat 29' }).tap()
  const aufbewahrung = page.locator('.v-dialog .native-select', { hasText: 'Aufbewahrung' })
  await expect(aufbewahrung.locator('select option:checked')).toHaveText('Speisekammer')
  await aufbewahrung.locator('.v-field__clearable .v-icon').click()
  await expect(aufbewahrung.locator('select')).toHaveValue('-1')
})
