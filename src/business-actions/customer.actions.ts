import { Page } from '@playwright/test';
import { CustomersPage } from '../pages/customer.pages';
import { CustomerData } from '../data/customer.factory';
import { costumerFormPage } from '../pages/customerForm.pages';

export async function createCustomerthroughUI(productFormPage: costumerFormPage, customer: CustomerData): Promise<void> {
    await productFormPage.fill(customer);
    await productFormPage.save();
}

//TO DO Implement editCustomerthroughUI functions