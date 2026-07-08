import { Locator, Page, expect } from '@playwright/test';

export class ReportsPage {
    readonly page: Page;
    readonly salesCompletedOrders: Locator;
    readonly salesGrossSales: Locator;
    readonly salesRefundedSales: Locator;
    readonly salesNetSales: Locator;
    readonly inventoryActiveProducts: Locator;
    readonly inventoryUnitsOnHand: Locator;
    readonly inventoryValue: Locator;
    readonly lowStockTable: Locator;

    constructor(page: Page) {
        this.page = page;
        this.salesCompletedOrders = page.getByTestId('sales-completed-orders');
        this.salesGrossSales = page.getByTestId('sales-gross-sales');
        this.salesRefundedSales = page.getByTestId('sales-refunded-sales');
        this.salesNetSales = page.getByTestId('sales-net-sales');
        this.inventoryActiveProducts = page.getByTestId('inventory-active-products');
        this.inventoryUnitsOnHand = page.getByTestId('inventory-units-on-hand');
        this.inventoryValue = page.getByTestId('inventory-value');
        this.lowStockTable = page.getByTestId('low-stock-table');
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/reports/);
        await expect(this.salesCompletedOrders).toBeVisible();
        await expect(this.inventoryActiveProducts).toBeVisible();
    }

    async expectSalesWidgetVisible(): Promise<void> {
        await expect(this.salesCompletedOrders).toBeVisible();
        await expect(this.salesGrossSales).toBeVisible();
        await expect(this.salesRefundedSales).toBeVisible();
        await expect(this.salesNetSales).toBeVisible();
    }

    async expectInventoryWidgetVisible(): Promise<void> {
        await expect(this.inventoryActiveProducts).toBeVisible();
        await expect(this.inventoryUnitsOnHand).toBeVisible();
        await expect(this.inventoryValue).toBeVisible();
    }

    async expectLowStockTableVisible(): Promise<void> {
        await expect(this.lowStockTable).toBeVisible();
    }

    async expectSalesValues(expected: {
        completedOrders: string;
        grossSales: string;
        refundedSales: string;
        netSales: string;
    }): Promise<void> {
        await expect(this.salesCompletedOrders).toHaveText(expected.completedOrders);
        await expect(this.salesGrossSales).toHaveText(expected.grossSales);
        await expect(this.salesRefundedSales).toHaveText(expected.refundedSales);
        await expect(this.salesNetSales).toHaveText(expected.netSales);
    }

    async expectInventoryValues(expected: {
        activeProducts: string;
        unitsOnHand: string;
        inventoryValue: string;
    }): Promise<void> {
        await expect(this.inventoryActiveProducts).toHaveText(expected.activeProducts);
        await expect(this.inventoryUnitsOnHand).toHaveText(expected.unitsOnHand);
        await expect(this.inventoryValue).toHaveText(expected.inventoryValue);
    }
}
