import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { createCouponSchema } from './coupon.schema';
import * as couponController from './coupon.controller';

const router = Router();

// Admin only ideally
router.post('/', validate(createCouponSchema), couponController.createCoupon);
router.get('/', couponController.getCoupons);
router.post('/validate', couponController.validateCoupon); // Public check

export default router;
