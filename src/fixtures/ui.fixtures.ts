import { expect, Page } from '@playwright/test';
import { test as base } from './api.fixtures';
import { LoginPage } from '../pages/login.pages';
import { ProductsPage } from '../pages/products.pages';
import { productsFormPage } from '../pages/productForm.pages';
import { CustomersPage } from '../pages/customer.pages';
import { costumerFormPage } from '../pages/customerForm.pages';
import { ReportsPage } from '../pages/reports.pages';
import { OrdersPage } from '../pages/orders.pages';
import { OrderFormPage } from '../pages/ordersForm.pages';

type Fixtures = {
  loginPage: LoginPage;
  authenticatedPage: Page;
  unauthenticatedPage: Page;
  productsPage: ProductsPage;
  productFormPage: productsFormPage;
  productEditFormPage: (sku: string) => Promise<productsFormPage>;
  customersPage: CustomersPage;
  customerFormPage: costumerFormPage;
  customerEditFormPage: (id: string) => Promise<costumerFormPage>;
  reportsPage: ReportsPage;
  ordersPage: OrdersPage;
  orderFormPage: OrderFormPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: undefined });
    const page = await context.newPage();
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.expectLoaded();
    await use(loginPage);
    await context.close();
  },

  authenticatedPage: async ({ page }, use) => {
    await page.goto('/dashboard');
    await use(page);
  },

  unauthenticatedPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: undefined });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  productsPage: async ({ authenticatedPage }, use) => {
    const productsPage = new ProductsPage(authenticatedPage);
    await authenticatedPage.goto('/products');
    await productsPage.expectLoaded();
    await use(productsPage);
  },

  productFormPage: async ({ authenticatedPage }, use) => {
    const productFormPage = new productsFormPage(authenticatedPage);
    await authenticatedPage.goto('/products/new');
    await productFormPage.expectLoaded();
    await use(productFormPage);
  },

  productEditFormPage: async ({ productsPage }, use) => {
    await use(async (sku: string) => {
      await productsPage.clickEditProduct(sku);
      const editForm = new productsFormPage(productsPage.page);
      await editForm.expectEditLoaded();
      return editForm;
    });
  },

  customersPage: async ({ authenticatedPage }, use) => {
    const customersPage = new CustomersPage(authenticatedPage);
    await authenticatedPage.goto('/customers');
    await customersPage.expectLoaded();
    await use(customersPage);
  },

  customerFormPage: async ({ authenticatedPage }, use) => {
    const customerFormPage = new costumerFormPage(authenticatedPage);
    await authenticatedPage.goto('/customers/new');
    await customerFormPage.expectLoaded();
    await use(customerFormPage);
  },

  customerEditFormPage: async ({ customersPage }, use) => {
    await use(async (id: string) => {
      await customersPage.clickEditCustomer(id);
      const editForm = new costumerFormPage(customersPage.page);
      await editForm.expectEditLoaded();
      return editForm;
    });
  },

  reportsPage: async ({ authenticatedPage }, use) => {
    const reportsPage = new ReportsPage(authenticatedPage);
    await authenticatedPage.goto('/reports');
    await reportsPage.expectLoaded();
    await use(reportsPage);
  },

  ordersPage: async ({ authenticatedPage }, use) => {
    const ordersPage = new OrdersPage(authenticatedPage);
    await authenticatedPage.goto('/orders');
    await ordersPage.expectLoaded();
    await use(ordersPage);
  },

  orderFormPage: async ({ authenticatedPage }, use) => {
    const orderFormPage = new OrderFormPage(authenticatedPage);
    await authenticatedPage.goto('/orders/new');
    await orderFormPage.expectLoaded();
    await use(orderFormPage);
  },

});

export { expect };
