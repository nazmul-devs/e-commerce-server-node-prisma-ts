"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.releaseStock = exports.deductStock = exports.checkStock = void 0;
const AppError_1 = require("../../core/errors/AppError");
const checkStock = async (items) => {
    for (const item of items) {
        // If it's a cart item, structure might vary vs an order item. 
        // We assume cart item structure: { product: { stock }, variant: { stock }, quantity } 
        // OR just raw data. Let's assume standard structure or fetch it.
        // For simplicity, let's assume we fetch fresh stock here if only IDs are passed, 
        // but usually calling function has loaded data.
        const stock = item.variant?.stock ?? item.product?.stock ?? 0;
        if (stock < item.quantity) {
            throw new AppError_1.AppError(400, `Insufficient stock for ${item.productName || item.product?.name}`);
        }
    }
};
exports.checkStock = checkStock;
const deductStock = async (items, tx) => {
    for (const item of items) {
        if (item.variantId) {
            await tx.productVariant.update({
                where: { id: item.variantId },
                data: { stock: { decrement: item.quantity } },
            });
        }
        else {
            await tx.product.update({
                where: { id: item.productId },
                data: { stock: { decrement: item.quantity } },
            });
        }
    }
};
exports.deductStock = deductStock;
const releaseStock = async (items, tx) => {
    for (const item of items) {
        if (item.variantId) {
            await tx.productVariant.update({
                where: { id: item.variantId },
                data: { stock: { increment: item.quantity } },
            });
        }
        else {
            await tx.product.update({
                where: { id: item.productId },
                data: { stock: { increment: item.quantity } },
            });
        }
    }
};
exports.releaseStock = releaseStock;
