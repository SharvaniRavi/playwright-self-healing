import { expect } from '@playwright/test';

export class ArticlePage {
  constructor(page) {
    this.page = page;
  }

  async goto(url) {
    await this.page.goto(url);
    await this.page.waitForLoadState('load');
  }

  async expectTitle(expectedTitle) {
    await expect(this.page).toHaveTitle(expectedTitle);
  }

  async expectArticleBodyVisible() {
    await expect(this.page.locator('article')).toBeVisible();
  }

  async expectHeaderMenuVisible() {
    await expect(this.page.locator('[data-testid="one-nav-container-header_menu"]')).toBeVisible();
  }

  async expectBylineCountGreaterThan(minCount) {
    const count = await this.page.locator('[data-testid="BylineName"]').count();
    expect(count).toBeGreaterThan(minCount);
  }

  async expectRubricNameVisible() {
    await expect(this.page.locator('[class="RubricName-eXqzKt cpSMvI rubric__name"]')).toBeVisible();
  }

  async expectPublishDateNotEmpty() {
    await expect(this.page.locator('[data-testid="ContentHeaderPublishDate"]')).not.toBeEmpty();
  }

  async expectResponsiveImagesCountGreaterThan(minCount) {
    const count = await this.page.locator('.responsive-image').count();
    expect(count).toBeGreaterThan(minCount);
  }

  async expectBodyContainersCountGreaterThan(minCount) {
    const count = await this.page.locator('.body__inner-container').count();
    expect(count).toBeGreaterThan(minCount);
  }

  async scrollToMiddle() {
    await this.page.evaluate(() => {
      window.scrollTo({
        top: document.body.scrollHeight / 2,
        behavior: 'smooth'
      });
    });
  }

  async expectImageAdsCountGreaterThan(minCount) {
    await this.page.waitForTimeout(3000);
    const count = await this.page.locator('.cns-ads-container').count();
    expect(count).toBeGreaterThan(minCount);
  }

  async scrollToFooter(waitTime = 3000) {
    await this.page.waitForTimeout(waitTime);
    await this.page.locator('[data-testid="site-footer-wrapper"]').scrollIntoViewIfNeeded();
  }
}
