import { uniqueId } from './unique';

export type ProductData = {
    name: string;
    sku: string;
    category: string;
    price: number;
    stock: number;
    status: 'ACTIVE' | 'INACTIVE';
};

export function buildProduct(overrides: Partial<ProductData> = {}): ProductData {
  const id = uniqueId('SKU');

  return {
    sku: id,
    name: `Automation Product ${id}`,
    category: 'Automation',
    price: 249.99,
    stock: 12,
    status: 'ACTIVE',
    ...overrides
  };
}
