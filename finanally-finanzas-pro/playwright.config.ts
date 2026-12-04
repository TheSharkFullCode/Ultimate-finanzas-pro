// Pruebas de extremo a extremo: un robot abre la versión compilada y la usa como una persona.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  webServer: { command: 'npx vite build && npx vite preview --port 4174', port: 4174, reuseExistingServer: false },
  use: {
    baseURL: 'http://localhost:4174',
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
});
