import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@po/base.page';
import { productsSelectors } from '@selectors/products.selectors';
import { toProductSlug } from '@utils/product-name.util';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class ProductsPage extends BasePage {
  readonly root: Locator;
  readonly title: Locator;
  readonly inventoryList: Locator;
  readonly inventoryItems: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly sortSelect: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemImages: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.root = page.locator(productsSelectors.root);
    this.title = page.locator(productsSelectors.title);
    this.inventoryList = page.locator(productsSelectors.inventoryList);
    this.inventoryItems = page.locator(productsSelectors.inventoryItems);
    this.cartLink = page.locator(productsSelectors.cartLink);
    this.cartBadge = page.locator(productsSelectors.cartBadge);
    this.sortSelect = page.locator(productsSelectors.sortSelect);
    this.itemNames = page.locator(productsSelectors.itemNames);
    this.itemPrices = page.locator(productsSelectors.itemPrices);
    this.itemImages = page.locator(productsSelectors.itemImages);
    this.menuButton = page.locator(productsSelectors.menuButton);
    this.logoutLink = page.locator(productsSelectors.logoutLink);
  }

  async waitUntilLoaded(): Promise<void> {
    await this.page.waitForURL(/inventory\.html/);
    await this.waitForVisible(this.title);
    await this.waitForVisible(this.inventoryList);
  }

  async getProductItemsCount(): Promise<number> {
    return this.inventoryItems.count();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async getItemNames(): Promise<string[]> {
    const names = await this.itemNames.allInnerTexts();
    return names.map((name) => name.trim());
  }

  async getItemPrices(): Promise<number[]> {
    const prices = await this.itemPrices.allInnerTexts();
    return prices.map((price) => Number.parseFloat(price.replace('$', '')));
  }

  async getItemPrice(productName: string): Promise<number> {
    const item = this.inventoryItems.filter({ hasText: productName });
    const price = await this.getText(item.locator(productsSelectors.itemPrices));
    return Number.parseFloat(price.replace('$', ''));
  }

  async getImageSources(): Promise<string[]> {
    const images = await this.itemImages.all();
    return Promise.all(images.map(async (image) => (await image.getAttribute('src')) ?? ''));
  }

  private addToCartButton(productName: string): Locator {
    return this.page.locator(productsSelectors.addToCartButton(toProductSlug(productName)));
  }

  private removeFromCartButton(productName: string): Locator {
    return this.page.locator(productsSelectors.removeFromCartButton(toProductSlug(productName)));
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.click(this.addToCartButton(productName));
  }

  async addProductsToCart(productNames: string[]): Promise<void> {
    for (const productName of productNames) {
      await this.addProductToCart(productName);
    }
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.click(this.removeFromCartButton(productName));
  }

  async openProductDetails(productName: string): Promise<void> {
    await this.click(this.itemNames.filter({ hasText: productName }));
  }

  async openCart(): Promise<void> {
    await this.click(this.cartLink);
  }

  async openMenu(): Promise<void> {
    await this.click(this.menuButton);
    await this.waitForVisible(this.logoutLink);
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.click(this.logoutLink);
  }
}
