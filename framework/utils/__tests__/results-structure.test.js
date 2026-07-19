const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');
const { AIHealer } = require('../AIHealer');

test('AIHealer writes latest execution artifacts to results/latest', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'self-healing-'));
  const resultsDir = path.join(tempRoot, 'results', 'latest');
  const historyDir = path.join(tempRoot, 'results', 'history');

  const page = {
    async content() {
      return '<html><body><button>Save</button></body></html>';
    },
    async screenshot() {
      return Buffer.from('placeholder');
    },
    accessibility: {
      async snapshot() {
        return { role: 'button', name: 'Save' };
      },
    },
  };

  const healer = new AIHealer({ resultsDir, historyDir });
  const result = await healer.captureFailureContext({
    page,
    failedLocator: { role: 'button', name: 'Save' },
    url: 'http://localhost:3000',
    testName: 'login',
    timestamp: '2026-07-19T18:05:51.000Z',
  });

  const expectedFiles = [
    path.join(resultsDir, 'dom.html'),
    path.join(resultsDir, 'accessibility.json'),
    path.join(resultsDir, 'screenshot.png'),
    path.join(resultsDir, 'execution.json'),
  ];

  for (const filePath of expectedFiles) {
    assert.equal(await fileExists(filePath), true, `Expected ${filePath} to be created`);
  }

  const execution = JSON.parse(await fs.readFile(path.join(resultsDir, 'execution.json'), 'utf8'));
  assert.equal(execution.status, 'FAIL');
  assert.equal(execution.scenario, 'login');
  assert.equal(execution.url, 'http://localhost:3000');
  assert.equal(execution.error, 'Locator not found');

  assert.equal(result.latestDir, resultsDir);
  assert.equal(result.historyDir, historyDir);
});

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}
