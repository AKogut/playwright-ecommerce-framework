import { test, expect } from '@fx/ui';

test('add multiple products to cart and validate names @regression', async ({
  auth,
  productsPage,
  cartPage,
  products,
}) => {
  await auth.loginAsStandardUser();
  await productsPage.addProductsToCart([products.backpack, products.bikeLight]);
  await productsPage.openCart();
  await expect(cartPage.itemNames).toHaveText([products.backpack, products.bikeLight]);
});
