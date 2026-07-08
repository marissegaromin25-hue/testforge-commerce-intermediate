import { Locator, Page, expect } from '@playwright/test';

export class DashboardPage {
    readonly page: Page;
    readonly heading: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.heading = page.getByRole('heading', { name: 'Dashboard' });
        this.successMessage = page.getByTestId('flash-message');
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/dashboard/);
        await expect(this.heading).toBeVisible();
    }

    async expectLoginSuccess(message: string): Promise<void> {
        await expect(this.successMessage).toBeVisible();
        await expect(this.successMessage).toContainText(message);
    }
}
