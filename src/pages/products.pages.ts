import { Locator, Page, expect } from '@playwright/test';

export class ProductsPage {
    readonly page: Page;
    readonly productListtable: Locator;
    readonly productSearchInput: Locator;
    readonly productSearchButton: Locator;
    readonly noProductfoundmessage: Locator;
    readonly newProductButton: Locator;


    constructor(page: Page) {
        this.page = page;
        this.productListtable = page.getByTestId("products-table");
        this.productSearchInput = page.getByTestId('product-search-input');
        this.productSearchButton = page.getByTestId('product-search-button');
        this.noProductfoundmessage = page.getByRole('cell', { name: 'No products found.' });
        this.newProductButton = page.getByTestId('new-product-link');
    }

    async openNewProductForm() {
        await this.newProductButton.click();
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/products/);
        await expect(this.productListtable).toBeVisible();
    }

    async searchProduct(term: string): Promise<void> {
        await this.productSearchInput.fill(term);
        await this.productSearchButton.click();
    }

    async expectProductVisible(sku: string): Promise<void> {
        await expect(this.page.locator(`[data-product-sku="${sku}"]`)).toBeVisible();
    }

    async expectProductNameVisible(name: string): Promise<void> {
        await expect(this.productListtable.getByText(name).first()).toBeVisible();
    }

    async getProductCount(): Promise<number> {
        return await this.page.locator('[data-product-sku]').count();
    }

    async expectNoProductFound(): Promise<void> {
        await expect(this.noProductfoundmessage).toBeVisible();
    }
    
    async clearSearchInput() {
        await this.searchProduct("");
        await this.productSearchButton.click();
        await expect(this.productListtable).toBeVisible();
    }

    async clickEditProduct(sku: string): Promise<void> {
        await this.page.getByTestId(`edit-product-${sku}`).click();
    }

}
