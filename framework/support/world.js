const { Before, After, setWorldConstructor } = require('@cucumber/cucumber');
const { chromium } = require('playwright');
const fs = require('fs/promises');
const path = require('path');

class CustomWorld {
  constructor() {
    this.browser = null;
    this.page = null;
  }

  async closeBrowser() {
    if (this.page) {
      await this.page.close().catch(() => {});
      this.page = null;
    }
    if (this.browser) {
      await this.browser.close().catch(() => {});
      this.browser = null;
    }
  }
}

setWorldConstructor(CustomWorld);

Before(async function () {
  this.browser = await chromium.launch({ headless: !process.env.HEADED });
  this.page = await this.browser.newPage();
});

After(async function ({ result }) {
  if (result?.status === 'FAILED' && this.page) {
    let html;
    try {
      const mainLocator = this.page.locator('main');
      const mainCount = await mainLocator.count();
      if (mainCount > 0) {
        const mainInner = await mainLocator.first().innerHTML();
        html = `<!doctype html><html><head><meta charset="utf-8"></head><body><main>${mainInner}</main></body></html>`;
      } else {
        const bodyLocator = this.page.locator('body');
        const bodyInner = await bodyLocator.first().innerHTML();
        html = `<!doctype html><html><head><meta charset="utf-8"></head><body>${bodyInner}</body></html>`;
      }
    } catch (e) {
      html = await this.page.content().catch(() => '<html><body><p>DOM unavailable</p></body></html>');
    }
    const outputFile = path.resolve(__dirname, '../../results/latest/dom.html');
    await fs.mkdir(path.dirname(outputFile), { recursive: true });
    await fs.writeFile(outputFile, html, 'utf8');
  }
  await this.closeBrowser();
});
