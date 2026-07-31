import { z } from 'zod';
import { CustomerSchema } from './customer.contracts';

export const OrderItemSchema = z.object({
  productId: z.string(),
  sku: z.string(),
  name: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
  lineTotal: z.number(),
});

export const OrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  customerId: z.string(),
  status: z.enum(['COMPLETED', 'CANCELLED', 'REFUNDED']),
  items: z.array(OrderItemSchema),
  subtotal: z.number(),
  tax: z.number(),
  total: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  cancelledAt: z.string().nullable(),
  refundedAt: z.string().nullable(),
  customer: CustomerSchema.optional(),
});

export const OrderListSchema = z.array(OrderSchema);

export const OrderSearchEmptyResponseSchema = z.object({
  message: z.string(),
});

export type OrderItem = z.infer<typeof OrderItemSchema>;
export type Order = z.infer<typeof OrderSchema>;
