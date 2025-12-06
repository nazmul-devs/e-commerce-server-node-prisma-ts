import { Request, Response } from 'express';
import { catchAsync } from '../../core/utils/catchAsync';
import * as couponService from './coupon.service';

export const createCoupon = catchAsync(async (req: Request, res: Response) => {
    const coupon = await couponService.createCoupon(req.body);
    res.status(201).json({ success: true, data: coupon });
});

export const getCoupons = catchAsync(async (req: Request, res: Response) => {
    const coupons = await couponService.getCoupons();
    res.status(200).json({ success: true, data: coupons });
});

export const validateCoupon = catchAsync(async (req: Request, res: Response) => {
    // This endpoint checks validity for a cart total (passed in body or just code check)
    // For simplicity, we just check generic validity or against a dummy amount
    const { code, amount } = req.body;
    const coupon = await couponService.validateCoupon(code, amount || 10000000);
    res.status(200).json({ success: true, data: coupon });
});
