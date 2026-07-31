import { test, expect } from "../../../src/fixtures/ui.fixtures";
import { ProductsPage } from "../../../src/pages/products.pages";
import { createProductthroughUI } from "../../../src/business-actions/product.actions"; 
import { buildProduct } from "../../../src/data/product.factory";



test.describe('@ui Story 2 - Product List and search', () => {

    test('@ui @products product search filters by SKU', async ({ productsPage, productsApiContext }) => {
        const product = buildProduct();
        const createdProduct = await productsApiContext.createProduct(product);

        try {
            await test.step('Search product by SKU', async () => {
                await productsPage.searchProduct(product.sku);
            });

            await test.step('Verify product is visible in results', async () => {
                await productsPage.expectProductVisible(product.sku);
            });
        } finally {
            await productsApiContext.deleteProduct(createdProduct.id);
        }
    });

    test('user sees no product in the list when unknown search', async ({ productsPage }) => {
       
        await test.step('Search for a invalid product', async () => {
            await productsPage.searchProduct("NOT-FOUND");
        });
        
        await test.step('Validate no Product is Found', async () => {
            await productsPage.expectNoProductFound();
        });
        
    });

    test('should clear search and restore full product list', async ({ productsPage, productsApiContext }) => {

        await test.step('Search for a product', async () => {
            await productsPage.searchProduct("Monitor");
        });

        await test.step('Clear the search input', async () => {
            await productsPage.clearSearchInput();
        });

        await test.step('Verify full product list is restored', async () => {
            const allProducts = await productsApiContext.getAllProducts();
            const uiCount = await productsPage.getProductCount();
            expect(uiCount).toBe(allProducts.length);
        });
    });

});

test.describe('@ui Story 3 - Create Product', () => {

    test(`@smoke @ui @products can create product through UI and verify through API`, async ({ productFormPage, productsApiContext }) => {
        const product = buildProduct();

        try {
            await test.step('Create product via UI', async () => {
                await createProductthroughUI(productFormPage, product);
            });

            await test.step('Verify product exists via API', async () => {
                const products = await productsApiContext.searchProducts(product.sku);
                expect(products.some((p) => p.sku === product.sku)).toBe(true);
            });
        } finally {
            const products = await productsApiContext.searchProducts(product.sku);
            const created = products.find((p) => p.sku === product.sku);
            if (created) {
                await productsApiContext.deleteProduct(created.id).catch(() => {});
            }
        }
    });

    test('@ui error when saving new product leaving SKU field blank', async ({ productFormPage }) => {

        await test.step('Create product with sku blank', async () => {
            const product = buildProduct({ sku: '' });
            await createProductthroughUI(productFormPage, product);
        });

        await test.step('Error message is shown', async () => {
            await productFormPage.expectedErrormessage('sku', 'sku: SKU is required.');
        });

    });

});


test.describe('@ui Story 4 - Duplicate Product SKU Validation', () => {

    test('@ui duplicate error when creating a product with the same SKU', async ({ productFormPage, productsApiContext }) => {
        const product = buildProduct();

        try {
            await test.step('Create product via UI', async () => {
                await createProductthroughUI(productFormPage, product);
            });

            await test.step('Attempt to create duplicate via API and verify error', async () => {
                const response = await productsApiContext.createRaw(product);

                expect(response.status()).toBe(400);
                const body = await response.json();
                expect(body.message).toBe('Product validation failed.');
                expect(JSON.stringify(body.errors)).toContain('SKU already exists');
            });
        } finally {
            const products = await productsApiContext.searchProducts(product.sku);
            const created = products.find((p) => p.sku === product.sku);
            if (created) {
                await productsApiContext.deleteProduct(created.id).catch(() => {});
            }
        }
    });


});


test.describe('@ui Product edit', () => {

    test('user can edit a newly created product', async ({ productEditFormPage, productsPage, productFormPage, productsApiContext }) => {
        const newProduct = buildProduct();

        try {
            await createProductthroughUI(productFormPage, newProduct);

            await test.step('Open edit form and update product name', async () => {
                const editForm = await productEditFormPage(newProduct.sku);
                await editForm.productName.fill('Updated Product Name');
                await editForm.save();
            });

            await test.step('Verify updated name is visible in product list', async () => {
                await productsPage.expectLoaded();
                await productsPage.expectProductNameVisible('Updated Product Name');
            });
        } finally {
            const products = await productsApiContext.searchProducts(newProduct.sku);
            const created = products.find((p) => p.sku === newProduct.sku);
            if (created) {
                await productsApiContext.deleteProduct(created.id).catch(() => {});
            }
        }
    });



});
