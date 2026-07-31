import { test, expect } from "../../../src/fixtures/ui.fixtures";
import { OrdersPage } from "../../../src/pages/orders.pages";
import { OrderFormPage } from "../../../src/pages/ordersForm.pages";
import { createOrderthroughUI } from "../../../src/business-actions/order.actions";
import { buildOrder } from "../../../src/data/order.factory";
import { buildCustomer } from "../../../src/data/customer.factory";
import { buildProduct } from "../../../src/data/product.factory";



test.describe('@orders Story 9 - Order List and search', () => {

    test('should display created order in the list using the order ID', async ({
        authenticatedPage,
        orderApiContext,
        customerApiContext,
        productsApiContext,
    }) => {
        const customer = await customerApiContext.createCustomer(buildCustomer());
        const product = await productsApiContext.createProduct(buildProduct());
        const order = buildOrder({ customerId: customer.id, productId: product.id });

        const orderFormPage = new OrderFormPage(authenticatedPage);
        await authenticatedPage.goto('/orders/new');
        await orderFormPage.expectLoaded();

        const ordersPage = new OrdersPage(authenticatedPage);
        let orderId = '';

        try {
            await test.step('Create order via UI', async () => {
                await createOrderthroughUI(orderFormPage, order);
            });

            await test.step('Get the created order ID', async () => {
                await ordersPage.expectOrderCreatedSuccessMessage();
                orderId = await ordersPage.getCreatedOrderId();
            });

            await test.step('Verify order ID matches the newly created order', async () => {
                await ordersPage.expectFirstRowMatchesCreatedOrder();
            });

            await test.step('Search order by ID', async () => {
                await ordersPage.searchOrder(orderId);
            });

            await test.step('Verify order is visible in results', async () => {
                await ordersPage.expectOrderVisible(orderId);
            });

            await test.step('Verify only one order with COMPLETED status is shown', async () => {
                expect(await ordersPage.getOrderCount()).toBe(1);
                await ordersPage.expectOrderStatus('COMPLETED');
            });
        } finally {
            const orders = await orderApiContext.searchOrders(orderId);
            const created = orders.find((o) => o.orderNumber === orderId);
            if (created) {
                await orderApiContext.deleteOrder(created.id).catch(() => {});
            }
            await productsApiContext.deleteProduct(product.id).catch(() => {});
            await customerApiContext.deleteCustomer(customer.id).catch(() => {});
        }
    });

    test('should clear search and restore full order list', async ({ ordersPage, orderApiContext }) => {

        await test.step('Search for an order', async () => {
            await ordersPage.searchOrder('completed');
        });

        await test.step('Clear the search input', async () => {
            await ordersPage.clearSearchInput();
        });

        await test.step('Verify full order list is restored', async () => {
            const allOrders = await orderApiContext.getAllOrders();
            const uiCount = await ordersPage.getOrderCount();
            expect(uiCount).toBe(allOrders.length);
        });
    });

    test('order status transitions are reflected and searchable', async ({
        ordersPage,
        orderApiContext,
        customerApiContext,
        productsApiContext,
    }) => {
        const customer = await customerApiContext.createCustomer(buildCustomer());
        const product = await productsApiContext.createProduct(buildProduct());

        const createdOrder1 = await orderApiContext.createOrder(buildOrder({ customerId: customer.id, productId: product.id }));
        const createdOrder2 = await orderApiContext.createOrder(buildOrder({ customerId: customer.id, productId: product.id }));
        const createdOrder3 = await orderApiContext.createOrder(buildOrder({ customerId: customer.id, productId: product.id }));

        try {
            await test.step('Order #1 is created with COMPLETED status', async () => {
                await ordersPage.searchOrder(createdOrder1.orderNumber);
                await ordersPage.expectOrderStatus('COMPLETED');
            });

            await test.step('Cancel Order #2', async () => {
                await ordersPage.searchOrder(createdOrder2.orderNumber);
                await ordersPage.clickCancel(createdOrder2.orderNumber);
                await ordersPage.searchOrder(createdOrder2.orderNumber);
                await ordersPage.expectOrderStatus('CANCELLED');
            });

            await test.step('Refund Order #3', async () => {
                await ordersPage.searchOrder(createdOrder3.orderNumber);
                await ordersPage.clickRefund(createdOrder3.orderNumber);
                await ordersPage.searchOrder(createdOrder3.orderNumber);
                await ordersPage.expectOrderStatus('REFUNDED');
            });

            await test.step('Search "completed" shows only Order #1', async () => {
                await ordersPage.searchOrder('completed');
                await ordersPage.expectOrderVisible(createdOrder1.orderNumber);
                await ordersPage.expectOrderNotVisible(createdOrder2.orderNumber);
                await ordersPage.expectOrderNotVisible(createdOrder3.orderNumber);
            });

            await test.step('Clear search', async () => {
                await ordersPage.clearSearchInput();
            });

            await test.step('Search "cancelled" shows only Order #2', async () => {
                await ordersPage.searchOrder('cancelled');
                await ordersPage.expectOrderVisible(createdOrder2.orderNumber);
                await ordersPage.expectOrderNotVisible(createdOrder1.orderNumber);
                await ordersPage.expectOrderNotVisible(createdOrder3.orderNumber);
            });

            await test.step('Clear search', async () => {
                await ordersPage.clearSearchInput();
            });

            await test.step('Search "REFUNDED" shows only Order #3', async () => {
                await ordersPage.searchOrder('REFUNDED');
                await ordersPage.expectOrderVisible(createdOrder3.orderNumber);
                await ordersPage.expectOrderNotVisible(createdOrder1.orderNumber);
                await ordersPage.expectOrderNotVisible(createdOrder2.orderNumber);
            });
        } finally {
            await orderApiContext.deleteOrder(createdOrder1.id).catch(() => {});
            await orderApiContext.deleteOrder(createdOrder2.id).catch(() => {});
            await orderApiContext.deleteOrder(createdOrder3.id).catch(() => {});
            await productsApiContext.deleteProduct(product.id).catch(() => {});
            await customerApiContext.deleteCustomer(customer.id).catch(() => {});
        }
    });

    test('user sees no order in the list when unknown search', async ({ ordersPage }) => {
       
        await test.step('Search for a invalid order', async () => {
            await ordersPage.searchOrder("NOT-FOUND");
        });
        
        await test.step('Validate no Order is Found', async () => {
            await ordersPage.expectNoOrderFound();
        });
        
    });


});


test.describe('@orders Story 9 - Create Order', () => {

    test('can create order through UI and verify through API', async ({
        authenticatedPage,
        orderApiContext,
        customerApiContext,
        productsApiContext,
    }) => {
        const customer = await customerApiContext.createCustomer(buildCustomer());
        const product = await productsApiContext.createProduct(buildProduct());
        const order = buildOrder({ customerId: customer.id, productId: product.id });

        const orderFormPage = new OrderFormPage(authenticatedPage);
        await authenticatedPage.goto('/orders/new');
        await orderFormPage.expectLoaded();

        const ordersPage = new OrdersPage(authenticatedPage);
        let orderNumber = '';

        try {
            await test.step('Create order via UI', async () => {
                await createOrderthroughUI(orderFormPage, order);
            });

            await test.step('Get the order number', async () => {
                await ordersPage.expectOrderCreatedSuccessMessage();
                orderNumber = await ordersPage.getCreatedOrderId();
            });

            await test.step('Search the order via API and verify only that order was created', async () => {
                const orders = await orderApiContext.searchOrders(orderNumber);
                expect(orders).toHaveLength(1);
                expect(orders[0]!.orderNumber).toBe(orderNumber);
            });
        } finally {
            const orders = await orderApiContext.searchOrders(orderNumber);
            const created = orders.find((o) => o.orderNumber === orderNumber);
            if (created) {
                await orderApiContext.deleteOrder(created.id).catch(() => {});
            }
            await productsApiContext.deleteProduct(product.id).catch(() => {});
            await customerApiContext.deleteCustomer(customer.id).catch(() => {});
        }
    });

});