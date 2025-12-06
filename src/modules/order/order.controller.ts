import { Request, Response } from 'express';
import { catchAsync } from '../../core/utils/catchAsync';
import * as orderService from './order.service';

const getContext = (req: Request) => {
    const userId = (req as any).user?.userId; // Fixed: JwtUser usually has userId
    const sessionId = req.headers['x-session-id'] as string;
    return { userId, sessionId };
};

export const createOrder = catchAsync(async (req: Request, res: Response) => {
    const { userId, sessionId } = getContext(req);
    const order = await orderService.createOrder(userId, sessionId, req.body);
    res.status(201).json({ success: true, data: order });
});

export const getOrders = catchAsync(async (req: Request, res: Response) => {
    const { userId } = getContext(req);
    const orders = await orderService.getOrders(userId); // If userId undefined, returns all (admin logic simplified)
    res.status(200).json({ success: true, data: orders });
});

export const getOrder = catchAsync(async (req: Request, res: Response) => {
    const { userId } = getContext(req);
    const order = await orderService.getOrderById(req.params.id, userId);
    res.status(200).json({ success: true, data: order });
});

export const updateOrderStatus = catchAsync(async (req: Request, res: Response) => {
    // Admin only - requires middleware
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
    res.status(200).json({ success: true, data: order });
});
