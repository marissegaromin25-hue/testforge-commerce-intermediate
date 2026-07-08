import { z } from 'zod';

export const CustomerSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  tier: z.string(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  createdAt: z.string(),
  updatedAt: z.string().optional()
});

export const CustomerListSchema = z.array(CustomerSchema);

export const CustomerSearchResponseSchema = CustomerListSchema;

export const CustomerSearchEmptyResponseSchema = z.object({
  message: z.string(),
});

export type Customer = z.infer<typeof CustomerSchema>;

