import { Request, Response } from 'express';
import { catchAsync } from '../../core/utils/catchAsync';
import * as cartService from './cart.service';

const getContext = (req: Request) => {
    // Assume auth middleware populates req.user
    // And/Or client sends x-session-id header
    const userId = (req as any).user?.id;
    const sessionId = req.headers['x-session-id'] as string;
    return { userId, sessionId };
}

export const getCart = catchAsync(async (req: Request, res: Response) => {
    const { userId, sessionId } = getContext(req);
    const cart = await cartService.getCart(userId, sessionId);
    res.status(200).json({ success: true, data: cart });
});

export const addToCart = catchAsync(async (req: Request, res: Response) => {
    const { userId, sessionId } = getContext(req);
    const cart = await cartService.addToCart(userId, sessionId, req.body);
    res.status(200).json({ success: true, data: cart });
});

export const updateCartItem = catchAsync(async (req: Request, res: Response) => {
    const { userId, sessionId } = getContext(req);
    const cart = await cartService.updateCartItem(userId, sessionId, req.params.itemId, req.body.quantity);
    res.status(200).json({ success: true, data: cart });
});

export const removeFromCart = catchAsync(async (req: Request, res: Response) => {
    const { userId, sessionId } = getContext(req);
    const cart = await cartService.removeFromCart(userId, sessionId, req.params.itemId);
    res.status(200).json({ success: true, data: cart });
});

export const clearCart = catchAsync(async (req: Request, res: Response) => {
    const { userId, sessionId } = getContext(req);
    await cartService.clearCart(userId, sessionId);
    res.status(200).json({ success: true });
});
