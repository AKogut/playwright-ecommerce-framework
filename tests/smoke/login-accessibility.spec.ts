import { test, expect } from '@fx/ui';
import { describeViolations, scanForBlockingViolations } from '@utils/accessibility';

test('login page has no serious accessibility violations @smoke @accessibility', async ({
  loginPage,
}, testInfo) => {
  await loginPage.open();

  const blockingViolations = await scanForBlockingViolations(loginPage.page, testInfo, {
    include: '[data-test="login-container"]',
  });

  expect(blockingViolations, describeViolations(blockingViolations)).toEqual([]);
});
