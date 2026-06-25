import { expect } from '@playwright/test';

export class VogueHomePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.url = 'https://www.vogue.com/';

    // Header / nav
    this.logoSvg = page.locator('[data-testid="logo-clickable"] [class="LogoClickableSvg-hFHTfq iQgvPC"]');
    this.topNavBar = page.locator('[data-testid="one-nav-row-grid"][id="top_nav_bar"]');
    this.hamburgerMenuButton = page.locator('[data-testid="one-nav-clickable"][class="StyledClickable-ktPdBs gPNRIV"]');

    // Expanded nav menu items
    this.primaryMenuItems = page.locator('.OneNavRowContent-iBmA-dB.cuOviT>* .StyledClickable-ktPdBs.jEHQkx');

    // Identity / sign-in
    this.identityDropdown = page.locator('[data-testid="identityDropdown-break"]');
    this.signInLink = page.locator(
      '.IdentityDropdownContentWrapper-iljUiE.itbWJG .IdentityContent-leIMEE.UpTzm .TextClickableLabel-cIyeko.layvJx'
    );
    this.emailField = page.locator('#TextField-id-email');
    this.emailContinueButton = page.locator('#email-continue-button');
  }

  async goto() {
    await this.page.goto(this.url, { waitUntil: 'domcontentloaded' });
  }

  async expectHomeLoaded() {
    await expect(this.page).toHaveTitle('Vogue: Fashion, Beauty, Celebrity, Fashion Shows | Vogue');
    await expect(this.logoSvg).toBeVisible();
    await expect(this.topNavBar).toBeVisible();
  }

  async openHamburgerMenu() {
    await this.hamburgerMenuButton.click();
    await expect(this.primaryMenuItems.first()).toBeVisible();
  }

  /** @returns {Promise<string[]>} */
  async getPrimaryMenuTexts() {
    return await this.primaryMenuItems.allTextContents();
  }

  /** @param {string[]} expectedMenuItems */
  async expectPrimaryMenuContains(expectedMenuItems) {
    const menuTexts = await this.getPrimaryMenuTexts();

    for (const expectedItem of expectedMenuItems) {
      const found = menuTexts.some((text) => text.toLowerCase().includes(expectedItem.toLowerCase()));
      expect(found, `Expected menu item "${expectedItem}" to be present`).toBeTruthy();
    }

    return menuTexts;
  }

  async openIdentityDropdown() {
    await this.identityDropdown.click();
  }

  async expectSignInVisible() {
    await expect(this.signInLink).toHaveText('Sign In');
  }

  async clickSignIn() {
    await this.signInLink.click();
  }

  /** @param {string} email */
  async enterEmailAndContinue(email) {
    await this.emailField.fill(email);
    await this.emailContinueButton.click();
  }
}
