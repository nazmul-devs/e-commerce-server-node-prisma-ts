import { Request, Response } from 'express';
import { catchAsync } from '../../core/utils/catchAsync';
import * as reviewService from './review.service';
import { AppError } from '../../core/errors/AppError';

export const createReview = catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) throw new AppError(401, 'Unauthorized');

    const review = await reviewService.createReview(userId, req.body);
    res.status(201).json({ success: true, data: review });
});

export const getReviews = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.query;
    const reviews = await reviewService.getReviews(productId as string);
    res.status(200).json({ success: true, data: reviews });
});

export const updateReview = catchAsync(async (req: Request, res: Response) => {
    const review = await reviewService.updateReview(req.params.id, req.body);
    res.status(200).json({ success: true, data: review });
});

export const deleteReview = catchAsync(async (req: Request, res: Response) => {
    await reviewService.deleteReview(req.params.id);
    res.status(204).send();
});
