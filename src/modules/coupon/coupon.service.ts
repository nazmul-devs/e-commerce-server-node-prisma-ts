import { prisma } from '../../core/prisma';
import { AppError } from '../../core/errors/AppError';

export const createCoupon = async (input: any) => {
    return prisma.coupon.create({
        data: {
            ...input,
            expiryDate: new Date(input.expiryDate),
        },
    });
};

export const getCoupons = async () => {
    return prisma.coupon.findMany();
};

export const validateCoupon = async (code: string, cartTotal: number) => {
    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) {
        throw new AppError(404, 'Invalid or inactive coupon');
    }

    if (new Date() > coupon.expiryDate) {
        throw new AppError(400, 'Coupon expired');
    }

    if (coupon.usedCount >= coupon.usageLimit) {
        throw new AppError(400, 'Coupon usage limit reached');
    }

    if (cartTotal < Number(coupon.minPurchase)) {
        throw new AppError(400, `Minimum purchase of ${coupon.minPurchase} required`);
    }

    return coupon;
};

// Calculate discount logic helper
export const calculateDiscount = (coupon: any, amount: number) => {
    if (coupon.discountType === 'PERCENTAGE') {
        const discount = amount * (Number(coupon.discountValue) / 100);
        return Math.min(discount, amount); // Cap at amount
    }
    return Math.min(Number(coupon.discountValue), amount);
}
