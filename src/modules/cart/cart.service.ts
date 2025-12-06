import { prisma } from '../../core/prisma';
import { AppError } from '../../core/errors/AppError';

// Helper to get or create cart
export const getCart = async (userId?: string, sessionId?: string) => {
    if (!userId && !sessionId) throw new AppError(400, 'User ID or Session ID required');

    let cart: any = await prisma.cart.findFirst({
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
        cart = await prisma.cart.create({
            data: {
                userId,
                sessionId,
            },
            include: { items: { include: { product: true, variant: true } } },
        });
    }

    // Calculate totals
    const items = cart.items.map((item: any) => {
        const price = item.variant?.price ?? item.product.discountPrice ?? item.product.price;
        const total = Number(price) * item.quantity;
        return { ...item, price, total };
    });

    const cartTotal = items.reduce((sum: number, item: any) => sum + item.total, 0);

    return { ...cart, items, cartTotal };
};

export const addToCart = async (userId: string | undefined, sessionId: string | undefined, input: { productId: string; variantId?: string; quantity: number }) => {
    const { productId, variantId, quantity } = input;

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new AppError(404, 'Product not found');

    if (variantId) {
        const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
        if (!variant) throw new AppError(404, 'Variant not found');
    }

    let cart = await prisma.cart.findFirst({
        where: userId ? { userId } : { sessionId },
    });

    if (!cart) {
        cart = await prisma.cart.create({
            data: { userId, sessionId },
        });
    }

    const existingItem = await prisma.cartItem.findFirst({
        where: {
            cartId: cart.id,
            productId,
            variantId: variantId ?? null,
        },
    });

    if (existingItem) {
        await prisma.cartItem.update({
            where: { id: existingItem.id },
            data: { quantity: existingItem.quantity + quantity },
        });
    } else {
        await prisma.cartItem.create({
            data: {
                cartId: cart.id,
                productId,
                variantId,
                quantity,
            },
        });
    }

    return getCart(userId, sessionId);
};

export const updateCartItem = async (userId: string | undefined, sessionId: string | undefined, itemId: string, quantity: number) => {
    const cart = await getCart(userId, sessionId);

    const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
    if (!item || item.cartId !== cart.id) throw new AppError(404, 'Item not found in cart');

    await prisma.cartItem.update({
        where: { id: itemId },
        data: { quantity },
    });

    return getCart(userId, sessionId);
};

export const removeFromCart = async (userId: string | undefined, sessionId: string | undefined, itemId: string) => {
    const cart = await getCart(userId, sessionId);

    const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
    if (!item || item.cartId !== cart.id) throw new AppError(404, 'Item not found');

    await prisma.cartItem.delete({ where: { id: itemId } });

    return getCart(userId, sessionId);
};

export const clearCart = async (userId: string | undefined, sessionId: string | undefined) => {
    const cart = await prisma.cart.findFirst({ where: userId ? { userId } : { sessionId } });
    if (cart) {
        await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
    return { success: true };
};
