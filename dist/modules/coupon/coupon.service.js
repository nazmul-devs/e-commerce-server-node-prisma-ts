"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateDiscount = exports.validateCoupon = exports.getCoupons = exports.createCoupon = void 0;
const prisma_1 = require("../../core/prisma");
const AppError_1 = require("../../core/errors/AppError");
const createCoupon = async (input) => {
    return prisma_1.prisma.coupon.create({
        data: {
            ...input,
            expiryDate: new Date(input.expiryDate),
        },
    });
};
exports.createCoupon = createCoupon;
const getCoupons = async () => {
    return prisma_1.prisma.coupon.findMany();
};
exports.getCoupons = getCoupons;
const validateCoupon = async (code, cartTotal) => {
    const coupon = await prisma_1.prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) {
        throw new AppError_1.AppError(404, 'Invalid or inactive coupon');
    }
    if (new Date() > coupon.expiryDate) {
        throw new AppError_1.AppError(400, 'Coupon expired');
    }
    if (coupon.usedCount >= coupon.usageLimit) {
        throw new AppError_1.AppError(400, 'Coupon usage limit reached');
    }
    if (cartTotal < Number(coupon.minPurchase)) {
        throw new AppError_1.AppError(400, `Minimum purchase of ${coupon.minPurchase} required`);
    }
    return coupon;
};
exports.validateCoupon = validateCoupon;
// Calculate discount logic helper
const calculateDiscount = (coupon, amount) => {
    if (coupon.discountType === 'PERCENTAGE') {
        const discount = amount * (Number(coupon.discountValue) / 100);
        return Math.min(discount, amount); // Cap at amount
    }
    return Math.min(Number(coupon.discountValue), amount);
};
exports.calculateDiscount = calculateDiscount;
