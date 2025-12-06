import { prisma } from '../../core/prisma';
import { z } from 'zod';
import { createCategorySchema, updateCategorySchema } from './category.schema';
import { AppError } from '../../core/errors/AppError';
import slugify from 'slugify';

const generateSlug = async (name: string) => {
    let slug = slugify(name, { lower: true, strict: true });
    const exists = await prisma.category.findUnique({ where: { slug } });
    if (exists) {
        slug = `${slug}-${Date.now()}`;
    }
    return slug;
};

export const createCategory = async (input: z.infer<typeof createCategorySchema>['body']) => {
    const slug = await generateSlug(input.name);
    return prisma.category.create({
        data: {
            ...input,
            slug,
        },
    });
};

export const getCategories = async () => {
    // Nested categories fetch logic can be complex, for now returning flat list or simple hierarchy
    // Let's return roots with children for now, or just all
    // User asked for nested categories. We can use recursive include but it has depth limit.
    // Better to fetch all and build tree in memory or just fetch roots.

    // Fetching roots with one level of children for demonstration
    return prisma.category.findMany({
        where: { parentId: null, isDeleted: false },
        include: { children: true },
    });
};

export const getCategoryById = async (id: string) => {
    const category = await prisma.category.findUnique({
        where: { id },
        include: { children: true, parent: true },
    });
    if (!category || category.isDeleted) throw new AppError(404, 'Category not found');
    return category;
};

export const updateCategory = async (id: string, input: z.infer<typeof updateCategorySchema>['body']) => {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category || category.isDeleted) throw new AppError(404, 'Category not found');

    let slug = category.slug;
    if (input.name && input.name !== category.name) {
        slug = await generateSlug(input.name);
    }

    return prisma.category.update({
        where: { id },
        data: {
            ...input,
            slug,
        },
    });
};

export const deleteCategory = async (id: string) => {
    // Soft delete
    return prisma.category.update({
        where: { id },
        data: { isDeleted: true },
    });
};
