const path = require('path');

const ROOT = path.resolve(__dirname);
const FRAMEWORK_DIR = path.join(ROOT, 'framework');
const AI_DIR = path.join(ROOT, 'ai');
const RESULTS_DIR = path.join(ROOT, 'results');
const LATEST_RESULTS_DIR = path.join(RESULTS_DIR, 'latest');
const HISTORY_RESULTS_DIR = path.join(RESULTS_DIR, 'history');
const CONTEXT_DIR = LATEST_RESULTS_DIR;
const CONTEXT_HISTORY_DIR = HISTORY_RESULTS_DIR;
const OUTPUT_DIR = path.join(AI_DIR, 'output');
const PROMPTS_DIR = path.join(AI_DIR, 'prompts');
const EXAMPLES_DIR = path.join(AI_DIR, 'examples');

module.exports = {
  ROOT,
  FRAMEWORK_DIR,
  AI_DIR,
  RESULTS_DIR,
  LATEST_RESULTS_DIR,
  HISTORY_RESULTS_DIR,
  CONTEXT_DIR,
  CONTEXT_HISTORY_DIR,
  OUTPUT_DIR,
  PROMPTS_DIR,
  EXAMPLES_DIR,
  FAILURE_FILE: path.join(CONTEXT_DIR, 'failure.json'),
  DOM_FILE: path.join(CONTEXT_DIR, 'dom.html'),
  ACCESSIBILITY_FILE: path.join(CONTEXT_DIR, 'accessibility.json'),
  SCREENSHOT_FILE: path.join(CONTEXT_DIR, 'screenshot.png'),
  EXECUTION_FILE: path.join(CONTEXT_DIR, 'execution.json'),
  ANALYSIS_FILE: path.join(AI_DIR, 'analysis.json'),
  PATCH_FILE: path.join(AI_DIR, 'patch.diff'),
  CONFIDENCE_FILE: path.join(AI_DIR, 'confidence.json'),
  CONTEXT_VERSION: '1.0',
  OUTPUT_VERSION: '1.0',
  CONFIDENCE_THRESHOLD: 0.9,
  MAX_DOM_SIZE: 25000,
  SAVE_SCREENSHOT: true,
  SAVE_ACCESSIBILITY: true,
  RETRY_TIMEOUT_MS: 5000,
  CONFIDENCE_AUTO_PATCH: 0.95,
};
