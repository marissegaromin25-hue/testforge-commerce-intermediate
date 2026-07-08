import { expect } from '@playwright/test';
import type { Product } from '../contracts/products.contracts';
import type { ProductData } from '../data/product.factory';

export function expectProductMatchesInput(actual: Product, expected: ProductData) {
    expect(actual.name).toBe(expected.name);
    expect(actual.sku).toBe(expected.sku);
    expect(actual.category).toBe(expected.category);
    expect(actual.price).toBe(expected.price);
    expect(actual.stock).toBe(expected.stock);
    expect(actual.status).toBe(expected.status);
}
