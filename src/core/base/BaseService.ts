import { Prisma } from '@prisma/client';

export abstract class BaseService<T, CreateInput, UpdateInput> {
    protected model: any;

    constructor(model: any) {
        this.model = model;
    }

    async create(data: CreateInput): Promise<T> {
        return this.model.create({ data });
    }

    async getAll(query: any = {}): Promise<T[]> {
        // Basic filtering can be added here
        return this.model.findMany({
            orderBy: { createdAt: 'desc' }
        });
    }

    async getById(id: string): Promise<T | null> {
        return this.model.findUnique({ where: { id } });
    }

    async update(id: string, data: UpdateInput): Promise<T> {
        return this.model.update({ where: { id }, data });
    }

    async delete(id: string): Promise<T> {
        return this.model.delete({ where: { id } });
    }
}
