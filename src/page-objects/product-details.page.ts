import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@po/base.page';
import { productDetailsSelectors } from '@selectors/product-details.selectors';
import { productsSelectors } from '@selectors/products.selectors';

export class ProductDetailsPage extends BasePage {
  readonly root: Locator;
  readonly name: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly removeButton: Locator;
  readonly backLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    super(page);
    this.root = page.locator(productDetailsSelectors.root);
    this.name = this.root.locator(productDetailsSelectors.name);
    this.price = this.root.locator(productDetailsSelectors.price);
    this.addToCartButton = this.root.locator(productDetailsSelectors.addToCartButton);
    this.removeButton = this.root.locator(productDetailsSelectors.removeButton);
    this.backLink = page.locator(productDetailsSelectors.backLink);
    this.cartBadge = page.locator(productsSelectors.cartBadge);
  }

  async waitUntilLoaded(): Promise<void> {
    await this.page.waitForURL(/inventory-item\.html/);
    await this.waitForVisible(this.name);
  }

  async getName(): Promise<string> {
    return this.getText(this.name);
  }

  async getPrice(): Promise<number> {
    const price = await this.getText(this.price);
    return Number.parseFloat(price.replace('$', ''));
  }

  async addToCart(): Promise<void> {
    await this.click(this.addToCartButton);
  }

  async removeFromCart(): Promise<void> {
    await this.click(this.removeButton);
  }

  async backToProducts(): Promise<void> {
    await this.click(this.backLink);
  }
}
