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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProduct = exports.updateProduct = exports.getProduct = exports.getProducts = exports.createProduct = void 0;
const catchAsync_1 = require("../../core/utils/catchAsync");
const productService = __importStar(require("./product.service"));
const redis_1 = __importDefault(require("../../core/redis"));
const CACHE_TTL = 300; // 5 minutes
exports.createProduct = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const product = await productService.createProduct(req.body);
    await redis_1.default.del('products:all'); // Invalidate list cache
    res.status(201).json({ success: true, data: product });
});
exports.getProducts = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const cacheKey = `products:all:${JSON.stringify(req.query)}`;
    // Try fetch from cache
    const cachedData = await redis_1.default.get(cacheKey);
    if (cachedData) {
        return res.status(200).json({ success: true, data: JSON.parse(cachedData), source: 'cache' });
    }
    const products = await productService.getProducts(req.query);
    // Save to cache
    await redis_1.default.setex(cacheKey, CACHE_TTL, JSON.stringify(products));
    res.status(200).json({ success: true, data: products });
});
exports.getProduct = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    const cacheKey = `product:${id}`;
    const cachedData = await redis_1.default.get(cacheKey);
    if (cachedData) {
        return res.status(200).json({ success: true, data: JSON.parse(cachedData), source: 'cache' });
    }
    const product = await productService.getProductById(id);
    await redis_1.default.setex(cacheKey, CACHE_TTL, JSON.stringify(product));
    res.status(200).json({ success: true, data: product });
});
exports.updateProduct = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    const product = await productService.updateProduct(id, req.body);
    // Invalidate caches
    await redis_1.default.del(`product:${id}`);
    await redis_1.default.del('products:all'); // Simple invalidation strategy
    res.status(200).json({ success: true, data: product });
});
exports.deleteProduct = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const { id } = req.params;
    await productService.deleteProduct(id);
    await redis_1.default.del(`product:${id}`);
    await redis_1.default.del('products:all');
    res.status(204).send();
});
