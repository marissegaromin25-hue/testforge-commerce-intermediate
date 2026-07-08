import { test } from '../../../src/fixtures/api.fixtures';
import { expectValidSalesReport, expectValidInventoryReport } from '../../../src/validations/reports.asserts';

test.describe('Story 7 - Reports', () => {

    test('@api @reports sales report returns expected contract shape', async ({ reportsApiContext }) => {
        const salesReport = await test.step('Fetch sales report from API', async () => {
            return await reportsApiContext.getSalesReport();
        });

        await test.step('Verify response matches expected contract', async () => {
            expectValidSalesReport(salesReport);
        });
    });

    test('@api @reports inventory report returns expected contract shape', async ({ reportsApiContext }) => {
        const inventoryReport = await test.step('Fetch inventory report from API', async () => {
            return await reportsApiContext.getInventoryReport();
        });

        await test.step('Verify response matches expected contract', async () => {
            expectValidInventoryReport(inventoryReport);
        });
    });

});
