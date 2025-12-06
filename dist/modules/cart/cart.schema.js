"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCartItemSchema = exports.addToCartSchema = void 0;
const zod_1 = require("zod");
exports.addToCartSchema = zod_1.z.object({
    body: zod_1.z.object({
        productId: zod_1.z.string().uuid(),
        variantId: zod_1.z.string().uuid().optional(),
        quantity: zod_1.z.number().int().min(1).default(1),
    }),
});
exports.updateCartItemSchema = zod_1.z.object({
    params: zod_1.z.object({
        itemId: zod_1.z.string().uuid(),
    }),
    body: zod_1.z.object({
        quantity: zod_1.z.number().int().min(1),
    }),
});
