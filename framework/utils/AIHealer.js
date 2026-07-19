const fs = require('fs').promises;
const path = require('path');
const { DOMCollector } = require('./DOMCollector');
const { ContextWriter } = require('./ContextWriter');
const config = require('../../config');

const DEFAULT_RESULTS_DIR = config.LATEST_RESULTS_DIR;
const DEFAULT_HISTORY_DIR = config.HISTORY_RESULTS_DIR;

class AIHealer {
  constructor(options = {}) {
    this.domCollector = options.domCollector || new DOMCollector();
    this.contextWriter = options.contextWriter || new ContextWriter();
    this.resultsDir = options.resultsDir || options.latestDir || DEFAULT_RESULTS_DIR;
    this.historyDir = options.historyDir || options.historyFolder || DEFAULT_HISTORY_DIR;
  }

  createSessionId(timestamp) {
    const date = new Date(timestamp);
    const pad = (value) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
  }

  async ensureDirectory(dirPath) {
    await fs.mkdir(dirPath, { recursive: true });
  }

  async captureFailureContext({ page, failedLocator, url, testName, timestamp, error = 'Locator not found' }) {
    const now = timestamp ? new Date(timestamp) : new Date();
    const sessionId = this.createSessionId(now);
    const historyDir = path.join(this.historyDir, sessionId);
    const latestDir = this.resultsDir;

    await this.ensureDirectory(historyDir);
    await this.ensureDirectory(latestDir);

    const domPath = path.join(historyDir, 'dom.html');
    const accessibilityPath = path.join(historyDir, 'accessibility.json');
    const screenshotPath = path.join(historyDir, 'screenshot.png');
    const failurePath = path.join(historyDir, 'failure.json');
    const executionPath = path.join(latestDir, 'execution.json');
    const latestFailurePath = path.join(latestDir, 'failure.json');

    await this.domCollector.capture(page, {
      domPath,
      accessibilityPath,
      screenshotPath,
    });

    const failureContext = {
      version: config.CONTEXT_VERSION,
      sessionId,
      failedLocator,
      url,
      testName,
      timestamp: now.toISOString(),
      files: {
        dom: 'dom.html',
        accessibility: 'accessibility.json',
        screenshot: 'screenshot.png',
      },
    };

    const executionContext = {
      status: 'FAIL',
      scenario: testName,
      url,
      error: error || 'Locator not found',
    };

    await Promise.all([
      this.contextWriter.writeFailure(failurePath, failureContext),
      this.contextWriter.writeFailure(latestFailurePath, failureContext),
      this.contextWriter.writeExecution(executionPath, executionContext),
      fs.copyFile(domPath, path.join(latestDir, 'dom.html')),
      fs.copyFile(accessibilityPath, path.join(latestDir, 'accessibility.json')),
      fs.copyFile(screenshotPath, path.join(latestDir, 'screenshot.png')),
    ]);

    return {
      sessionId,
      historyDir: this.historyDir,
      sessionDir: historyDir,
      latestDir,
      failurePath,
      domPath,
      accessibilityPath,
      screenshotPath,
      executionPath,
    };
  }
}

module.exports = { AIHealer };
