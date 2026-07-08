import { test, expect } from "../../../src/fixtures/ui.fixtures";

test.describe('@ui Story 7 - Reports', () => {

    test('@ui @reports reports page displays sales and inventory widgets', async ({ reportsPage }) => {

        await test.step('Verify sales report widget is visible', async () => {
            await reportsPage.expectSalesWidgetVisible();
        });

        await test.step('Verify inventory report widget is visible', async () => {
            await reportsPage.expectInventoryWidgetVisible();
        });

    });

});
