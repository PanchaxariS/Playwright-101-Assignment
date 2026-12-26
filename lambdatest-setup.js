const base = require('@playwright/test');
const fs = require('fs');

const clientVersion = require('@playwright/test/package.json').version;

function capabilities(projectName, testTitle) {
  const [browserName, browserVersion, platform] = projectName.split('@lambdatest')[0].split(':');
  return {
    browserName,
    browserVersion,
    'LT:Options': {
      platform,
      build: 'Playwright 101 Assignment',
      name: `${testTitle} - ${browserName} - ${platform}`,
      user: process.env.LT_USERNAME,
      accessKey: process.env.LT_ACCESS_KEY,
      network: true, // network logs
      video: true, // video recording
      console: true, // console logs
      visual: true, // screenshot for every command
      playwrightClientVersion: clientVersion,
    },
  };
}

const ltAction = (page, action, args) =>
  page.evaluate(() => {}, `lambdatest_action: ${JSON.stringify({ action, arguments: args })}`);

exports.test = base.test.extend({
  page: async ({ page, playwright, viewport, baseURL }, use, testInfo) => {
    if (!testInfo.project.name.includes('@lambdatest')) {
      await use(page);
      return;
    }

    if (!process.env.LT_USERNAME || !process.env.LT_ACCESS_KEY) {
      throw new Error('Set LT_USERNAME and LT_ACCESS_KEY in the .env file');
    }

    const caps = capabilities(testInfo.project.name, testInfo.title);
    const browser = await playwright.chromium.connect(
      `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(caps))}`
    );
    const context = await browser.newContext({ viewport, baseURL });
    const ltPage = await context.newPage();

    try {
      const details = JSON.parse(await ltAction(ltPage, 'getTestDetails'));
      const line = `${details.data.test_id} | ${caps['LT:Options'].name}`;
      console.log(`Test Session ID: ${line}`);
      fs.appendFileSync('session-ids.txt', line + '\n');

      await use(ltPage);
    } finally {
      const passed = testInfo.status === testInfo.expectedStatus;
      await ltAction(ltPage, 'setTestStatus', {
        status: passed ? 'passed' : 'failed',
        remark: testInfo.error?.message ?? 'OK',
      }).catch(() => {});
      await context.close();
      await browser.close();
    }
  },
});

exports.expect = base.expect;
