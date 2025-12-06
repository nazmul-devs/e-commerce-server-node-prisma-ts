"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = exports.getOrderById = exports.getOrders = exports.createOrder = void 0;
const prisma_1 = require("../../core/prisma");
const AppError_1 = require("../../core/errors/AppError");
const cart_service_1 = require("../cart/cart.service");
const inventoryService = __importStar(require("../inventory/inventory.service"));
const createOrder = async (userId, sessionId, input) => {
    const { addressId, shippingAddress, guestName, guestEmail, guestPhone, paymentMethod } = input;
    const cart = await (0, cart_service_1.getCart)(userId, sessionId);
    if (!cart || cart.items.length === 0) {
        throw new AppError_1.AppError(400, 'Cart is empty');
    }
    // Validate Stock
    await inventoryService.checkStock(cart.items);
    // Calculate generic shipping/tax (Mock logic)
    const subtotal = Number(cart.cartTotal);
    const shipping = 50;
    const tax = subtotal * 0.05;
    const total = subtotal + shipping + tax;
    // Transaction
    return prisma_1.prisma.$transaction(async (tx) => {
        // 1. Deduct Stock
        await inventoryService.deductStock(cart.items, tx);
        // 2. Create Order
        const order = await tx.order.create({
            data: {
                orderNumber: `ORD-${Date.now()}`,
                userId: userId ?? null,
                addressId: addressId ?? null,
                guestName,
                guestEmail,
                guestPhone,
                shippingAddress: shippingAddress ?? null,
                subtotal,
                tax,
                shipping,
                total,
                paymentMethod,
                items: {
                    create: cart.items.map((item) => ({
                        productId: item.productId,
                        variantId: item.variantId,
                        productName: item.product.name,
                        variantName: item.variant?.name,
                        price: item.price,
                        quantity: item.quantity,
                    })),
                },
            },
            include: { items: true },
        });
        // 3. Clear Cart
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        return order;
    });
};
exports.createOrder = createOrder;
const getOrders = async (userId) => {
    if (userId) {
        return prisma_1.prisma.order.findMany({
            where: { userId },
            include: { items: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    return prisma_1.prisma.order.findMany({
        include: { items: true, user: true },
        orderBy: { createdAt: 'desc' },
    });
};
exports.getOrders = getOrders;
const getOrderById = async (id, userId) => {
    const order = await prisma_1.prisma.order.findUnique({
        where: { id },
        include: { items: true, address: true },
    });
    if (!order)
        throw new AppError_1.AppError(404, 'Order not found');
    if (userId && order.userId !== userId)
        throw new AppError_1.AppError(403, 'Forbidden');
    return order;
};
exports.getOrderById = getOrderById;
const updateOrderStatus = async (id, status) => {
    return prisma_1.prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
        if (!order)
            throw new AppError_1.AppError(404, 'Order not found');
        // If cancelling, release stock
        if ((status === 'CANCELLED' || status === 'RETURNED') && (order.status !== 'CANCELLED' && order.status !== 'RETURNED')) {
            await inventoryService.releaseStock(order.items, tx);
        }
        return tx.order.update({
            where: { id },
            data: { status },
        });
    });
};
exports.updateOrderStatus = updateOrderStatus;
