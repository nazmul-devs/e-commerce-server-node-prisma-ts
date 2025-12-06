"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearCart = exports.removeFromCart = exports.updateCartItem = exports.addToCart = exports.getCart = void 0;
const prisma_1 = require("../../core/prisma");
const AppError_1 = require("../../core/errors/AppError");
// Helper to get or create cart
const getCart = async (userId, sessionId) => {
    if (!userId && !sessionId)
        throw new AppError_1.AppError(400, 'User ID or Session ID required');
    let cart = await prisma_1.prisma.cart.findFirst({
        where: userId ? { userId } : { sessionId },
        include: {
            items: {
                include: {
                    product: {
                        select: { name: true, price: true, discountPrice: true, slug: true, images: { take: 1 } }
                    },
                    variant: {
                        select: { name: true, price: true, sku: true }
                    }
                }
            }
        },
    });
    if (!cart) {
        cart = await prisma_1.prisma.cart.create({
            data: {
                userId,
                sessionId,
            },
            include: { items: { include: { product: true, variant: true } } },
        });
    }
    // Calculate totals
    const items = cart.items.map((item) => {
        const price = item.variant?.price ?? item.product.discountPrice ?? item.product.price;
        const total = Number(price) * item.quantity;
        return { ...item, price, total };
    });
    const cartTotal = items.reduce((sum, item) => sum + item.total, 0);
    return { ...cart, items, cartTotal };
};
exports.getCart = getCart;
const addToCart = async (userId, sessionId, input) => {
    const { productId, variantId, quantity } = input;
    const product = await prisma_1.prisma.product.findUnique({ where: { id: productId } });
    if (!product)
        throw new AppError_1.AppError(404, 'Product not found');
    if (variantId) {
        const variant = await prisma_1.prisma.productVariant.findUnique({ where: { id: variantId } });
        if (!variant)
            throw new AppError_1.AppError(404, 'Variant not found');
    }
    let cart = await prisma_1.prisma.cart.findFirst({
        where: userId ? { userId } : { sessionId },
    });
    if (!cart) {
        cart = await prisma_1.prisma.cart.create({
            data: { userId, sessionId },
        });
    }
    const existingItem = await prisma_1.prisma.cartItem.findFirst({
        where: {
            cartId: cart.id,
            productId,
            variantId: variantId ?? null,
        },
    });
    if (existingItem) {
        await prisma_1.prisma.cartItem.update({
            where: { id: existingItem.id },
            data: { quantity: existingItem.quantity + quantity },
        });
    }
    else {
        await prisma_1.prisma.cartItem.create({
            data: {
                cartId: cart.id,
                productId,
                variantId,
                quantity,
            },
        });
    }
    return (0, exports.getCart)(userId, sessionId);
};
exports.addToCart = addToCart;
const updateCartItem = async (userId, sessionId, itemId, quantity) => {
    const cart = await (0, exports.getCart)(userId, sessionId);
    const item = await prisma_1.prisma.cartItem.findUnique({ where: { id: itemId } });
    if (!item || item.cartId !== cart.id)
        throw new AppError_1.AppError(404, 'Item not found in cart');
    await prisma_1.prisma.cartItem.update({
        where: { id: itemId },
        data: { quantity },
    });
    return (0, exports.getCart)(userId, sessionId);
};
exports.updateCartItem = updateCartItem;
const removeFromCart = async (userId, sessionId, itemId) => {
    const cart = await (0, exports.getCart)(userId, sessionId);
    const item = await prisma_1.prisma.cartItem.findUnique({ where: { id: itemId } });
    if (!item || item.cartId !== cart.id)
        throw new AppError_1.AppError(404, 'Item not found');
    await prisma_1.prisma.cartItem.delete({ where: { id: itemId } });
    return (0, exports.getCart)(userId, sessionId);
};
exports.removeFromCart = removeFromCart;
const clearCart = async (userId, sessionId) => {
    const cart = await prisma_1.prisma.cart.findFirst({ where: userId ? { userId } : { sessionId } });
    if (cart) {
        await prisma_1.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
    return { success: true };
};
exports.clearCart = clearCart;
