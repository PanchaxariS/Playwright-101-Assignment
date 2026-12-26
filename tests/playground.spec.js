const { test, expect } = require('../lambdatest-setup');

const PLAYGROUND = '/selenium-playground/';

async function openDemo(page, linkName) {
  await page.goto(PLAYGROUND, { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: linkName, exact: true }).click();
}

async function attachScreenshot(page, testInfo) {
  await testInfo.attach('final-state', { body: await page.screenshot(), contentType: 'image/png' });
}

test('Scenario 1 - Simple Form Demo', async ({ page }, testInfo) => {
  const message = 'Welcome to TestMu AI';

  await openDemo(page, 'Simple Form Demo');
  await expect(page).toHaveURL(/simple-form-demo/);
  await expect(async () => {
    await page.getByPlaceholder('Please enter your Message').fill(message);
    await page.getByRole('button', { name: 'Get Checked Value' }).click();
    await expect(page.locator('#message')).toHaveText(message, { timeout: 2_000 });
  }).toPass({ timeout: 30_000 });

  await attachScreenshot(page, testInfo);
});

test('Scenario 2 - Drag and Drop Slider', async ({ page }, testInfo) => {
  await openDemo(page, 'Drag & Drop Sliders');
  await page.waitForLoadState('load');

  const slider = page.locator('input[type="range"][value="15"]');
  const output = slider.locator('xpath=..').locator('output');
  await expect(output).toHaveText('15');

  await slider.scrollIntoViewIfNeeded();
  const box = await slider.boundingBox();
  const { min, max } = await slider.evaluate((el) => ({
    min: Number(el.min || 0),
    max: Number(el.max || 100),
  }));
  const xFor = (value) => box.x + (box.width * (value - min)) / (max - min);
  const y = box.y + box.height / 2;

  await page.mouse.move(xFor(15), y);
  await page.mouse.down();
  await page.mouse.move(xFor(95), y, { steps: 20 });
  await page.mouse.up();

  const current = Number(await slider.inputValue());
  const key = current < 95 ? 'ArrowRight' : 'ArrowLeft';
  for (let i = 0; i < Math.abs(95 - current); i++) {
    await slider.press(key);
  }

  await expect(output).toHaveText('95');
  await attachScreenshot(page, testInfo);
});

test('Scenario 3 - Input Form Submit', async ({ page }, testInfo) => {
  await openDemo(page, 'Input Form Submit');
  await page.waitForLoadState('load');

  const form = page.locator('form').filter({ has: page.getByPlaceholder('Company') });
  const submit = form.getByRole('button', { name: 'Submit' });
  const field = (placeholder) => form.getByPlaceholder(placeholder, { exact: true });
  await submit.click();
  const error = await field('Name').evaluate((el) => el.validationMessage);
  expect(error).toMatch(/fill (out|in)/i);

  await field('Name').fill('Test User');
  await field('Email').fill('test.user@example.com');
  await field('Password').fill('Secret@123');
  await field('Company').fill('TestMu AI');
  await field('Website').fill('https://www.testmuai.com');
  await form.locator('select[name="country"]').selectOption({ label: 'United States' });
  await field('City').fill('San Francisco');
  await field('Address 1').fill('1 Market Street');
  await field('Address 2').fill('Suite 100');
  await form.locator('#inputState').fill('California');
  await field('Zip code').fill('94105');
  await submit.click();

  await expect(
    page.getByText('Thanks for contacting us, we will get back to you shortly.')
  ).toBeVisible();
  await attachScreenshot(page, testInfo);
});