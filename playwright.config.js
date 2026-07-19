const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './framework/tests',
  timeout: 30 * 1000,
  fullyParallel: false,
  reporter: [['html', { outputFolder: '../playwright-report', open: 'never' }], ['list']],
  use: {
    headless: false,
    viewport: { width: 1280, height: 720 },
  },
  outputDir: '../test-results',
});
