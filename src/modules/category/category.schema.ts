import { z } from 'zod';

export const createCategorySchema = z.object({
    body: z.object({
        name: z.string().min(1),
        parentId: z.string().uuid().optional(),
        image: z.string().url().optional(),
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
    }),
});

export const updateCategorySchema = z.object({
    params: z.object({
        id: z.string().uuid(),
    }),
    body: z.object({
        name: z.string().min(1).optional(),
        parentId: z.string().uuid().optional(),
        image: z.string().url().optional(),
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});
