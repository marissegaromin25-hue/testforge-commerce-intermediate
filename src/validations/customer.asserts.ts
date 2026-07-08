import { expect } from '@playwright/test';
import { Customer } from '../contracts/customer.contracts';
import { CustomerData } from '../data/customer.factory';

export function expectCustomerMatchesInput(actual: Customer, expected: CustomerData) {
    expect(actual.name).toBe(expected.name);
    expect(actual.email).toBe(expected.email);
    expect(actual.phone).toBe(expected.phone);
    expect(actual.tier).toBe(expected.tier);
    expect(actual.status).toBe(expected.status);
}
