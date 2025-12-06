"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryService = exports.CategoryService = void 0;
const prisma_1 = require("../../core/prisma");
const BaseService_1 = require("../../core/base/BaseService");
const slugify_1 = __importDefault(require("slugify"));
class CategoryService extends BaseService_1.BaseService {
    constructor() {
        super(prisma_1.prisma.category);
    }
    // Override create to handle slug generation
    async create(data) {
        if (data.name) {
            data.slug = (0, slugify_1.default)(data.name, { lower: true });
        }
        return super.create(data);
    }
    // Override getAll to include hierarchy
    async getAll(query = {}) {
        return prisma_1.prisma.category.findMany({
            include: { children: true },
            orderBy: { createdAt: 'desc' }
        });
    }
    // Override getById to include children
    async getById(id) {
        return prisma_1.prisma.category.findUnique({
            where: { id },
            include: { children: true }
        });
    }
}
exports.CategoryService = CategoryService;
exports.categoryService = new CategoryService();
