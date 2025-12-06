"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const catchAsync_1 = require("../../core/utils/catchAsync");
const router = (0, express_1.Router)();
// Mock Payment Service
const initiatePayment = async (amount, currency = 'USD') => {
    return {
        transactionId: `TXN-${Date.now()}`,
        status: 'PENDING',
        url: 'https://sandbox.payment-gateway.com/pay',
    };
};
const mockController = {
    initiate: (0, catchAsync_1.catchAsync)(async (req, res) => {
        const { amount } = req.body;
        const result = await initiatePayment(amount);
        res.status(200).json({ success: true, data: result });
    }),
    webhook: (0, catchAsync_1.catchAsync)(async (req, res) => {
        // Handle webhook
        res.status(200).send('OK');
    }),
};
router.post('/initiate', mockController.initiate);
router.post('/webhook', mockController.webhook);
exports.default = router;
