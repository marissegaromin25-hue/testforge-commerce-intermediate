import { z } from 'zod';

const LowStockProductSchema = z.object({
    sku: z.string(),
    name: z.string(),
    stock: z.number(),
});

export const SalesReportSchema = z.object({
    completedOrderCount: z.number(),
    cancelledOrderCount: z.number(),
    refundedOrderCount: z.number(),
    grossSales: z.number(),
    refundedSales: z.number(),
    netSales: z.number(),
});

export const InventoryReportSchema = z.object({
    productCount: z.number(),
    activeProductCount: z.number(),
    totalUnitsOnHand: z.number(),
    inventoryValue: z.number(),
    lowStockProducts: z.array(LowStockProductSchema),
});

export type SalesReport = z.infer<typeof SalesReportSchema>;
export type InventoryReport = z.infer<typeof InventoryReportSchema>;
