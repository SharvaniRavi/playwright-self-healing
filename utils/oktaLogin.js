import { authenticator } from 'otplib';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Login to Okta with 2FA authentication
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} username - Okta username
 * @param {string} password - Okta password
 */
export const loginToOkta = async (page, username, password) => {
    const secret = process.env.SECRET;
    if (!secret) {
        throw new Error("Missing SECRET_KEY env variable");
    }
    const token = authenticator.generate(secret);

    // Set custom headers if needed
    await page.setExtraHTTPHeaders({
        "User-Agent": "copilot-app-automation-script"
    });

    // Wait for Okta login page to load
    await page.waitForTimeout(3000);

    // Fill in Okta login form
    await page.locator('input[name="userName"]').clear();
    await page.locator('input[name="userName"]').fill(username);
    await page.locator('input[title="password"]').fill(password);
    await page.locator('button[type="button"].button--secondary').click();
    await page.waitForTimeout(2000);

    // Enter 2FA token
    await page.locator('input[name="code"]').fill(token);
    await page.locator("button.button--float.button--primary").click();
    await page.waitForTimeout(6000);
};

/**
 * Login to Okta using credentials from environment variables
 * @param {import('@playwright/test').Page} page - Playwright page object
 */
export const loginByOkta = async (page) => {
    const userName = process.env.OKTA_USERNAME;
    const passWord = process.env.OKTA_PASSWORD;

    if (!userName || !passWord) {
        throw new Error("Missing OKTA_USERNAME or OKTA_PASSWORD in environment variables");
    }

    await loginToOkta(page, userName, passWord);
    await page.waitForTimeout(3000);
};

/**
 * Complete Vogue Sign-in flow with Okta authentication
 * This function handles the entire flow from clicking sign-in to completing Okta login
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} email - Email to use for initial sign-in
 */
export const vogueSignInWithOkta = async (page, email = 'vijay_mohan@condenast.com') => {
    // Click identity dropdown
    await page.locator('[data-testid="identityDropdown"]').click();
    
    // Click Sign In button
    await page.locator('.IdentityDropdownContentWrapper-iljUiE.itbWJG .IdentityContent-leIMEE.UpTzm .TextClickableLabel-cIyeko.layvJx').click();

    // Fill email and continue
    await page.locator('#TextField-id-email').fill(email);
    await page.locator('#email-continue-button').click();

    // Wait for Okta page to load
    await page.waitForTimeout(4000);

    // Complete Okta login with 2FA
    await loginByOkta(page);
};

