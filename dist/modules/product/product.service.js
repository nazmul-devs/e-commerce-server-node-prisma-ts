"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProduct = exports.updateProduct = exports.getProductById = exports.getProducts = exports.createProduct = void 0;
const prisma_1 = require("../../core/prisma");
const AppError_1 = require("../../core/errors/AppError");
const slugify_1 = __importDefault(require("slugify"));
const client_1 = require("@prisma/client");
const generateSlug = async (name) => {
    let slug = (0, slugify_1.default)(name, { lower: true, strict: true });
    const exists = await prisma_1.prisma.product.findUnique({ where: { slug } });
    if (exists) {
        slug = `${slug}-${Date.now()}`;
    }
    return slug;
};
const createProduct = async (input) => {
    const { images, variants, ...productData } = input;
    const slug = await generateSlug(input.name);
    // Use transaction to create product, images, variants
    return prisma_1.prisma.$transaction(async (tx) => {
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
                        attributes: v.attributes ?? client_1.Prisma.JsonNull,
                    })),
                } : undefined,
                attributes: productData.attributes ?? client_1.Prisma.JsonNull,
            },
            include: {
                images: true,
                variants: true,
            },
        });
        return product;
    });
};
exports.createProduct = createProduct;
const getProducts = async (query) => {
    const { search, categoryId, minPrice, maxPrice, sortBy, page = '1', limit = '10' } = query;
    const where = {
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
        if (minPrice)
            where.price.gte = Number(minPrice);
        if (maxPrice)
            where.price.lte = Number(maxPrice);
    }
    const orderBy = {};
    if (sortBy === 'price_asc')
        orderBy.price = 'asc';
    else if (sortBy === 'price_desc')
        orderBy.price = 'desc';
    else
        orderBy.createdAt = 'desc'; // Default newest
    const take = Number(limit);
    const skip = (Number(page) - 1) * take;
    const [products, total] = await Promise.all([
        prisma_1.prisma.product.findMany({
            where,
            include: { images: true, category: true },
            orderBy,
            take,
            skip,
        }),
        prisma_1.prisma.product.count({ where }),
    ]);
    return { products, total, page: Number(page), pages: Math.ceil(total / take) };
};
exports.getProducts = getProducts;
const getProductById = async (id) => {
    const product = await prisma_1.prisma.product.findUnique({
        where: { id },
        include: { images: true, variants: true, category: true },
    });
    if (!product || product.isDeleted) {
        throw new AppError_1.AppError(404, 'Product not found');
    }
    return product;
};
exports.getProductById = getProductById;
const updateProduct = async (id, input) => {
    const product = await prisma_1.prisma.product.findUnique({ where: { id } });
    if (!product || product.isDeleted)
        throw new AppError_1.AppError(404, 'Product not found');
    let slug = product.slug;
    if (input.name && input.name !== product.name) {
        slug = await generateSlug(input.name);
    }
    const { ...updateData } = input;
    return prisma_1.prisma.product.update({
        where: { id },
        data: {
            ...updateData,
            slug,
            attributes: updateData.attributes ?? undefined, // Only update if provided
        },
        include: { images: true, variants: true },
    });
};
exports.updateProduct = updateProduct;
const deleteProduct = async (id) => {
    return prisma_1.prisma.product.update({
        where: { id },
        data: { isDeleted: true },
    });
};
exports.deleteProduct = deleteProduct;
