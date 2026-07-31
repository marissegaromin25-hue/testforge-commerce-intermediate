import { z } from 'zod'; 

export const ProductSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  category: z.string(),
  price: z.number(),
  stock: z.number(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  createdAt: z.string(),
  updatedAt: z.string().optional()
});

export const ProductListSchema = z.array(ProductSchema);

export const ProductSearchResponseSchema = ProductListSchema;

export const ProductSearchEmptyResponseSchema = z.object({
  message: z.string(),
});

export type Product = z.infer<typeof ProductSchema>;

