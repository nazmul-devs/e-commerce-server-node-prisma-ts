"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = exports.getOrder = exports.getOrders = exports.createOrder = void 0;
const catchAsync_1 = require("../../core/utils/catchAsync");
const orderService = __importStar(require("./order.service"));
const getContext = (req) => {
    const userId = req.user?.userId; // Fixed: JwtUser usually has userId
    const sessionId = req.headers['x-session-id'];
    return { userId, sessionId };
};
exports.createOrder = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId, sessionId } = getContext(req);
    const order = await orderService.createOrder(userId, sessionId, req.body);
    res.status(201).json({ success: true, data: order });
});
exports.getOrders = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId } = getContext(req);
    const orders = await orderService.getOrders(userId); // If userId undefined, returns all (admin logic simplified)
    res.status(200).json({ success: true, data: orders });
});
exports.getOrder = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId } = getContext(req);
    const order = await orderService.getOrderById(req.params.id, userId);
    res.status(200).json({ success: true, data: order });
});
exports.updateOrderStatus = (0, catchAsync_1.catchAsync)(async (req, res) => {
    // Admin only - requires middleware
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
    res.status(200).json({ success: true, data: order });
});
