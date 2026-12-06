import { test, expect } from '@fx/ui';
import { VALID_CHECKOUT_DATA } from '@data/checkout.data';
import {
  KNOWN_A11Y_VIOLATIONS,
  knownA11yViolation,
  type A11yPage,
} from '@data/known-a11y-violations';
import { PRODUCTS } from '@data/products';
import type { CartPage } from '@po/cart.page';
import type { CheckoutPage } from '@po/checkout.page';
import type { ProductsPage } from '@po/products.page';
import { describeViolations, scanForBlockingViolations } from '@utils/accessibility';

type Flow = {
  auth: { loginAsStandardUser(): Promise<void> };
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

type FlowStep = {
  name: A11yPage;
  open(flow: Flow): Promise<void>;
};

const FLOW: FlowStep[] = [
  {
    name: 'inventory',
    open: async ({ auth }) => {
      await auth.loginAsStandardUser();
    },
  },
  {
    name: 'cart',
    open: async ({ productsPage, cartPage }) => {
      await productsPage.addProductToCart(PRODUCTS.backpack);
      await productsPage.openCart();
      await cartPage.waitUntilLoaded();
    },
  },
  {
    name: 'checkout-information',
    open: async ({ cartPage, checkoutPage }) => {
      await cartPage.proceedToCheckout();
      await checkoutPage.waitUntilStepOneLoaded();
    },
  },
  {
    name: 'checkout-overview',
    open: async ({ checkoutPage }) => {
      await checkoutPage.fillAndContinue(VALID_CHECKOUT_DATA);
      await checkoutPage.waitUntilOverviewLoaded();
    },
  },
  {
    name: 'checkout-complete',
    open: async ({ checkoutPage }) => {
      await checkoutPage.finish();
      await checkoutPage.waitUntilCompleteLoaded();
    },
  },
];

for (const [index, { name: flowPage }] of FLOW.entries()) {
  test.describe(`${flowPage} page accessibility`, () => {
    test.beforeEach(async ({ auth, productsPage, cartPage, checkoutPage }) => {
      for (const step of FLOW.slice(0, index + 1)) {
        await step.open({ auth, productsPage, cartPage, checkoutPage });
      }
    });

    test(`${flowPage} page has no unlisted serious accessibility violations @smoke @regression @accessibility`, async ({
      page,
      browserName,
    }) => {
      const violations = await scanForBlockingViolations(page, test.info());
      const unlisted = violations.filter(
        ({ id }) => knownA11yViolation(flowPage, id, browserName) === undefined,
      );

      expect(unlisted, describeViolations(unlisted)).toEqual([]);
    });

    for (const rule of Object.keys(KNOWN_A11Y_VIOLATIONS[flowPage] ?? {})) {
      test(`${flowPage} page passes axe rule ${rule} @smoke @regression @accessibility`, async ({
        page,
        browserName,
      }) => {
        const violations = await scanForBlockingViolations(page, test.info());

        const reason = knownA11yViolation(flowPage, rule, browserName);
        test.fail(reason !== undefined, reason);
        expect(violations.map(({ id }) => id)).not.toContain(rule);
      });
    }
  });
}
