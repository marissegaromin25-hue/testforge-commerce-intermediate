import { test, expect } from "../../../src/fixtures/ui.fixtures";
import { buildCustomer } from "../../../src/data/customer.factory";
import { createCustomerthroughUI } from "../../../src/business-actions/customer.actions";


test.describe('@customer Story 5 - Customer List and search', () => {

    test('@ui @customer product search filters by Email', async ({ customersPage, customerApiContext }) => {
        const customer = buildCustomer();
        const createdCustomer = await customerApiContext.createCustomer(customer);

        try {
            await test.step('Search customer by Email', async () => {
                await customersPage.searchCustomer(customer.email);
            });

            await test.step('Verify customer is visible in results', async () => {
                await customersPage.expectCustomerVisible(customer.email);
            });
        } finally {
            await customerApiContext.deleteCustomer(createdCustomer.id);
        }
    });

    test('user sees no customer in the list when unknown search', async ({ customersPage }) => {

        await test.step('Search for an invalid customer', async () => {
            await customersPage.searchCustomer("NOT-FOUND");
        });

        await test.step('Validate no Customer is Found', async () => {
            await customersPage.expectNoCustomerFound();
        });

    });

});

test.describe('@ui Story 3 - Create Customer', () => {

    test(`@ui @customers create customer through UI and verify through API`, async ({ customerFormPage, customerApiContext }) => {
        const customer = buildCustomer();

        try {
            await test.step('Create product via UI', async () => {
                await createCustomerthroughUI(customerFormPage, customer);
            });

            await test.step('Verify customer exists via API', async () => {
                //Calls the API to search for customers matching the email of the customer we just created via the UI. Returns an array of matching customer objects and stores it in customers
                const customers = await customerApiContext.searchCustomer(customer.email);
                //Asserts that at least one item in the customers array has an email matching customer.email. .some() returns true if any element passes the condition. This confirms the customer created through the UI actually exists in the backend.
                expect(customers.some((c) => c.email === customer.email)).toBe(true);
            });
        } finally {
            //Searches the API again for the customer by email — same as line 51, but here the purpose is to find the customer's id so we can delete them.
            const customers = await customerApiContext.searchCustomer(customer.email);
           //returns the first customer object whose email matches — giving us the full object including the id needed for deletion.
            const created = customers.find((c) => c.email === customer.email);
            //Guards the delete call — only deletes if the customer was actually found (i.e., it exists). This prevents an error if the customer was never created in the first place (e.g., if the UI step failed).
            if (created) {
                await customerApiContext.deleteCustomer(created.id);
            }
        }
    });

    test('@ui error when saving new product leaving email field blank', async ({ customerFormPage }) => {

        await test.step('Create product with email blank', async () => {
            const customer = buildCustomer({ email: '' });
            await createCustomerthroughUI(customerFormPage, customer);
        });

        await test.step('Error message is shown', async () => {
            await customerFormPage.expectedErrormessage('email', 'email: Email is required.');
        });

    });

});
