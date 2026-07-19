const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const { captureLatestArtifacts } = require('../hooks/hooks');

function normalizeTarget(target) {
  if (!target) {
    return `file://${path.resolve(__dirname, '../../demo/v1/index-after.html').replace(/\\/g, '/')}`;
  }

  if (/^https?:\/\//i.test(target) || target.startsWith('file://')) {
    return target;
  }

  return `file://${path.resolve(target).replace(/\\/g, '/')}`;
}

function buildFallbackDom(target) {
  if (target && target.startsWith('file://')) {
    try {
      const parsedUrl = new URL(target);
      let filePath = decodeURIComponent(parsedUrl.pathname);
      if (process.platform === 'win32' && filePath.startsWith('/')) {
        filePath = filePath.slice(1);
      }
      return fs.readFileSync(filePath, 'utf8');
    } catch (error) {
      return `<html><body><p>Unable to read fallback DOM: ${error.message}</p></body></html>`;
    }
  }

  return '<html><body><p>DOM unavailable because the browser session closed.</p></body></html>';
}

function writePlaceholderScreenshot(filePath) {
  const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQABAA0xjWgQAAAAAElFTkSuQmCC';
  fs.writeFileSync(filePath, Buffer.from(base64Png, 'base64'));
}

test('artifact demo', async ({ page }) => {
  const target = normalizeTarget(process.env.PLAYWRIGHT_TARGET);
  const scenarioName = process.env.PLAYWRIGHT_SCENARIO || 'artifact-demo';
  const expectedLocator = {
    role: 'button',
    name: process.env.PLAYWRIGHT_EXPECTED_LOCATOR || 'Save',
  };
  const resultsDir = path.resolve(__dirname, '../../results/latest');
  fs.mkdirSync(resultsDir, { recursive: true });

  const startedAt = new Date().toISOString();
  let status = 'PASS';
  let failedLocator = null;
  let error = null;
  let pageUrl = target;

  try {
    await page.goto(target, { waitUntil: 'domcontentloaded' });
    pageUrl = page.url();
    await page.getByRole(expectedLocator.role, { name: expectedLocator.name }).click();
  } catch (err) {
    status = 'FAIL';
    failedLocator = expectedLocator;
    error = err && err.message ? err.message : String(err);
  } finally {
    const finishedAt = new Date().toISOString();
    const execution = await captureLatestArtifacts({
      page,
      resultsDir,
      status,
      scenario: scenarioName,
      url: pageUrl,
      error,
      failedLocator,
      startedAt,
      finishedAt,
    });

    if (execution.status === 'FAIL') {
      console.warn(`Execution recorded a failure: ${execution.error || 'Locator not found'}`);
    }
  }

  // Do not throw here — failures are recorded to results/latest/execution.json
  // allowing the runner/agent to analyze and optionally retry later.
});
