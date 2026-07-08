import { Locator, Page, expect } from '@playwright/test';
import { ProductData } from '../data/product.factory';


export class productsFormPage {
    readonly page: Page;
    readonly productForm: Locator;
    readonly productSKU: Locator;
    readonly productName: Locator;
    readonly productCategory: Locator;
    readonly productPrice: Locator;
    readonly productStock: Locator;
    readonly productStatus: Locator;
    readonly productSaveButton: Locator;
    readonly productCancelButton: Locator;
    readonly productErrorMessage: Locator;


    constructor(page: Page) {
        this.page = page;
        this.productForm = page.getByTestId("product-form");
        this.productSKU = page.getByTestId('product-sku');
        this.productName = page.getByTestId('product-name');
        this.productCategory = page.getByTestId('product-category');
        this.productPrice = page.getByTestId('product-price');
        this.productStock = page.getByTestId('product-stock');
        this.productStatus = page.getByTestId('product-status');
        this.productSaveButton = page.getByTestId('save-product-button');
        this.productCancelButton = page.getByTestId('cancel-product-button');
        this.productErrorMessage = page.getByTestId('validation-errors');
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/products\/new/);
        await expect(this.productForm).toBeVisible();
    }

    async expectEditLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/products\/.+\/edit/);
        await expect(this.productForm).toBeVisible();
    }

    async fill(product: ProductData): Promise<void> {
        await this.productSKU.fill(product.sku);
        await this.productName.fill(product.name);
        await this.productCategory.fill(product.category);
        await this.productPrice.fill(String(product.price));
        await this.productStock.fill(String(product.stock));
        await this.productStatus.selectOption(product.status);
    }

    async save(): Promise<void> {
        await this.productSaveButton.click();
    }

    async cancel(): Promise<void> {
        await this.productCancelButton.click();
    }

    async clearField(field: 'name' | 'sku' | 'category' | 'price'): Promise<void> {
        const fields = {
            name: this.productName,
            sku: this.productSKU,
            category: this.productCategory,
            price: this.productPrice,
        };
        await fields[field].clear();
    }


    async expectedErrormessage(field: 'productname' | 'sku' | 'price' | 'category', message: string): Promise<void> {
        const errorTestIds = {
            productname: 'validation-errors',
            sku: 'validation-errors',
            price: 'validation-errors',
            category: 'validation-errors',
        };
        await expect(this.productErrorMessage).toBeVisible();
        await expect(this.page.getByTestId(errorTestIds[field])).toContainText(message);
   }


}
