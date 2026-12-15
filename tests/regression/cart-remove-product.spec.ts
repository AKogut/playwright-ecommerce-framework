import { test, expect } from '@fx/ui';

test('remove product from cart @regression', async ({ auth, productsPage, cartPage, products }) => {
  await auth.loginAsStandardUser();
  await productsPage.addProductToCart(products.backpack);
  await productsPage.openCart();
  await expect(cartPage.itemNames).toHaveText([products.backpack]);
  await cartPage.removeProduct(products.backpack);
  await expect(cartPage.itemNames).toHaveCount(0);
});
