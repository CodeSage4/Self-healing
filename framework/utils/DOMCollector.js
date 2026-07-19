const fs = require('fs').promises;

class DOMCollector {
  async capture(page, { domPath, accessibilityPath, screenshotPath }) {
    await this.captureHTML(page, domPath);
    await this.captureAccessibility(page, accessibilityPath);
    await this.captureScreenshot(page, screenshotPath);
  }

  async captureHTML(page, filePath) {
    const html = await page.content();
    await fs.writeFile(filePath, html, 'utf8');
  }

  async captureAccessibility(page, filePath) {
    let snapshot = null;

    if (page.accessibility && typeof page.accessibility.snapshot === 'function') {
      try {
        snapshot = await page.accessibility.snapshot();
      } catch (error) {
        snapshot = { error: error.message };
      }
    } else {
      snapshot = { error: 'Accessibility API unavailable in this Playwright runtime' };
    }

    await fs.writeFile(filePath, JSON.stringify(snapshot, null, 2), 'utf8');
  }

  async captureScreenshot(page, filePath) {
    try {
      await page.screenshot({ path: filePath, fullPage: true });
    } catch (error) {
      const placeholder = Buffer.from('placeholder-image');
      await fs.writeFile(filePath, placeholder);
    }

    try {
      await fs.access(filePath);
    } catch {
      const placeholder = Buffer.from('placeholder-image');
      await fs.writeFile(filePath, placeholder);
    }
  }
}

module.exports = { DOMCollector };
