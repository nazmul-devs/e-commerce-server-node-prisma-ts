import { Category, Prisma } from '@prisma/client';
import { prisma } from '../../core/prisma';
import { BaseService } from '../../core/base/BaseService';
import slugify from 'slugify';

export class CategoryService extends BaseService<Category, Prisma.CategoryCreateInput, Prisma.CategoryUpdateInput> {
    constructor() {
        super(prisma.category);
    }

    // Override create to handle slug generation
    async create(data: any): Promise<Category> {
        if (data.name) {
            data.slug = slugify(data.name, { lower: true });
        }
        return super.create(data);
    }

    // Override getAll to include hierarchy
    async getAll(query: any = {}): Promise<Category[]> {
        return prisma.category.findMany({
            include: { children: true },
            orderBy: { createdAt: 'desc' }
        });
    }

    // Override getById to include children
    async getById(id: string): Promise<Category | null> {
        return prisma.category.findUnique({
            where: { id },
            include: { children: true }
        });
    }
}

export const categoryService = new CategoryService();
