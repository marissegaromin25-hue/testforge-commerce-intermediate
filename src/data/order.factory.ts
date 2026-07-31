export type OrderData = {
    customerId: string;
    productId: string;
    quantity: number;
};

export function buildOrder(overrides: Partial<OrderData> = {}): OrderData {
    return {
        customerId: '',
        productId: '',
        quantity: 1,
        ...overrides,
    };
}
