const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');
const { LoginPage } = require('../pages/LoginPage');

const loginPage = new LoginPage();
const testData = loginPage.testData.TC01;

Given('I open the login page', async function () {
    const loginUrl = testData.url;
    const urlToOpen = loginUrl.startsWith('http://') || loginUrl.startsWith('https://') || loginUrl.startsWith('file://')
        ? loginUrl
        : pathToFileURL(path.resolve(__dirname, '..', loginUrl)).href;

    await this.page.goto(urlToOpen);
});

Given('I click on Submit', async function () {
    await this.page.getByRole('button', { name: testData.button }).click();
});