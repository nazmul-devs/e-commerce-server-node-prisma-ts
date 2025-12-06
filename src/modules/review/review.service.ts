import { prisma } from '../../core/prisma';
import { AppError } from '../../core/errors/AppError';

export const createReview = async (userId: string, input: any) => {
    // Check if user bought product? Optional business logic.
    // For now allow if user exists.

    return prisma.review.create({
        data: {
            userId,
            ...input
        }
    });
};

export const getReviews = async (productId?: string) => {
    if (productId) {
        return prisma.review.findMany({
            where: { productId, isApproved: true },
            include: { user: { select: { name: true } } },
            orderBy: { createdAt: 'desc' }
        });
    }
    // Admin view
    return prisma.review.findMany({
        include: { user: true, product: true },
        orderBy: { createdAt: 'desc' }
    });
};

export const updateReview = async (id: string, input: any) => {
    return prisma.review.update({
        where: { id },
        data: input
    });
};

export const deleteReview = async (id: string) => {
    return prisma.review.delete({ where: { id } });
};
