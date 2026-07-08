import type { APIRequestContext } from '@playwright/test';
import { expect } from '@playwright/test';
import { CustomerSchema, CustomerListSchema, CustomerSearchEmptyResponseSchema, CustomerSearchResponseSchema } from '../contracts/customer.contracts';
import { CustomerData } from '../data/customer.factory';

export class CustomerApiClient {
  constructor(private readonly request: APIRequestContext) {}

    async getAllCsutomer() {
        const response = await this.request.get('/api/customers');

        expect(response.status(), 'get all customer should return 200').toBe(200);
        return CustomerListSchema.parse(await response.json());
    }

    async getCustomerById(id: string) {
        const response = await this.request.get(`/api/customers/${id}`);

        expect(response.status(), 'get customer by id should return 200').toBe(200);
        return CustomerSchema.parse(await response.json());
    }

    async searchCustomer(query: string) {
        const response = await this.request.get('/api/customers', {
          params: { search: query },
        });

        expect(response.status(), 'search products should return 200').toBe(200);
        return CustomerSearchResponseSchema.parse(await response.json());
    }

    async searchCustomerExpectEmpty(query: string) {
         const response = await this.request.get('/api/customers', {
            params: { search: query },
        });

        expect(response.status(), 'search customer should return 200').toBe(200);
        return CustomerSearchResponseSchema.parse(await response.json());
    }

    async createCustomer(customer: CustomerData) {
        const response = await this.request.post('/api/customers', {data: customer,});

        expect(response.status(), 'create product should return 201').toBe(201);
        return CustomerSchema.parse(await response.json());
    }

    async createRaw(customer: Partial<CustomerData>) {
        return await this.request.post('/api/customers', {data: customer,});
    }

    async editCustomer(id: string, data: Partial<CustomerData>) {
        const response = await this.request.put(`/api/customers/${id}`, {
            data,
        });

        expect(response.status(), 'edit customer should return 200').toBe(200);
        return CustomerSchema.parse(await response.json());
    }

    async deleteCustomer(id: string) {
        const response = await this.request.delete(`/api/customers/${id}`);

        expect(response.status(), 'delete customer should return 204').toBe(204);
    }

}
