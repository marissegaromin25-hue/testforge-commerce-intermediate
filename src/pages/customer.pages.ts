import { Locator, Page, expect } from '@playwright/test';

export class CustomersPage {
    readonly page: Page;
    readonly customersListtable: Locator;
    readonly customersSearchInput: Locator;
    readonly customersSearchButton: Locator;
    readonly nocustomersFoundmessage: Locator;
    readonly newcustomersButton: Locator;
    readonly customerForm: Locator


    constructor(page: Page) {
        this.page = page;
        this.customersListtable = page.getByTestId("customers-table");
        this.customersSearchInput = page.getByTestId('customer-search-input');
        this.customersSearchButton = page.getByTestId('customer-search-button');
        this.nocustomersFoundmessage = page.getByRole('cell', { name: 'No customers found.' });
        this.newcustomersButton = page.getByTestId('new-customer-link');
        this.customerForm = page.getByTestId('customer-form');

    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/customer/);
        await expect(this.customersListtable).toBeVisible();
    }

    async openNewCustomerForm(){
        await this.newcustomersButton.click();
        await expect(this.customerForm).toBeVisible();

    }

    async searchCustomer(term: string): Promise<void> {
        await this.customersSearchInput.fill(term);
        await this.customersSearchButton.click();
    } 

    async getVisibleCustomerNames(): Promise<string[]> {
        return await this.page.locator('[data-customer-email] td strong').allTextContents();
    }

    async getCustomerCount(): Promise<number> {
        return await this.page.locator('[data-customer-email]').count();
    }

    async getVisibleCustomerStatuses(): Promise<string[]> {
        return await this.page.locator('[data-testid="status-badge"]').allTextContents();
    }

    async expectCustomerVisible(email: string): Promise<void> {
        await expect(this.page.locator(`[data-customer-email="${email}"]`)).toBeVisible();
    }

    async expectCustomerNotVisible(email: string): Promise<void> {
        await expect(this.page.locator(`[data-customer-email="${email}"]`)).not.toBeVisible();
    }


 async expectNoCustomerFound(): Promise<void> {
        await expect(this.nocustomersFoundmessage).toBeVisible();
    }

    async clearSearchInput() {
        await this.searchCustomer("");
        await this.customersSearchButton.click();
        await expect(this.customersListtable).toBeVisible();

    }

    async clickEditCustomer(id: string): Promise<void> {
        await this.page.getByTestId(`edit-customer-${id}`).click();
    }

}