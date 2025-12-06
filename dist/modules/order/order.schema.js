"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatusSchema = exports.createOrderSchema = void 0;
const zod_1 = require("zod");
exports.createOrderSchema = zod_1.z.object({
    body: zod_1.z.object({
        addressId: zod_1.z.string().uuid().optional(),
        // Guest details
        guestName: zod_1.z.string().optional(),
        guestEmail: zod_1.z.string().email().optional(),
        guestPhone: zod_1.z.string().optional(),
        shippingAddress: zod_1.z.object({
            name: zod_1.z.string(),
            street: zod_1.z.string(),
            city: zod_1.z.string(),
            state: zod_1.z.string().optional(),
            zip: zod_1.z.string(),
            country: zod_1.z.string(),
        }).optional(),
        paymentMethod: zod_1.z.string().default('COD'),
    }).refine(data => data.addressId || data.shippingAddress, {
        message: "Either addressId or shippingAddress must be provided",
        path: ["shippingAddress"],
    }),
});
exports.updateOrderStatusSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().uuid(),
    }),
    body: zod_1.z.object({
        status: zod_1.z.enum(['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED']),
    }),
});
