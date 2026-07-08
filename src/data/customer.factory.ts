import { uniqueId } from './unique';

export type CustomerData = {
    name: string;
    email: string;
    phone: string;
    tier: 'STANDARD' | 'VIP';
    status: 'ACTIVE' | 'INACTIVE';
};

export function buildCustomer(overrides: Partial<CustomerData> = {}): CustomerData {
  const id = uniqueId('customer').toLowerCase();;

  return {
    name: `Automation Costumer ${id}`,
    email: `${id}@testforge.local`,
    phone: '09170000000',
    tier: 'STANDARD',
    status: 'ACTIVE',
    ...overrides
  };
}

