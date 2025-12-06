"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteReview = exports.updateReview = exports.getReviews = exports.createReview = void 0;
const prisma_1 = require("../../core/prisma");
const createReview = async (userId, input) => {
    // Check if user bought product? Optional business logic.
    // For now allow if user exists.
    return prisma_1.prisma.review.create({
        data: {
            userId,
            ...input
        }
    });
};
exports.createReview = createReview;
const getReviews = async (productId) => {
    if (productId) {
        return prisma_1.prisma.review.findMany({
            where: { productId, isApproved: true },
            include: { user: { select: { name: true } } },
            orderBy: { createdAt: 'desc' }
        });
    }
    // Admin view
    return prisma_1.prisma.review.findMany({
        include: { user: true, product: true },
        orderBy: { createdAt: 'desc' }
    });
};
exports.getReviews = getReviews;
const updateReview = async (id, input) => {
    return prisma_1.prisma.review.update({
        where: { id },
        data: input
    });
};
exports.updateReview = updateReview;
const deleteReview = async (id) => {
    return prisma_1.prisma.review.delete({ where: { id } });
};
exports.deleteReview = deleteReview;
