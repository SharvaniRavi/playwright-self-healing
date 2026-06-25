/**
 * Common utility methods for Playwright tests
 * Add your reusable helper functions here
 */

/**
 * Wait for element to be visible and return it
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} selector - CSS selector
 * @param {number} timeout - Timeout in milliseconds (default: 30000)
 * @returns {Promise<import('@playwright/test').Locator>}
 */
export const waitForElement = async (page, selector, timeout = 30000) => {
    const element = page.locator(selector);
    await element.waitFor({ state: 'visible', timeout });
    return element;
};

/**
 * Scroll to element and click
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} selector - CSS selector
 */
export const scrollAndClick = async (page, selector) => {
    const element = page.locator(selector);
    await element.scrollIntoViewIfNeeded();
    await element.click();
};

/**
 * Take screenshot with timestamp
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} name - Screenshot name
 */
export const takeScreenshot = async (page, name) => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    await page.screenshot({ path: `screenshots/${name}-${timestamp}.png`, fullPage: true });
};

/**
 * Get all text contents from multiple elements
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} selector - CSS selector
 * @returns {Promise<string[]>}
 */
export const getAllTexts = async (page, selector) => {
    return await page.locator(selector).allTextContents();
};