const assert = require('assert');
const fs = require('fs').promises;
const path = require('path');
const { chromium } = require('playwright');
const { AIHealer } = require('./AIHealer');
const config = require('../../config');

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  try {
    const demoPath = path.resolve(__dirname, '../../demo/v1/index-after.html');
    const fileUrl = `file://${demoPath.replace(/\\/g, '/')}`;
    await page.goto(fileUrl);

    const failedLocator = { role: 'button', name: 'Save' };

    try {
      await page.getByRole('button', { name: 'Save' }).click();
      throw new Error('Expected locator failure did not occur');
    } catch (error) {
      const healer = new AIHealer();
      const result = await healer.captureFailureContext({
        page,
        failedLocator,
        url: page.url(),
        testName: 'locator failure demo',
        timestamp: new Date().toISOString(),
      });

      const expectedFiles = [
        result.failurePath,
        result.domPath,
        result.accessibilityPath,
        result.screenshotPath,
        path.join(config.CONTEXT_DIR, 'failure.json'),
        path.join(config.CONTEXT_DIR, 'dom.html'),
        path.join(config.CONTEXT_DIR, 'accessibility.json'),
        path.join(config.CONTEXT_DIR, 'screenshot.png'),
      ];

      for (const filePath of expectedFiles) {
        assert.ok(await fileExists(filePath), `Expected file was not created: ${filePath}`);
      }

      console.log(`Session ID: ${result.sessionId}`);
      console.log('Captured context files:');
      expectedFiles.forEach((filePath) => console.log(`- ${filePath}`));
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
