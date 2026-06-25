import { expect } from '@playwright/test';

const DEFAULT_REDIRECT_PATH = '/';
const SKIP_LOGIN_BRAND_NAMES = new Set([
  'Vogue Italy',
  'Vogue Mexico',
  'Vogue Taiwan',
  'Vogue India',
  'Vogue Japan',
  'Vanity Fair Italy',
  'Glamour Spain',
  'Glamour UK',
]);

export async function loginToBrand(page, brandOrOrigin, credentials = {}) {
  const brand = typeof brandOrOrigin === 'string' ? { origin: brandOrOrigin } : brandOrOrigin;

  if (brand.requiresLogin === false || SKIP_LOGIN_BRAND_NAMES.has(brand.name)) {
    return;
  }

  const origin = brand.origin;
  const email = credentials.email ?? process.env.BRAND_LOGIN_EMAIL;
  const password = credentials.password ?? process.env.BRAND_LOGIN_PASSWORD;
  const redirectPath = credentials.redirectPath ?? DEFAULT_REDIRECT_PATH;

  if (!email || !password) {
    throw new Error(
      'BRAND_LOGIN_EMAIL and BRAND_LOGIN_PASSWORD must be set for login-required brands. ' +
        'For local runs, add them to .env. For GitHub Actions, add them as repository secrets.'
    );
  }

  const authUrl = new URL('/auth/initiate', origin);
  authUrl.searchParams.set('redirectURL', redirectPath);
  authUrl.searchParams.set('source', 'VERSO_NAVIGATION');

  await page.goto(authUrl.toString(), { waitUntil: 'domcontentloaded' });

  const cookieOkButton = page.getByRole('button', { name: /^OK$/i });
  if (await cookieOkButton.isVisible().catch(() => false)) {
    await cookieOkButton.click();
  }

  await page.fill('#TextField-id-email', email);
  await page.locator('[data-id="email-continue-button"]').click();
  const passwordField = page.locator('#TextField-id-password');
  await expect(passwordField).toBeVisible();
  await passwordField.fill(password);
  await page.click('#log-in-sign-in-button-password');
  await page.waitForURL((url) => url.origin === new URL(origin).origin, {
    timeout: 60000,
    waitUntil: 'domcontentloaded',
  });
  await page.waitForLoadState('domcontentloaded');
}
