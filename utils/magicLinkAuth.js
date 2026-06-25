/**
 * Magic Link Authentication for Conde Nast brands
 * Handles passwordless authentication via magic links
 */

/**
 * Get magic link for authentication
 * @param {Object} auth - Authentication configuration object
 * @param {string} email - User email address
 * @returns {Promise<string>} Magic link URL
 */
export async function getMagicLink(auth, email) {
    const response = await fetch(auth.url, {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            'x-client': 'cypress-automation',
            'x-client-key': '916d4ae76b0e5f1e4d20c843c88ac6139f696afa1e109462451c878d589b2aff',
            'User-Agent': 'qa-cypress-test'
        },
        body: JSON.stringify({
            data: {
                email: email,
                attributes: {
                    siteCode: auth.body.siteCode,
                    registrationSourceCode: auth.body.registrationSourceCode,
                    oidcParams: {
                        client_id: auth.body.client_id,
                        redirect_uri: auth.body.redirect_uri,
                        state: auth.body.state,
                    },
                },
            },
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to get magic link: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.data.attributes.magicLinkUrl;
}

/**
 * Authenticate using magic link
 * This will set auth cookies in the application
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {Object} auth - Authentication configuration object
 * @param {string} email - User email address
 */
export async function loginWithMagicLink(page, auth, email) {
    // Get the magic link
    const magicLink = await getMagicLink(auth, email);

    // Set custom headers
    await page.setExtraHTTPHeaders({
        'User-Agent': 'qa-cypress-test'
    });

    // Visit the magic link to authenticate
    await page.goto(magicLink, { waitUntil: 'domcontentloaded' });

    // Wait for authentication to complete with a timeout
    try {
        await page.waitForLoadState('networkidle', { timeout: 10000 });
    } catch (error) {
        // If networkidle times out, just wait a bit and continue
        await page.waitForTimeout(2000);
    }
}

/**
 * Vogue brand authentication configuration
 */
export const vogueAuth = {
    email: 'activearchive@vogue.com',
    url: 'https://user-platform.conde.io/v2/magic-link/create',
    textSearchValue: 'Spring 2025',
    body: {
        siteCode: 'VOG',
        registrationSourceCode: 'CYPRESS_AUTOMATION',
        client_id: 'condenast.identity.fbc9096dc61f9b79c5ac4c85998da075',
        redirect_uri: 'https://www.vogue.com/auth/complete',
        state: '{"redirectURL":"/account/profile"}'
    }
};

/**
 * Quick login to Vogue using magic link
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} email - User email (optional, defaults to activearchive@vogue.com)
 */
export async function loginToVogue(page, email = vogueAuth.email) {
    await loginWithMagicLink(page, vogueAuth, email);
}

