import { Router, Request, Response } from 'express';
import { catchAsync } from '../../core/utils/catchAsync';

const router = Router();

// Mock Payment Service
const initiatePayment = async (amount: number, currency: string = 'USD') => {
    return {
        transactionId: `TXN-${Date.now()}`,
        status: 'PENDING',
        url: 'https://sandbox.payment-gateway.com/pay',
    };
};

const mockController = {
    initiate: catchAsync(async (req: Request, res: Response) => {
        const { amount } = req.body;
        const result = await initiatePayment(amount);
        res.status(200).json({ success: true, data: result });
    }),
    webhook: catchAsync(async (req: Request, res: Response) => {
        // Handle webhook
        res.status(200).send('OK');
    }),
};

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Payment processing
 */

/**
 * @swagger
 * /api/v1/payments/initiate:
 *   post:
 *     summary: Initiate a payment
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *             properties:
 *               amount:
 *                 type: number
 *               currency:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment initiated
 */
router.post('/initiate', mockController.initiate);

/**
 * @swagger
 * /api/v1/payments/webhook:
 *   post:
 *     summary: Payment gateway webhook
 *     tags: [Payments]
 *     responses:
 *       200:
 *         description: Webhook received
 */
router.post('/webhook', mockController.webhook);

export default router;
