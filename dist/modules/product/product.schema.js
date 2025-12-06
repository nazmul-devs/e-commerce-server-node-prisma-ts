"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProductSchema = exports.createProductSchema = void 0;
const zod_1 = require("zod");
const variantSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    sku: zod_1.z.string().optional(),
    price: zod_1.z.number().optional(), // Zod uses number, we'll map to Decimal
    stock: zod_1.z.number().int().min(0).optional(),
    attributes: zod_1.z.record(zod_1.z.string(), zod_1.z.any()).optional(),
});
exports.createProductSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(1),
        description: zod_1.z.string().optional(),
        price: zod_1.z.number().min(0),
        discountPrice: zod_1.z.number().min(0).optional(),
        stock: zod_1.z.number().int().min(0).default(0),
        sku: zod_1.z.string().optional(),
        barcode: zod_1.z.string().optional(),
        categoryId: zod_1.z.string().uuid(),
        brand: zod_1.z.string().optional(),
        attributes: zod_1.z.record(zod_1.z.string(), zod_1.z.any()).optional(),
        images: zod_1.z.array(zod_1.z.string().url()).optional(),
        variants: zod_1.z.array(variantSchema).optional(),
    }),
});
exports.updateProductSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().uuid(),
    }),
    body: zod_1.z.object({
        name: zod_1.z.string().min(1).optional(),
        description: zod_1.z.string().optional(),
        price: zod_1.z.number().min(0).optional(),
        discountPrice: zod_1.z.number().min(0).optional().nullable(),
        stock: zod_1.z.number().int().min(0).optional(),
        sku: zod_1.z.string().optional(),
        barcode: zod_1.z.string().optional(),
        categoryId: zod_1.z.string().uuid().optional(),
        brand: zod_1.z.string().optional(),
        attributes: zod_1.z.record(zod_1.z.string(), zod_1.z.any()).optional(),
        isActive: zod_1.z.boolean().optional(),
        // For updating variants/images, usually separate endpoints or complex logic.
        // Simplifying: we might not support updating variants here deeply yet.
    }),
});
