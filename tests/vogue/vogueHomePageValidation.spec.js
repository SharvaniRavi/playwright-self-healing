import { test } from '@playwright/test';
import { VogueHomePage } from '../../pages/VogueHomePage.js';
import { loginToVogue } from '../../utils/magicLinkAuth.js';

test.describe.serial('Vogue Home Page Tests', () => {
    let page;
    let vogueHome;

    test.beforeAll(async ({ browser }) => {
        page = await browser.newPage();
        vogueHome = new VogueHomePage(page);
        await vogueHome.goto();
    });

    test('validating  vogue home page', async ({  }) => {
        await vogueHome.expectHomeLoaded();
    });

    test('validating vogue Sign in page', async ({  }) => {
        await vogueHome.openIdentityDropdown();
        await vogueHome.expectSignInVisible();
        await vogueHome.clickSignIn();
        //await vogueHome.enterEmailAndContinue('vijay_mohan@condenast.com');
    });

    test('validating vogue magic link authentication', async ({  }) => {
        // Login using magic link with the shared page
        await loginToVogue(page);

        // Wait for page to load after authentication
        await page.waitForTimeout(2000);
       
    });

    

}); // End of test.describe.serial