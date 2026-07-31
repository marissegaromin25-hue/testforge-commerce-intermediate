import { Locator, Page, expect } from '@playwright/test';

export class OrdersPage {
    readonly page: Page;
    readonly orderListTable: Locator;
    readonly orderSearchInput: Locator;
    readonly orderSearchButton: Locator;
    readonly noOrderFoundMessage: Locator;
    readonly newOrderButton: Locator;
    readonly successMessage: Locator;
    readonly orderStatus: Locator;


    constructor(page: Page) {
        this.page = page;
        this.orderListTable = page.getByTestId("orders-table");
        this.orderSearchInput = page.getByTestId('order-search-input');
        this.orderSearchButton = page.getByTestId('order-search-button');
        this.noOrderFoundMessage = page.getByRole('cell', { name: 'No orders found.' });
        this.newOrderButton = page.getByTestId('new-order-link');
        this.successMessage = page.getByTestId('flash-message');
        this.orderStatus = page.getByTestId('status-badge');

    }

    cancelOrderButton(orderId: string): Locator {
        return this.page.getByTestId(`cancel-order-${orderId}`);
    }

    orderRefundButton(orderId: string): Locator {
        return this.page.getByTestId(`refund-order-${orderId}`);
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/orders/);
        await expect(this.orderListTable).toBeVisible();
    }

    async openNewOrderForm() {
        await this.newOrderButton.click();
    }

    async expectOrderStatus(status: string) {
        await expect(this.orderStatus).toHaveText(status);
    }

    async expectOrderCreatedSuccessMessage(): Promise<void> {
        await expect(this.successMessage).toHaveText(/Order ORD-\d+ was created\./);
    }

    //extracts the order ID from the success message after creating an order
    async getCreatedOrderId(): Promise<string> {
        const text = await this.successMessage.textContent() ?? '';
        const match = text.match(/ORD-\d+/);
        if (!match) throw new Error(`Could not extract order ID from: "${text}"`);
        return match[0];
    }

    firstOrderRow(): Locator {
        return this.orderListTable.locator('[data-testid="order-row"]').first();
    }
    //extracts the order ID from the first row of the orders table
    async getFirstRowOrderId(): Promise<string> {
        const orderId = await this.firstOrderRow().getAttribute('data-order-number');
        if (!orderId) throw new Error('Could not get order ID from first row');
        return orderId;
    }

    //compare successmessageID shoud match the first row order ID
    async expectFirstRowMatchesCreatedOrder(): Promise<void> {
        const successOrderId = await this.getCreatedOrderId();
        const firstRowOrderId = await this.getFirstRowOrderId();
        expect(firstRowOrderId, `Order ID mismatch: success message shows "${successOrderId}" but first row shows "${firstRowOrderId}"`).toBe(successOrderId);
    }

    orderRowByNumber(orderNumber: string): Locator {
        return this.orderListTable.locator(`[data-testid="order-row"][data-order-number="${orderNumber}"]`);
    }

    async getOrderCount(): Promise<number> {
        return await this.orderListTable.locator('[data-testid="order-row"]').count();
    }

    async searchOrder(term: string): Promise<void> {
        await this.orderSearchInput.fill(term);
        await this.orderSearchButton.click();
    }

    async clearSearchInput(): Promise<void> {
        await this.searchOrder('');
    }

    async expectOrderVisible(orderNumber: string): Promise<void> {
        await expect(this.orderRowByNumber(orderNumber)).toBeVisible();
    }

    async expectOrderNotVisible(orderNumber: string): Promise<void> {
        await expect(this.orderRowByNumber(orderNumber)).toHaveCount(0);
    }

    async clickCancel(orderId: string): Promise<void> {
        await this.cancelOrderButton(orderId).click();
    }

    async clickRefund(orderId: string): Promise<void> {
        await this.orderRefundButton(orderId).click();
    }


    async expectNoOrderFound(): Promise<void> {
        await expect(this.noOrderFoundMessage).toBeVisible();
    }
}
