import { Request, Response } from 'express';
import { catchAsync } from '../../core/utils/catchAsync';
import * as categoryService from './category.service';

export const createCategory = catchAsync(async (req: Request, res: Response) => {
    const category = await categoryService.createCategory(req.body);
    res.status(201).json({ success: true, data: category });
});

export const getCategories = catchAsync(async (_req: Request, res: Response) => {
    const categories = await categoryService.getCategories();
    res.status(200).json({ success: true, data: categories });
});

export const getCategory = catchAsync(async (req: Request, res: Response) => {
    const category = await categoryService.getCategoryById(req.params.id);
    res.status(200).json({ success: true, data: category });
});

export const updateCategory = catchAsync(async (req: Request, res: Response) => {
    const category = await categoryService.updateCategory(req.params.id, req.body);
    res.status(200).json({ success: true, data: category });
});

export const deleteCategory = catchAsync(async (req: Request, res: Response) => {
    await categoryService.deleteCategory(req.params.id);
    res.status(204).send();
});
