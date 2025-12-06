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

router.post('/initiate', mockController.initiate);
router.post('/webhook', mockController.webhook);

export default router;
