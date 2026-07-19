const fs = require('fs');
const path = require('path');
const { DOMCollector } = require('../utils/DOMCollector');
const { ContextWriter } = require('../utils/ContextWriter');

const domCollector = new DOMCollector();
const contextWriter = new ContextWriter();

function ensureDirectory(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writePlaceholderScreenshot(filePath) {
  const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQABAA0xjWgQAAAAAElFTkSuQmCC';
  fs.writeFileSync(filePath, Buffer.from(base64Png, 'base64'));
}

async function captureLatestArtifacts({
  page,
  resultsDir,
  status,
  scenario,
  url,
  error,
  failedLocator,
  startedAt,
  finishedAt,
}) {
  ensureDirectory(resultsDir);

  const domPath = path.join(resultsDir, 'dom.html');
  const accessibilityPath = path.join(resultsDir, 'accessibility.json');
  const screenshotPath = path.join(resultsDir, 'screenshot.png');
  const executionPath = path.join(resultsDir, 'execution.json');

  let domHtml = '<html><body><p>DOM unavailable</p></body></html>';
  try {
    domHtml = await page.content();
  } catch (contentError) {
    domHtml = `<html><body><p>DOM unavailable: ${contentError.message}</p></body></html>`;
  }
  fs.writeFileSync(domPath, domHtml, 'utf8');

  try {
    await domCollector.capture(page, { domPath, accessibilityPath, screenshotPath });
  } catch (captureError) {
    writePlaceholderScreenshot(screenshotPath);
  }

  const execution = {
    status,
    scenario,
    url,
    startedAt,
    finishedAt,
    failedLocator: status === 'FAIL' ? failedLocator : null,
    error: status === 'FAIL' ? (error || 'Locator not found') : null,
  };

  await contextWriter.writeExecution(executionPath, execution);
  return execution;
}

module.exports = { captureLatestArtifacts };