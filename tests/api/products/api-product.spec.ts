import { test, expect } from '../../../src/fixtures/api.fixtures';
import { buildProduct } from '../../../src/data/product.factory';
import { expectProductMatchesInput } from '../../../src/validations/products.asserts';

test.describe('Story 2 - Product List and Search', () => {

    test('@api @products can retrieve all products`', async ({ productsApiContext }) => {
        const allproducts = await productsApiContext.getAllProducts();

        expect(allproducts.length).toBeGreaterThan(0);
    });


    test('@api @products can search product by SKU', async ({ productsApiContext }) => {
        const product = buildProduct();
        const createdProduct = await productsApiContext.createProduct(product);

        try {
            await test.step('Search product by SKU', async () => {
                const products = await productsApiContext.searchProducts(product.sku);
                expect(products[0]).toBeDefined();
                const apiProduct = products[0]!;
                expect(apiProduct.sku).toBe(product.sku);
            });
        } finally {
            await productsApiContext.deleteProduct(createdProduct.id);
        }
    });

    test('can search for a product by partial name', async ({ productsApiContext }) => {
        const allProducts = await productsApiContext.getAllProducts();
        const expectedCount = allProducts.filter(p => p.name.includes('Monitor')).length;

        await test.step('Search products by partial name', async () => {
            const products = await productsApiContext.searchProducts('Monitor');

            expect(products.length).toBe(expectedCount);
            expect(products.every(p => p.name.includes('Monitor'))).toBeTruthy();
        });
    });

});


test.describe('Story 3 - Create Product', () => {

    test('@smoke @api @products can create and retrieve a product through API', async ({ productsApiContext }) => {
        const productInput = buildProduct();
        const createdProduct = await productsApiContext.createProduct(productInput);

        try {
            await test.step('Verify created product matches input', async () => {
                expectProductMatchesInput(createdProduct, productInput);
            });

            await test.step('Retrieve product by ID and verify it matches input', async () => {
                const retrievedProduct = await productsApiContext.getProductById(createdProduct.id);
                expectProductMatchesInput(retrievedProduct, productInput);
            });
        } finally {
            await productsApiContext.deleteProduct(createdProduct.id);
        }
    });


    test('cannot create a product with missing required fields', async ({ productsApiContext }) => {
        const productInput = buildProduct({ name: '' });
        const response = await productsApiContext.createRaw(productInput);
        const body = await response.json();

        expect(response.status()).toBe(400);
        expect(body.message).toBe('Product validation failed.');
        expect(JSON.stringify(body.errors)).toContain('Product name is required');

    });

});

test.describe('Story 4 - Duplicate Product SKU Validation', () => {

    test('@api @products duplicate SKU is rejected', async ({ productsApiContext }) => {
        const product = buildProduct();
        const createdProduct = await productsApiContext.createProduct(product);

        try {
            await test.step('Attempt to create duplicate and verify error', async () => {
                const response = await productsApiContext.createRaw(product);

                expect(response.status()).toBe(400);
                const body = await response.json();
                expect(body.message).toBe('Product validation failed.');
                expect(JSON.stringify(body.errors)).toContain('SKU already exists');
            });
        } finally {
            await productsApiContext.deleteProduct(createdProduct.id);
        }
    });

});


test.describe('Product edit', () => {

    test('can edit and retrieve a product through API', async ({ productsApiContext }) => {
        const productInput = buildProduct();
        const createdProduct = await productsApiContext.createProduct(productInput);

        try {
            await test.step('Edit the product name', async () => {
                const products = await productsApiContext.searchProducts(productInput.name);
                const [foundProduct] = products;

                const updatedName = productInput.name + ' - Updated';
                const editedProduct = await productsApiContext.editProduct(foundProduct!.id, { ...productInput, name: updatedName });

                expectProductMatchesInput(editedProduct, { ...productInput, name: updatedName });
            });

            await test.step('Verify old name no longer exists', async () => {
                const products = await productsApiContext.searchProducts(productInput.name);
                expect(products.every(p => p.name !== productInput.name)).toBeTruthy();
            });
        } finally {
            await productsApiContext.deleteProduct(createdProduct.id);
        }
    });

});
