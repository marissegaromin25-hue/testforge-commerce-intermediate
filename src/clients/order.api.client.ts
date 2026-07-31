import {APIRequestContext} from '@playwright/test';
import {expect} from '@playwright/test';
import {OrderSchema, OrderListSchema, OrderSearchEmptyResponseSchema} from '../contracts/order.contracts';
import {OrderData} from '../data/order.factory';


export class OrdersApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async getAllOrders() {
    const response = await this.request.get('/api/orders');

    expect(response.status(), 'get all orders should return 200').toBe(200);
    return OrderListSchema.parse(await response.json());
  }

  async getOrderById(id: string) {
    const response = await this.request.get(`/api/orders/${id}`);

    expect(response.status(), 'get order by id should return 200').toBe(200);
    return OrderSchema.parse(await response.json());
  }

  async searchOrders(query: string) {
    const response = await this.request.get('/api/orders', {
      params: { search: query },
    });

    expect(response.status(), 'search orders should return 200').toBe(200);
    return OrderListSchema.parse(await response.json());
  }

  async searchOrdersExpectEmpty(query: string) {
    const response = await this.request.get('/api/orders', {
      params: { search: query },
    });

    expect(response.status(), 'search orders should return 200').toBe(200);
    return OrderSearchEmptyResponseSchema.parse(await response.json());
  }

  async createOrder(order: OrderData) {
    const response = await this.request.post('/api/orders', {data: order,});

    expect(response.status(), 'create order should return 201').toBe(201);
    return OrderSchema.parse(await response.json());
  }

  async createRaw(order: Partial<OrderData>) {
    return await this.request.post('/api/orders', {data: order,});
  }

  async editOrder(id: string, data: Partial<OrderData>) {
    const response = await this.request.put(`/api/orders/${id}`, {
      data,
    });

    expect(response.status(), 'edit order should return 200').toBe(200);
    return OrderSchema.parse(await response.json());
  }

  async deleteOrder(id: string) {
    const response = await this.request.delete(`/api/orders/${id}`);

    expect(response.status(), 'delete order should return 204').toBe(204);
  }
}
