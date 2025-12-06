import { Request, Response } from 'express';
import { catchAsync } from '../../core/utils/catchAsync';
import * as productService from './product.service';
import redis from '../../core/redis';

const CACHE_TTL = 300; // 5 minutes

export const createProduct = catchAsync(async (req: Request, res: Response) => {
    const product = await productService.createProduct(req.body);
    await redis.del('products:all'); // Invalidate list cache
    res.status(201).json({ success: true, data: product });
});

export const getProducts = catchAsync(async (req: Request, res: Response) => {
    const cacheKey = `products:all:${JSON.stringify(req.query)}`;

    // Try fetch from cache
    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
        return res.status(200).json({ success: true, data: JSON.parse(cachedData), source: 'cache' });
    }

    const products = await productService.getProducts(req.query);

    // Save to cache
    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(products));

    res.status(200).json({ success: true, data: products });
});

export const getProduct = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const cacheKey = `product:${id}`;

    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
        return res.status(200).json({ success: true, data: JSON.parse(cachedData), source: 'cache' });
    }

    const product = await productService.getProductById(id);

    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(product));

    res.status(200).json({ success: true, data: product });
});

export const updateProduct = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const product = await productService.updateProduct(id, req.body);

    // Invalidate caches
    await redis.del(`product:${id}`);
    await redis.del('products:all'); // Simple invalidation strategy

    res.status(200).json({ success: true, data: product });
});

export const deleteProduct = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    await productService.deleteProduct(id);

    await redis.del(`product:${id}`);
    await redis.del('products:all');

    res.status(204).send();
});
