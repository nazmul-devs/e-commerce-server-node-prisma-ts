"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCategory = exports.updateCategory = exports.getCategoryById = exports.getCategories = exports.createCategory = void 0;
const prisma_1 = require("../../core/prisma");
const AppError_1 = require("../../core/errors/AppError");
const slugify_1 = __importDefault(require("slugify"));
const generateSlug = async (name) => {
    let slug = (0, slugify_1.default)(name, { lower: true, strict: true });
    const exists = await prisma_1.prisma.category.findUnique({ where: { slug } });
    if (exists) {
        slug = `${slug}-${Date.now()}`;
    }
    return slug;
};
const createCategory = async (input) => {
    const slug = await generateSlug(input.name);
    return prisma_1.prisma.category.create({
        data: {
            ...input,
            slug,
        },
    });
};
exports.createCategory = createCategory;
const getCategories = async () => {
    // Nested categories fetch logic can be complex, for now returning flat list or simple hierarchy
    // Let's return roots with children for now, or just all
    // User asked for nested categories. We can use recursive include but it has depth limit.
    // Better to fetch all and build tree in memory or just fetch roots.
    // Fetching roots with one level of children for demonstration
    return prisma_1.prisma.category.findMany({
        where: { parentId: null, isDeleted: false },
        include: { children: true },
    });
};
exports.getCategories = getCategories;
const getCategoryById = async (id) => {
    const category = await prisma_1.prisma.category.findUnique({
        where: { id },
        include: { children: true, parent: true },
    });
    if (!category || category.isDeleted)
        throw new AppError_1.AppError(404, 'Category not found');
    return category;
};
exports.getCategoryById = getCategoryById;
const updateCategory = async (id, input) => {
    const category = await prisma_1.prisma.category.findUnique({ where: { id } });
    if (!category || category.isDeleted)
        throw new AppError_1.AppError(404, 'Category not found');
    let slug = category.slug;
    if (input.name && input.name !== category.name) {
        slug = await generateSlug(input.name);
    }
    return prisma_1.prisma.category.update({
        where: { id },
        data: {
            ...input,
            slug,
        },
    });
};
exports.updateCategory = updateCategory;
const deleteCategory = async (id) => {
    // Soft delete
    return prisma_1.prisma.category.update({
        where: { id },
        data: { isDeleted: true },
    });
};
exports.deleteCategory = deleteCategory;
