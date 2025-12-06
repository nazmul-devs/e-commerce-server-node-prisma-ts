import { z } from 'zod';

export const createOrderSchema = z.object({
    body: z.object({
        addressId: z.string().uuid().optional(),
        // Guest details
        guestName: z.string().optional(),
        guestEmail: z.string().email().optional(),
        guestPhone: z.string().optional(),
        shippingAddress: z.object({
            name: z.string(),
            street: z.string(),
            city: z.string(),
            state: z.string().optional(),
            zip: z.string(),
            country: z.string(),
        }).optional(),
        paymentMethod: z.string().default('COD'),
    }).refine(data => data.addressId || data.shippingAddress, {
        message: "Either addressId or shippingAddress must be provided",
        path: ["shippingAddress"],
    }),
});

export const updateOrderStatusSchema = z.object({
    params: z.object({
        id: z.string().uuid(),
    }),
    body: z.object({
        status: z.enum(['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED']),
    }),
});
