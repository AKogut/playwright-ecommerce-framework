import { test, expect } from '@fx/ui';
import { knownDefect } from '@data/known-defects';
import { PRODUCTS, type ProductKey } from '@data/products';

const PERSONAS = ['standard', 'problem'] as const;
const PRODUCT_KEYS = Object.keys(PRODUCTS) as ProductKey[];

for (const persona of PERSONAS) {
  test.describe(`${persona} persona`, () => {
    test.beforeEach(async ({ auth, users }) => {
      await auth.loginAs(users[persona]);
    });

    test(`${persona} persona: every product has its own image @smoke @regression`, async ({
      productsPage,
    }) => {
      const sources = await productsPage.getImageSources();
      expect(sources).toHaveLength(PRODUCT_KEYS.length);

      const reason = knownDefect(persona, 'unique-images');
      test.fail(reason !== undefined, reason);
      expect(new Set(sources).size).toBe(sources.length);
    });

    test(`${persona} persona: sorting reorders the products @smoke @regression`, async ({
      productsPage,
    }) => {
      const names = await productsPage.getItemNames();
      const prices = await productsPage.getItemPrices();
      expect(names).toHaveLength(PRODUCT_KEYS.length);
      expect(prices).toHaveLength(PRODUCT_KEYS.length);

      const reason = knownDefect(persona, 'sorting');
      test.fail(reason !== undefined, reason);
      await productsPage.sortBy('za');
      await expect.poll(() => productsPage.getItemNames()).toEqual([...names].sort().reverse());

      const ascending = [...prices].sort((a, b) => a - b);
      await productsPage.sortBy('lohi');
      await expect.poll(() => productsPage.getItemPrices()).toEqual(ascending);
    });

    for (const key of PRODUCT_KEYS) {
      test(`${persona} persona: add and remove ${PRODUCTS[key]} @smoke @regression`, async ({
        productsPage,
      }) => {
        const addDefect = knownDefect(persona, `add:${key}`);
        test.fail(addDefect !== undefined, addDefect);
        await productsPage.addProductToCart(PRODUCTS[key]);
        await expect(productsPage.cartBadge).toHaveText('1');

        const removeDefect = knownDefect(persona, `remove:${key}`);
        test.fail(removeDefect !== undefined, removeDefect);
        await productsPage.removeProductFromCart(PRODUCTS[key]);
        await expect(productsPage.cartBadge).toHaveCount(0);
      });
    }

    test(`${persona} persona: checkout keeps the first and last name @smoke @regression`, async ({
      productsPage,
      cartPage,
      checkoutPage,
      validCheckoutData,
    }) => {
      await productsPage.openCart();
      await cartPage.proceedToCheckout();
      await checkoutPage.waitUntilStepOneLoaded();

      const reason = knownDefect(persona, 'last-name');
      test.fail(reason !== undefined, reason);
      await checkoutPage.fillInformation(validCheckoutData);
      await expect(checkoutPage.firstNameInput).toHaveValue(validCheckoutData.firstName);
      await expect(checkoutPage.lastNameInput).toHaveValue(validCheckoutData.lastName);
    });
  });
}
