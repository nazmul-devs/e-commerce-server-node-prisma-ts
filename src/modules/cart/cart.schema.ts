import { z } from 'zod';

export const addToCartSchema = z.object({
    body: z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid().optional(),
        quantity: z.number().int().min(1).default(1),
    }),
});

export const updateCartItemSchema = z.object({
    params: z.object({
        itemId: z.string().uuid(),
    }),
    body: z.object({
        quantity: z.number().int().min(1),
    }),
});
