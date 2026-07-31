import { Locator, Page, expect } from '@playwright/test';
import { OrderFormData } from '../data/order.factory';

export class OrderFormPage {
    readonly page: Page;
    readonly orderForm: Locator;
    readonly customerSelect: Locator;
    readonly productSelect: Locator;
    readonly quantityInput: Locator;
    readonly createOrderButton: Locator;
    readonly cancelButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.orderForm = page.getByTestId('order-form');
        this.customerSelect = page.getByTestId('order-customer');
        this.productSelect = page.getByTestId('order-product');
        this.quantityInput = page.getByTestId('order-quantity');
        this.createOrderButton = page.getByTestId('create-order-button');
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/orders\/new/);
        await expect(this.orderForm).toBeVisible();
    }

    async selectCustomer(customerId: string): Promise<void> {
        await this.customerSelect.selectOption({ value: customerId });
    }

    async selectProduct(productId: string): Promise<void> {
        await this.productSelect.selectOption({ value: productId });
    }

    async fillQuantity(quantity: number): Promise<void> {
        await this.quantityInput.clear();
        await this.quantityInput.fill(String(quantity));
    }

    async fill(data: OrderFormData): Promise<void> {
        await this.selectCustomer(data.customerId);
        await this.selectProduct(data.productId);
        await this.fillQuantity(data.quantity);
    }

    async submit(): Promise<void> {
        await this.createOrderButton.click();
    }

    async cancel(): Promise<void> {
        await this.cancelButton.click();
    }
}
