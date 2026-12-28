import { defineConfig } from '@playwright/test'

// Oberflächen-Tests: eigene API mit Beispieldaten (e2e/server.mjs) + Vite, Chrome in iPhone-Größe.
// Läuft mit `npm run test:e2e` (im Ordner app) und vor jedem Deploy.
const API_PORT = 3101
const APP_PORT = 5181
process.env.E2E_API_PORT = String(API_PORT)

export default defineConfig({
  testDir: './e2e',
  workers: 1,               // eine gemeinsame Test-API, die pro Test zurückgesetzt wird
  timeout: 20_000,
  expect: { timeout: 4_000 },
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    channel: 'chrome',
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    { command: 'node e2e/server.mjs', url: `http://127.0.0.1:${API_PORT}/api/auth/me`, ignoreHTTPSErrors: true, reuseExistingServer: false,
      env: { E2E_API_PORT: String(API_PORT), TZ: 'Europe/Berlin' }, stdout: 'ignore' },
    { command: `npx vite --port ${APP_PORT} --strictPort`, url: `http://localhost:${APP_PORT}`, reuseExistingServer: false,
      env: { VITE_API_PROXY: `http://127.0.0.1:${API_PORT}`, VITE_API_URL: '' } },
  ],
})
