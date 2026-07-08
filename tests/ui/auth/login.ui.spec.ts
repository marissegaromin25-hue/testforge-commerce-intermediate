import { test, expect } from '../../../src/fixtures/ui.fixtures';
import { DashboardPage } from '../../../src/pages/dashboard.page';
import { invalidAuth } from '../../../src/data/invalidAuth.data';
import { env } from '../../../src/config/env';

test.describe('Story 1 - UI Login', () => {

    test('@smoke @ui @auth valid user can login through UI', async ({ loginPage }) => {
        await loginPage.login(env.email, env.password);
        const dashboardPage = new DashboardPage(loginPage.page);
        await dashboardPage.expectLoaded();
        await dashboardPage.expectLoginSuccess('Login successful.');
    });

    test('@ui @auth invalid login shows validation message', async ({ loginPage }) => {
        await loginPage.login(
            invalidAuth.wrongCredentials.email, 
            invalidAuth.wrongCredentials.password);
        await loginPage.expectErrorMessage('Invalid email or password');
    });

});

