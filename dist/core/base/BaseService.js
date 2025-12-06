"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseService = void 0;
class BaseService {
    constructor(model) {
        this.model = model;
    }
    async create(data) {
        return this.model.create({ data });
    }
    async getAll(query = {}) {
        // Basic filtering can be added here
        return this.model.findMany({
            orderBy: { createdAt: 'desc' }
        });
    }
    async getById(id) {
        return this.model.findUnique({ where: { id } });
    }
    async update(id, data) {
        return this.model.update({ where: { id }, data });
    }
    async delete(id) {
        return this.model.delete({ where: { id } });
    }
}
exports.BaseService = BaseService;
