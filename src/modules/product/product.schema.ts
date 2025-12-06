import { z } from 'zod';

const variantSchema = z.object({
    name: z.string().min(1),
    sku: z.string().optional(),
    price: z.number().optional(), // Zod uses number, we'll map to Decimal
    stock: z.number().int().min(0).optional(),
    attributes: z.record(z.string(), z.any()).optional(),
});

export const createProductSchema = z.object({
    body: z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        price: z.number().min(0),
        discountPrice: z.number().min(0).optional(),
        stock: z.number().int().min(0).default(0),
        sku: z.string().optional(),
        barcode: z.string().optional(),
        categoryId: z.string().uuid(),
        brand: z.string().optional(),
        attributes: z.record(z.string(), z.any()).optional(),
        images: z.array(z.string().url()).optional(),
        variants: z.array(variantSchema).optional(),
    }),
});

export const updateProductSchema = z.object({
    params: z.object({
        id: z.string().uuid(),
    }),
    body: z.object({
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        price: z.number().min(0).optional(),
        discountPrice: z.number().min(0).optional().nullable(),
        stock: z.number().int().min(0).optional(),
        sku: z.string().optional(),
        barcode: z.string().optional(),
        categoryId: z.string().uuid().optional(),
        brand: z.string().optional(),
        attributes: z.record(z.string(), z.any()).optional(),
        isActive: z.boolean().optional(),
        // For updating variants/images, usually separate endpoints or complex logic.
        // Simplifying: we might not support updating variants here deeply yet.
    }),
});
