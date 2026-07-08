import type { APIRequestContext } from '@playwright/test';
import { expect } from '@playwright/test';
import { SalesReportSchema, InventoryReportSchema } from '../contracts/reports.contracts';

export class ReportsApiClient {
    constructor(private readonly request: APIRequestContext) {}

    async getSalesReport() {
        const response = await this.request.get('/api/reports/sales');
        expect(response.status(), 'sales report should return 200').toBe(200);
        return SalesReportSchema.parse(await response.json());
    }

    async getInventoryReport() {
        const response = await this.request.get('/api/reports/inventory');
        expect(response.status(), 'inventory report should return 200').toBe(200);
        return InventoryReportSchema.parse(await response.json());
    }
}
