const fs = require('fs').promises;

class AIResponseReader {
  async readJson(filePath) {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  }

  async readAnalysis(filePath) {
    const analysis = await this.readJson(filePath);
    this.validateAnalysis(analysis);
    return analysis;
  }

  async readConfidence(filePath) {
    const confidence = await this.readJson(filePath);
    this.validateConfidence(confidence);
    return confidence;
  }

  async readPatch(filePath) {
    return fs.readFile(filePath, 'utf8');
  }

  validateAnalysis(analysis) {
    if (!analysis || typeof analysis !== 'object') {
      throw new Error('analysis.json must be a JSON object');
    }

    if (analysis.version !== '1.0') {
      throw new Error(`analysis.json version must be 1.0, got ${analysis.version}`);
    }

    if (!['SUCCESS', 'FAILURE'].includes(analysis.status)) {
      throw new Error('analysis.json.status must be SUCCESS or FAILURE');
    }

    if (!analysis.candidate || typeof analysis.candidate !== 'object') {
      throw new Error('analysis.json.candidate is required');
    }

    if (typeof analysis.candidate.role !== 'string' || !analysis.candidate.role.trim()) {
      throw new Error('analysis.json.candidate.role must be a non-empty string');
    }

    if (typeof analysis.candidate.name !== 'string' || !analysis.candidate.name.trim()) {
      throw new Error('analysis.json.candidate.name must be a non-empty string');
    }

    if (typeof analysis.confidence !== 'number') {
      throw new Error('analysis.json.confidence must be a number');
    }

    if (!Array.isArray(analysis.reason)) {
      throw new Error('analysis.json.reason must be an array');
    }

    if (analysis.patch) {
      if (typeof analysis.patch !== 'object') {
        throw new Error('analysis.json.patch must be an object when present');
      }
      if (typeof analysis.patch.old !== 'string' || typeof analysis.patch.new !== 'string') {
        throw new Error('analysis.json.patch.old and analysis.json.patch.new must be strings');
      }
    }
  }

  validateConfidence(confidence) {
    if (!confidence || typeof confidence !== 'object') {
      throw new Error('confidence.json must be a JSON object');
    }

    if (confidence.version !== '1.0') {
      throw new Error(`confidence.json version must be 1.0, got ${confidence.version}`);
    }

    if (typeof confidence.confidence !== 'number') {
      throw new Error('confidence.json.confidence must be a number');
    }

    if (typeof confidence.approved !== 'boolean') {
      throw new Error('confidence.json.approved must be a boolean');
    }
  }
}

module.exports = { AIResponseReader };
