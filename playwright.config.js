// @ts-check
require('dotenv').config();
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: Number(process.env.WORKERS || 2),
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://www.testmuai.com',
    actionTimeout: 30_000,
    navigationTimeout: 60_000,
  },
  projects: [
    // Cloud projects use the format browser:version:platform@lambdatest
    { name: 'chrome:latest:Windows 10@lambdatest', use: { viewport: { width: 1920, height: 1080 } } },
    { name: 'pw-firefox:latest:MacOS Sonoma@lambdatest', use: { viewport: { width: 1920, height: 1080 } } },
    // Local run, to debug without using cloud minutes
    { name: 'local', use: { ...devices['Desktop Chrome'] } },
  ],
});
