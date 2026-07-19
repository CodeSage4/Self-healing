const fs = require('fs').promises;

class ContextWriter {
  async writeFailure(filePath, failureContext) {
    await fs.writeFile(filePath, JSON.stringify(failureContext, null, 2), 'utf8');
  }

  async writeExecution(filePath, executionContext) {
    await fs.writeFile(filePath, JSON.stringify(executionContext, null, 2), 'utf8');
  }
}

module.exports = { ContextWriter };
