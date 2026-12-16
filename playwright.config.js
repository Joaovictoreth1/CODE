import { defineConfig, devices } from '@playwright/test';

const origin = 'http://127.0.0.1:8352';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  use: {
    ...devices['Desktop Chrome'],
    baseURL: origin,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'python3 tests/serve.py 8352',
    url: origin + '/CODE/',
    reuseExistingServer: false,
  },
});
