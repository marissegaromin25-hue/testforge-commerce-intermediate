import { test, expect } from "../../../src/fixtures/api.fixtures";
import { buildCustomer } from "../../../src/data/customer.factory";
import { expectCustomerMatchesInput } from "../../../src/validations/customer.asserts";


test.describe('Story 5 - Customer List and Search', () => {

    test('can retrieve all products`', async ({ customerApiContext }) => {
        const allCustomer = await customerApiContext.getAllCsutomer();

        expect(allCustomer.length).toBeGreaterThan(0);
    });


    test('@api @customer can search customer by email', async ({ customerApiContext }) => {
        const customer = buildCustomer();
        const createdCustomer = await customerApiContext.createCustomer(customer);

        try {
            await test.step('Search customer by email', async () => {
                const searchResults = await customerApiContext.searchCustomer(createdCustomer.email);

                expect(searchResults).toHaveLength(1);
                expect(searchResults[0]!.email).toBe(createdCustomer.email);
            });
        } finally {
            await customerApiContext.deleteCustomer(createdCustomer.id);
        }
    });


});


test.describe('Story 5 - Create customer', () => {

    test(' can create and search a customer through API`', async ({ customerApiContext }) => {
        const customer = buildCustomer();
        const createdCustomer = await customerApiContext.createCustomer(customer);

        try {
            await test.step('Verify created product matches input', async () => {
                expectCustomerMatchesInput(createdCustomer, customer);
            });

            await test.step('Retrieve customer by ID and verify it matches input', async () => {
                const retrievedcustomer = await customerApiContext.getCustomerById(createdCustomer.id);
                expectCustomerMatchesInput(retrievedcustomer, customer);
            });
        } finally {
            await customerApiContext.deleteCustomer(createdCustomer.id);
        }
    });


    test('cannot create a customer with missing required fields', async ({ customerApiContext }) => {
        const customer = buildCustomer({ email: '' });
        const response = await customerApiContext.createRaw(customer);
        const body = await response.json();

        expect(response.status()).toBe(400);
        expect(body.message).toBe('Customer validation failed.');
        expect(JSON.stringify(body.errors)).toContain('Email is required');

    });

});

test.describe('Story 6 - Duplicate Customer email Validation', () => {

    test('@api @customers duplicate email is rejected', async ({ customerApiContext }) => {
        const customer = buildCustomer();
        const createdCustomer = await customerApiContext.createCustomer(customer);

        try {
            await test.step('Attempt to create duplicate and verify error', async () => {
                const response = await customerApiContext.createRaw(customer);

                expect(response.status()).toBe(400);
                const body = await response.json();
                expect(body.message).toBe('Customer validation failed.');
                expect(JSON.stringify(body.errors)).toContain('Email already exists');
            });
        } finally {
            await customerApiContext.deleteCustomer(createdCustomer.id);
        }
    });

});


test.describe('Product edit', () => {

    test('can edit and retrieve a customer through API', async ({ customerApiContext }) => {
        const customerInput = buildCustomer();
        const createdCustomer = await customerApiContext.createCustomer(customerInput);

        try {
            await test.step('Edit the customer name', async () => {
                const customer = await customerApiContext.searchCustomer(customerInput.name);
                const [foundCustomer] = customer;

                const updatedName = customerInput.name + ' - Updated';
                const editedCustomer= await customerApiContext.editCustomer(foundCustomer!.id, { ...customerInput, name: updatedName });

                expectCustomerMatchesInput(editedCustomer, { ...customerInput, name: updatedName });
            });

            await test.step('Verify old name no longer exists', async () => {
                const customers = await customerApiContext.searchCustomer(customerInput.name);
                expect(customers.every(c => c.name !== customerInput.name)).toBeTruthy();
            });
        } finally {
            await customerApiContext.deleteCustomer(createdCustomer.id);
        }
    });

});
