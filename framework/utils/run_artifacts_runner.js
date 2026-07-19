const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function parseArgs(argv) {
  const args = { target: undefined, scenarioName: 'artifact-demo' };

  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index];
    if (current === '--target') {
      args.target = argv[index + 1];
      index += 1;
    } else if (current === '--scenario') {
      args.scenarioName = argv[index + 1];
      index += 1;
    }
  }

  return args;
}

function normalizeTarget(target) {
  if (!target) {
    return path.resolve(__dirname, '../../demo/v1/index-after.html');
  }

  if (/^https?:\/\//i.test(target) || target.startsWith('file://')) {
    return target;
  }

  return path.resolve(target);
}

(function main() {
  const args = parseArgs(process.argv.slice(2));
  const artifactsDir = path.resolve(__dirname, '../../artifacts/current');
  const reportDir = path.resolve(__dirname, '../../playwright-report');
  const reportFile = path.join(artifactsDir, 'report.html');
  const logsFile = path.join(artifactsDir, 'logs.txt');
  const executionPath = path.join(artifactsDir, 'execution.json');
  const target = normalizeTarget(args.target);

  fs.mkdirSync(artifactsDir, { recursive: true });
  fs.mkdirSync(reportDir, { recursive: true });

  const env = {
    ...process.env,
    PLAYWRIGHT_TARGET: target,
    PLAYWRIGHT_SCENARIO: args.scenarioName,
  };

  const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const commandArgs = [
    'playwright',
    'test',
    'framework/tests/artifact-demo.spec.js',
    '--config',
    'framework/playwright.config.js',
  ];

  const result = spawnSync(command, commandArgs, {
    cwd: path.resolve(__dirname, '../..'),
    stdio: 'pipe',
    encoding: 'utf8',
    env,
    shell: true,
  });

  const output = [result.stdout || '', result.stderr || '', result.error ? result.error.message : ''].join('\n');
  fs.writeFileSync(logsFile, output, 'utf8');

  if (fs.existsSync(path.join(reportDir, 'index.html'))) {
    fs.copyFileSync(path.join(reportDir, 'index.html'), reportFile);
  } else {
    fs.writeFileSync(
      reportFile,
      '<html><body><p>Playwright HTML report was generated in the project report directory.</p></body></html>',
      'utf8',
    );
  }

  let execution = {
    version: '1.0',
    status: result.status === 0 ? 'PASS' : 'FAIL',
    scenarioName: args.scenarioName,
    target,
    reportPath: 'artifacts/current/report.html',
    logsPath: 'artifacts/current/logs.txt',
    error: result.status === 0 ? null : output,
  };

  if (fs.existsSync(executionPath)) {
    const existingExecution = JSON.parse(fs.readFileSync(executionPath, 'utf8'));
    execution = {
      ...existingExecution,
      ...execution,
      reportPath: 'artifacts/current/report.html',
      logsPath: 'artifacts/current/logs.txt',
    };
  }

  fs.writeFileSync(executionPath, JSON.stringify(execution, null, 2), 'utf8');

  if (result.status !== 0) {
    process.exitCode = result.status || 1;
  }
})();
