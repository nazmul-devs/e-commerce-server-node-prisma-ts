import { Request, Response } from 'express';
import { catchAsync } from '../../core/utils/catchAsync';
import * as productService from './product.service';

export const createProduct = catchAsync(async (req: Request, res: Response) => {
    const product = await productService.createProduct(req.body);
    res.status(201).json({ success: true, data: product });
});

export const getProducts = catchAsync(async (req: Request, res: Response) => {
    const products = await productService.getProducts(req.query);
    res.status(200).json({ success: true, data: products });
});

export const getProduct = catchAsync(async (req: Request, res: Response) => {
    const product = await productService.getProductById(req.params.id);
    res.status(200).json({ success: true, data: product });
});

export const updateProduct = catchAsync(async (req: Request, res: Response) => {
    const product = await productService.updateProduct(req.params.id, req.body);
    res.status(200).json({ success: true, data: product });
});

export const deleteProduct = catchAsync(async (req: Request, res: Response) => {
    await productService.deleteProduct(req.params.id);
    res.status(204).send();
});
