import { test as base, request as playwrightRequest } from '@playwright/test';
import { APIRequestContext } from '@playwright/test';
import { env } from '../config/env';
import { AuthApiClient } from '../clients/auth.api.client';
import { ProductsApiClient } from '../clients/products.api.client';
import { CustomerApiClient } from '../clients/customer.api.client';
import { ReportsApiClient } from '../clients/reports.api.client';
import { OrderData } from '../data/order.factory';
import { OrdersApiClient } from '../clients/order.api.client';

type ApiFixtures = {
    authApi: AuthApiClient;
    productsApiContext: ProductsApiClient;
    customerApiContext: CustomerApiClient;
    reportsApiContext: ReportsApiClient;
    unauthenticatedApiContext: APIRequestContext;
    orderApiContext: OrdersApiClient;
};

export const test = base.extend<ApiFixtures>({
    authApi: async ({ }, use) => {
        const apiContext = await playwrightRequest.newContext({baseURL: env.apiBaseUrl,});
        const client = new AuthApiClient(apiContext);
        await use(client);
        await apiContext.dispose();
    },

    productsApiContext: async ({ }, use) => {
        const apiContext = await playwrightRequest.newContext({baseURL: env.apiBaseUrl,});
        const authClient = new AuthApiClient(apiContext);
        await authClient.login(env.email, env.password);
        const client = new ProductsApiClient(apiContext);
        await use(client);
        await apiContext.dispose();
    },

    customerApiContext: async ({ }, use) => {
        const apiContext = await playwrightRequest.newContext({baseURL: env.apiBaseUrl,});
        const authClient = new AuthApiClient(apiContext);
        await authClient.login(env.email, env.password);
        const client = new CustomerApiClient(apiContext);
        await use(client);
        await apiContext.dispose();
    },

    reportsApiContext: async ({ }, use) => {
        const apiContext = await playwrightRequest.newContext({baseURL: env.apiBaseUrl,});
        const authClient = new AuthApiClient(apiContext);
        await authClient.login(env.email, env.password);
        const client = new ReportsApiClient(apiContext);
        await use(client);
        await apiContext.dispose();
    },

    unauthenticatedApiContext: async ({ }, use) => {
        const apiContext = await playwrightRequest.newContext({baseURL: env.apiBaseUrl,});
        await use(apiContext);
        await apiContext.dispose();
    },

    orderApiContext: async ({ }, use) => {
        const apiContext = await playwrightRequest.newContext({baseURL: env.apiBaseUrl,});
        const authClient = new AuthApiClient(apiContext);
        await authClient.login(env.email, env.password);
        const client = new OrdersApiClient(apiContext);
        await use(client);
        await apiContext.dispose();
    },

    
});

export { expect } from '@playwright/test';
