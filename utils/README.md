# Utility Functions

This directory contains reusable helper functions for Playwright tests.

## Files

### `magicLinkAuth.js` - Magic Link Authentication (ACTIVE)

Contains functions for passwordless authentication using magic links. **Currently in use for Vogue authentication.**

#### Functions:

1. **`getMagicLink(auth, email)`**
   - Get magic link URL from the authentication API
   - Returns a promise that resolves to the magic link URL

2. **`loginWithMagicLink(page, auth, email)`**
   - Authenticate using magic link
   - Sets auth cookies in the application

3. **`loginToVogue(page, email)`**
   - Quick login to Vogue using magic link
   - Uses default email: `activearchive@vogue.com`

#### Configuration:

The `vogueAuth` object contains Vogue-specific configuration:
```javascript
{
    email: 'activearchive@vogue.com',
    url: 'https://user-platform.conde.io/v2/magic-link/create',
    body: {
        siteCode: 'VOG',
        registrationSourceCode: 'CYPRESS_AUTOMATION',
        client_id: 'condenast.identity.fbc9096dc61f9b79c5ac4c85998da075',
        redirect_uri: 'https://www.vogue.com/auth/complete',
        state: '{"redirectURL":"/article/jodie-comer-olivier-awards"}'
    }
}
```

#### Example Usage:
```javascript
import { loginToVogue, loginWithMagicLink, vogueAuth } from '../../utils/magicLinkAuth.js';

test('Login with magic link', async ({ page }) => {
    // Option 1: Quick Vogue login (recommended)
    await loginToVogue(page);

    // Option 2: Login with custom email
    await loginToVogue(page, 'custom@email.com');

    // Option 3: Login with custom auth config
    await loginWithMagicLink(page, vogueAuth, 'custom@email.com');
});
```

---

### `oktaLogin.js` - Okta Authentication Helpers

Contains functions for Okta login with 2FA authentication. **Currently not in use but available for future implementation.**

#### Functions:

1. **`loginToOkta(page, username, password)`**
   - Login to Okta with custom credentials
   - Automatically handles 2FA using TOTP token from environment variable
   
2. **`loginByOkta(page)`**
   - Login to Okta using credentials from environment variables
   - Reads `OKTA_USERNAME` and `OKTA_PASSWORD` from `.env`

3. **`vogueSignInWithOkta(page, email)`**
   - Complete Vogue sign-in flow with Okta authentication
   - Handles the entire flow from clicking sign-in to completing Okta login

#### Required Environment Variables:
```env
OKTA_USERNAME=your-username@condenast.com
OKTA_PASSWORD=your-password
SECRET=your-2fa-secret-key
OKTA_DOMAIN=https://your-okta-domain.okta.com
```

#### Example Usage:
```javascript
import { loginByOkta, vogueSignInWithOkta } from '../../utils/oktaLogin.js';

test('Login with Okta', async ({ page }) => {
    // Option 1: Complete Vogue sign-in flow
    await vogueSignInWithOkta(page);
    
    // Option 2: Just Okta login (if already on Okta page)
    await loginByOkta(page);
});
```

---

### `commonMethods.js` - General Utility Functions

Contains general-purpose helper functions for Playwright tests.

#### Functions:

1. **`waitForElement(page, selector, timeout)`**
   - Wait for element to be visible and return it

2. **`scrollAndClick(page, selector)`**
   - Scroll to element and click it

3. **`takeScreenshot(page, name)`**
   - Take screenshot with timestamp

4. **`getAllTexts(page, selector)`**
   - Get all text contents from multiple elements

#### Example Usage:
```javascript
import { waitForElement, scrollAndClick, getAllTexts } from '../../utils/commonMethods.js';

test('Example test', async ({ page }) => {
    // Wait for element
    const button = await waitForElement(page, '.my-button');
    
    // Scroll and click
    await scrollAndClick(page, '.footer-link');
    
    // Get all texts
    const menuItems = await getAllTexts(page, '.menu-item');
    console.log(menuItems);
});
```

---

## Adding New Utilities

When adding new utility functions:
1. Add them to `commonMethods.js` for general utilities
2. Create separate files for specific feature sets (like `oktaLogin.js`)
3. Export functions using ES6 `export`
4. Add JSDoc comments for better IDE support
5. Update this README with usage examples

