import type { APIRequestContext } from '@playwright/test';
import { expect } from '@playwright/test';
import { ProductSchema, ProductListSchema, ProductSearchResponseSchema, ProductSearchEmptyResponseSchema } from '../contracts/products.contracts';
import type { ProductData } from '../data/product.factory';

export class ProductsApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async getAllProducts() {
    const response = await this.request.get('/api/products');

    expect(response.status(), 'get all products should return 200').toBe(200);
    return ProductListSchema.parse(await response.json());
  }

  async getProductById(id: string) {
    const response = await this.request.get(`/api/products/${id}`);

    expect(response.status(), 'get product by id should return 200').toBe(200);
    return ProductSchema.parse(await response.json());
  }

  async searchProducts(query: string) {
    const response = await this.request.get('/api/products', {
      params: { search: query },
    });

    expect(response.status(), 'search products should return 200').toBe(200);
    return ProductSearchResponseSchema.parse(await response.json());
  }

  async searchProductsExpectEmpty(query: string) {
    const response = await this.request.get('/api/products', {
      params: { search: query },
    });

    expect(response.status(), 'search products should return 200').toBe(200);
    return ProductSearchEmptyResponseSchema.parse(await response.json());
  }

  async createProduct(product: ProductData) {
    const response = await this.request.post('/api/products', {data: product,});

    expect(response.status(), 'create product should return 201').toBe(201);
    return ProductSchema.parse(await response.json());
  }

  async createRaw(product: Partial<ProductData>) {
    return await this.request.post('/api/products', {data: product,});
  }

  async editProduct(id: string, data: Partial<ProductData>) {
    const response = await this.request.put(`/api/products/${id}`, {
      data,
    });

    expect(response.status(), 'edit product should return 200').toBe(200);
    return ProductSchema.parse(await response.json());
  }

  async deleteProduct(id: string) {
    const response = await this.request.delete(`/api/products/${id}`);

    expect(response.status(), 'delete product should return 204').toBe(204);
  }
}
