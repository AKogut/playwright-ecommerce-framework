import { test, expect } from '@fx/ui';

test('critical login page visual baseline @visual', async ({ loginPage }) => {
  await loginPage.open();

  await expect(loginPage.page).toHaveScreenshot('login-page.png', { fullPage: true });
});
