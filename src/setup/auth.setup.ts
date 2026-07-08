import { test as setup } from '@playwright/test';
import { LoginPage } from '../pages/login.pages';
import { env } from '../config/env';

const authFile = '.auth/user.json';

setup('authenticate', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(env.email, env.password);
    await page.waitForURL(/dashboard/);
    await page.context().storageState({ path: authFile });
});
