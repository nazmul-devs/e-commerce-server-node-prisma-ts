import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { createCouponSchema } from './coupon.schema';
import * as couponController from './coupon.controller';

const router = Router();

// Admin only ideally
/**
 * @swagger
 * tags:
 *   name: Coupons
 *   description: Coupon management
 */

/**
 * @swagger
 * /api/v1/coupons:
 *   post:
 *     summary: Create a coupon (Admin)
 *     tags: [Coupons]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - discountType
 *               - discountValue
 *             properties:
 *               code:
 *                 type: string
 *               discountType:
 *                 type: string
 *                 enum: [PERCENTAGE, FIXED]
 *               discountValue:
 *                 type: number
 *               expiryDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Coupon created
 *   get:
 *     summary: List all coupons (Admin)
 *     tags: [Coupons]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of coupons
 */
router.post('/', validate(createCouponSchema), couponController.createCoupon);
router.get('/', couponController.getCoupons);

/**
 * @swagger
 * /api/v1/coupons/validate:
 *   post:
 *     summary: Validate a coupon code
 *     tags: [Coupons]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - cartTotal
 *             properties:
 *               code:
 *                 type: string
 *               cartTotal:
 *                 type: number
 *     responses:
 *       200:
 *         description: Coupon is valid, returns discount
 *       400:
 *         description: Invalid or expired coupon
 */
router.post('/validate', couponController.validateCoupon); // Public check

export default router;
