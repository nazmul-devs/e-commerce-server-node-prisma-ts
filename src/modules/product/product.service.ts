import { prisma } from '../../core/prisma';
import { z } from 'zod';
import { createProductSchema, updateProductSchema } from './product.schema';
import { AppError } from '../../core/errors/AppError';
import slugify from 'slugify';
import { Prisma } from '@prisma/client';

const generateSlug = async (name: string) => {
    let slug = slugify(name, { lower: true, strict: true });
    const exists = await prisma.product.findUnique({ where: { slug } });
    if (exists) {
        slug = `${slug}-${Date.now()}`;
    }
    return slug;
};

export const createProduct = async (input: z.infer<typeof createProductSchema>['body']) => {
    const { images, variants, ...productData } = input;
    const slug = await generateSlug(input.name);

    // Use transaction to create product, images, variants
    return prisma.$transaction(async (tx) => {
        const product = await tx.product.create({
            data: {
                ...productData,
                slug,
                // Map images to nested create
                images: images ? {
                    create: images.map((url) => ({ url })),
                } : undefined,
                // Map variants to nested create
                variants: variants ? {
                    create: variants.map((v) => ({
                        ...v,
                        attributes: v.attributes ?? Prisma.JsonNull,
                    })),
                } : undefined,
                attributes: productData.attributes ?? Prisma.JsonNull,
            },
            include: {
                images: true,
                variants: true,
            },
        });
        return product;
    });
};

interface ProductQuery {
    search?: string;
    categoryId?: string;
    minPrice?: string;
    maxPrice?: string;
    sortBy?: string; // price_asc, price_desc, newest
    page?: string;
    limit?: string;
}

export const getProducts = async (query: ProductQuery) => {
    const { search, categoryId, minPrice, maxPrice, sortBy, page = '1', limit = '10' } = query;

    const where: Prisma.ProductWhereInput = {
        isDeleted: false,
        isActive: true,
    };

    if (search) {
        where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
        ];
    }

    if (categoryId) {
        where.categoryId = categoryId;
    }

    if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice) where.price.gte = Number(minPrice);
        if (maxPrice) where.price.lte = Number(maxPrice);
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput = {};
    if (sortBy === 'price_asc') orderBy.price = 'asc';
    else if (sortBy === 'price_desc') orderBy.price = 'desc';
    else orderBy.createdAt = 'desc'; // Default newest

    const take = Number(limit);
    const skip = (Number(page) - 1) * take;

    const [products, total] = await Promise.all([
        prisma.product.findMany({
            where,
            include: { images: true, category: true },
            orderBy,
            take,
            skip,
        }),
        prisma.product.count({ where }),
    ]);

    return { products, total, page: Number(page), pages: Math.ceil(total / take) };
};

export const getProductById = async (id: string) => {
    const product = await prisma.product.findUnique({
        where: { id },
        include: { images: true, variants: true, category: true },
    });

    if (!product || product.isDeleted) {
        throw new AppError(404, 'Product not found');
    }
    return product;
};

export const updateProduct = async (id: string, input: z.infer<typeof updateProductSchema>['body']) => {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product || product.isDeleted) throw new AppError(404, 'Product not found');

    let slug = product.slug;
    if (input.name && input.name !== product.name) {
        slug = await generateSlug(input.name);
    }

    const { ...updateData } = input;

    return prisma.product.update({
        where: { id },
        data: {
            ...updateData,
            slug,
            attributes: updateData.attributes ?? undefined, // Only update if provided
        },
        include: { images: true, variants: true },
    });
};

export const deleteProduct = async (id: string) => {
    return prisma.product.update({
        where: { id },
        data: { isDeleted: true },
    });
};
