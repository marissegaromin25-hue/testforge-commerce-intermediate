import { Locator, Page, expect } from '@playwright/test';
import { CustomerData } from '../data/customer.factory';


export class costumerFormPage {
    readonly page: Page;
    readonly customerForm: Locator;
    readonly customerName: Locator;
    readonly customerEmail: Locator;
    readonly customerPhone: Locator;
    readonly customerTier: Locator;
    readonly customerStatus: Locator;
    readonly customerSaveButton: Locator;
    readonly customerCancelButton: Locator;
    readonly customerErrorMessage: Locator;


    constructor(page: Page) {
        this.page = page;
        this.customerForm = page.getByTestId("customer-form");
        this.customerName = page.getByTestId('customer-name');
        this.customerEmail = page.getByTestId('customer-email');
        this.customerPhone = page.getByTestId('customer-phone');
        this.customerTier = page.getByTestId('customer-tier');
        this.customerStatus = page.getByTestId('customer-status');
        this.customerSaveButton = page.getByTestId('save-customer-button');
        this.customerCancelButton = page.getByTestId('cancel-customer-button');
        this.customerErrorMessage = page.getByTestId('validation-errors');
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/customers\/new/);
        await expect(this.customerForm).toBeVisible();
    }

    async expectEditLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/customers\/.+\/edit/);
        await expect(this.customerForm).toBeVisible();
    }


    async fill(customer: CustomerData): Promise<void> {
        await this.customerName.fill(customer.name);
        await this.customerEmail.fill(customer.email);
        await this.customerPhone.fill(customer.phone);
        await this.customerTier.selectOption(customer.tier);
        await this.customerStatus.selectOption(customer.status);
    }

    async save(): Promise<void> {
        await this.customerSaveButton.click();
    }

    async cancel(): Promise<void> {
        await this.customerCancelButton.click();
    }

    async clearField(field: 'name' | 'email' | 'phone' ): Promise<void> {
        const fields = {
            name: this.customerName,
            email: this.customerEmail,
            phone: this.customerPhone,
        };
        await fields[field].clear();
    }

    async expectedErrormessage(field: 'name' | 'email' | 'phone', message: string): Promise<void> {
        const errorTestIds = {
            name: 'validation-errors',
            email: 'validation-errors',
            phone: 'validation-errors',
        };
        await expect(this.customerErrorMessage).toBeVisible();
        await expect(this.page.getByTestId(errorTestIds[field])).toContainText(message);
   }


}
