import { test, expect } from "../../../src/fixtures/api.fixtures";
import { buildCustomer } from "../../../src/data/customer.factory";
import { buildProduct } from "../../../src/data/product.factory";
import { buildOrder } from "../../../src/data/order.factory";

test.describe('Story 9 - Create Order', () => {

    test('@smoke @api @orders can create and retrieve an order through API', async ({
        orderApiContext,
        customerApiContext,
        productsApiContext,
    }) => {
        const customer = buildCustomer();
        const createdCustomer = await customerApiContext.createCustomer(customer);

        const product = buildProduct();
        const createdProduct = await productsApiContext.createProduct(product);

        const order = buildOrder({ customerId: createdCustomer.id, productId: createdProduct.id });
        const createdOrder = await orderApiContext.createOrder(order);

        try {
            await test.step('Retrieve the order by ID and verify it matches input', async () => {
                const retrievedOrder = await orderApiContext.getOrderById(createdOrder.id);
                expect(retrievedOrder.orderNumber).toBe(createdOrder.orderNumber);
                expect(retrievedOrder.customerId).toBe(createdCustomer.id);
                expect(retrievedOrder.items[0]!.productId).toBe(createdProduct.id);
            });

            await test.step('Search the order by order number and verify it is returned', async () => {
                const orders = await orderApiContext.searchOrders(createdOrder.orderNumber);
                expect(orders).toHaveLength(1);
                expect(orders[0]!.id).toBe(createdOrder.id);
            });
        } finally {
            await orderApiContext.deleteOrder(createdOrder.id).catch(() => {});
            await productsApiContext.deleteProduct(createdProduct.id).catch(() => {});
            await customerApiContext.deleteCustomer(createdCustomer.id).catch(() => {});
        }
    });

});