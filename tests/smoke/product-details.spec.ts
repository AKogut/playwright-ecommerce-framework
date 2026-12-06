import { test, expect } from '@fx/ui';

test('product details show the name and price of the list @smoke @regression', async ({
  auth,
  productsPage,
  productDetailsPage,
  products,
}) => {
  await auth.loginAsStandardUser();
  const listPrice = await productsPage.getItemPrice(products.backpack);
  await productsPage.openProductDetails(products.backpack);
  await productDetailsPage.waitUntilLoaded();

  expect(await productDetailsPage.getName()).toBe(products.backpack);
  expect(await productDetailsPage.getPrice()).toBe(listPrice);
});

test('product details: add and remove the product @smoke @regression', async ({
  auth,
  productsPage,
  productDetailsPage,
  cartPage,
  products,
}) => {
  await auth.loginAsStandardUser();
  await productsPage.openProductDetails(products.backpack);
  await productDetailsPage.waitUntilLoaded();

  await productDetailsPage.addToCart();
  await expect(productDetailsPage.cartBadge).toHaveText('1');
  await productDetailsPage.removeFromCart();
  await expect(productDetailsPage.cartBadge).toHaveCount(0);

  await productDetailsPage.addToCart();
  await productsPage.openCart();
  await expect(cartPage.productNameItem(products.backpack)).toBeVisible();
});

test('product details: back to products keeps the cart @smoke @regression', async ({
  auth,
  productsPage,
  productDetailsPage,
  products,
}) => {
  await auth.loginAsStandardUser();
  await productsPage.openProductDetails(products.backpack);
  await productDetailsPage.waitUntilLoaded();
  await productDetailsPage.addToCart();
  await expect(productDetailsPage.cartBadge).toHaveText('1');

  await productDetailsPage.backToProducts();
  await productsPage.waitUntilLoaded();
  await expect(productsPage.cartBadge).toHaveText('1');
  await productsPage.removeProductFromCart(products.backpack);
  await expect(productsPage.cartBadge).toHaveCount(0);
});
