import { Page } from '@playwright/test';
import { productsFormPage } from '../pages/productForm.pages';
import { ProductData } from '../data/product.factory';
import { ProductsPage } from '../pages/products.pages';

export async function createProductthroughUI(productFormPage: productsFormPage, product: ProductData): Promise<void> {
    await productFormPage.fill(product);
    await productFormPage.save();
}

//TO DO Implement editProductthroughUI functions