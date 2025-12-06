"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyCouponSchema = exports.createCouponSchema = void 0;
const zod_1 = require("zod");
exports.createCouponSchema = zod_1.z.object({
    body: zod_1.z.object({
        code: zod_1.z.string().min(3),
        discountType: zod_1.z.enum(['PERCENTAGE', 'FIXED']),
        discountValue: zod_1.z.number().min(0),
        minPurchase: zod_1.z.number().min(0).default(0),
        expiryDate: zod_1.z.string().datetime(),
        usageLimit: zod_1.z.number().int().min(1).optional(),
    }),
});
exports.applyCouponSchema = zod_1.z.object({
    body: zod_1.z.object({
        code: zod_1.z.string().min(1),
    }),
});
