import { z } from 'zod';

export const createCouponSchema = z.object({
    body: z.object({
        code: z.string().min(3),
        discountType: z.enum(['PERCENTAGE', 'FIXED']),
        discountValue: z.number().min(0),
        minPurchase: z.number().min(0).default(0),
        expiryDate: z.string().datetime(),
        usageLimit: z.number().int().min(1).optional(),
    }),
});

export const applyCouponSchema = z.object({
    body: z.object({
        code: z.string().min(1),
    }),
});
