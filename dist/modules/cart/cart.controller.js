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
exports.clearCart = exports.removeFromCart = exports.updateCartItem = exports.addToCart = exports.getCart = void 0;
const catchAsync_1 = require("../../core/utils/catchAsync");
const cartService = __importStar(require("./cart.service"));
const getContext = (req) => {
    // Assume auth middleware populates req.user
    // And/Or client sends x-session-id header
    const userId = req.user?.id;
    const sessionId = req.headers['x-session-id'];
    return { userId, sessionId };
};
exports.getCart = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId, sessionId } = getContext(req);
    const cart = await cartService.getCart(userId, sessionId);
    res.status(200).json({ success: true, data: cart });
});
exports.addToCart = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId, sessionId } = getContext(req);
    const cart = await cartService.addToCart(userId, sessionId, req.body);
    res.status(200).json({ success: true, data: cart });
});
exports.updateCartItem = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId, sessionId } = getContext(req);
    const cart = await cartService.updateCartItem(userId, sessionId, req.params.itemId, req.body.quantity);
    res.status(200).json({ success: true, data: cart });
});
exports.removeFromCart = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId, sessionId } = getContext(req);
    const cart = await cartService.removeFromCart(userId, sessionId, req.params.itemId);
    res.status(200).json({ success: true, data: cart });
});
exports.clearCart = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { userId, sessionId } = getContext(req);
    await cartService.clearCart(userId, sessionId);
    res.status(200).json({ success: true });
});
