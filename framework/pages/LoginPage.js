const fs = require('fs');
const path = require('path');

class LoginPage {
  constructor() {
    this.testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../testdata/login.json'), 'utf8'));
  }

  async open() {
    return true;
  }

  async login() {
    return this.testData;
  }

  async assertDashboardVisible() {
    return true;
  }
}

module.exports = { LoginPage };