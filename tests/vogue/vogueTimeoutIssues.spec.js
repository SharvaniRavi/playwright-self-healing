import { test, expect } from '@playwright/test';

test.describe('Vogue Timeout Issue Examples', () => {
  test('real timeout: Email field hidden on Vogue homepage', async ({ page }) => {
    const timeoutMs = 90000;
    await page.goto('https://www.vogue.com/', { waitUntil: 'domcontentloaded' });

    const emailField = page.locator('#TextField-id-email').first();

    // This will fail with TimeoutError because the email field is not visible on homepage.
    await emailField.waitFor({ state: 'visible', timeout: timeoutMs });
  });
});
