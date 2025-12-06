import { prisma } from '../../core/prisma';
import { AppError } from '../../core/errors/AppError';
import { getCart } from '../cart/cart.service';
import * as inventoryService from '../inventory/inventory.service';
import { Prisma } from '@prisma/client';

export const createOrder = async (userId: string | undefined, sessionId: string | undefined, input: any) => {
    const { addressId, shippingAddress, guestName, guestEmail, guestPhone, paymentMethod } = input;

    const cart = await getCart(userId, sessionId);
    if (!cart || cart.items.length === 0) {
        throw new AppError(400, 'Cart is empty');
    }

    // Validate Stock
    await inventoryService.checkStock(cart.items);

    // Calculate generic shipping/tax (Mock logic)
    const subtotal = Number(cart.cartTotal);
    const shipping = 50;
    const tax = subtotal * 0.05;
    const total = subtotal + shipping + tax;

    // Transaction
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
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
                    create: cart.items.map((item: any) => ({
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

export const getOrders = async (userId?: string) => {
    if (userId) {
        return prisma.order.findMany({
            where: { userId },
            include: { items: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    return prisma.order.findMany({
        include: { items: true, user: true },
        orderBy: { createdAt: 'desc' },
    });
};

export const getOrderById = async (id: string, userId?: string) => {
    const order = await prisma.order.findUnique({
        where: { id },
        include: { items: true, address: true },
    });

    if (!order) throw new AppError(404, 'Order not found');
    if (userId && order.userId !== userId) throw new AppError(403, 'Forbidden');

    return order;
};

export const updateOrderStatus = async (id: string, status: any) => {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
        if (!order) throw new AppError(404, 'Order not found');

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
