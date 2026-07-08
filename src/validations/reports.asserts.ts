import { expect } from '@playwright/test';
import type { SalesReport, InventoryReport } from '../contracts/reports.contracts';

export function expectValidSalesReport(actual: SalesReport) {
    expect(typeof actual.completedOrderCount).toBe('number');
    expect(typeof actual.cancelledOrderCount).toBe('number');
    expect(typeof actual.refundedOrderCount).toBe('number');
    expect(typeof actual.grossSales).toBe('number');
    expect(typeof actual.refundedSales).toBe('number');
    expect(typeof actual.netSales).toBe('number');
}

export function expectValidInventoryReport(actual: InventoryReport) {
    expect(typeof actual.productCount).toBe('number');
    expect(typeof actual.activeProductCount).toBe('number');
    expect(typeof actual.totalUnitsOnHand).toBe('number');
    expect(typeof actual.inventoryValue).toBe('number');
    expect(Array.isArray(actual.lowStockProducts)).toBeTruthy();
}
