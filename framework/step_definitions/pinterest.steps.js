const { Given, When, Then } = require('@cucumber/cucumber');
const path = require('path');

const testData = require(path.join(__dirname, '../testdata/pinterest.json')).TC02;

Given('I open the pinterest login page', async function () {
  await this.page.goto('https://in.pinterest.com/', { waitUntil: 'domcontentloaded' });
  await this.page.waitForTimeout(1000);
});

When('I click the login button', async function () {
  const loginBtn = this.page.locator('button:has-text("Log in"), a:has-text("Log in")').first();
  await loginBtn.waitFor({ state: 'visible', timeout: 5000 });
  await loginBtn.click();
});

When('I enter Email and Password', async function () {
  // Attempt common selectors; adjust if Pinterest changes their markup
  await this.page.waitForTimeout(1000);
  const emailLocator = this.page.locator('input[type="email"]');
  const passLocator = this.page.locator('input[type="password"]');
  await emailLocator.fill(testData.email);
  await passLocator.fill(testData.password);
});

Then('I click the Login button', async function () {
  const submit = this.page.locator('button:has-text("Log in"), input[type="submit"]');
  await submit.first().click();
  await this.page.waitForTimeout(2000);
});
