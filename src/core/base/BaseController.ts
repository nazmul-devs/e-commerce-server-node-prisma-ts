import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../utils/catchAsync';

export abstract class BaseController<TService> {
    protected service: any; // Using any to avoid complex generic constraints for now, or TService if structure matches

    constructor(service: TService) {
        this.service = service;
    }

    create = catchAsync(async (req: Request, res: Response) => {
        const result = await this.service.create(req.body);
        res.status(201).json({ success: true, data: result });
    });

    getAll = catchAsync(async (req: Request, res: Response) => {
        const result = await this.service.getAll(req.query);
        res.status(200).json({ success: true, data: result });
    });

    getById = catchAsync(async (req: Request, res: Response) => {
        const result = await this.service.getById(req.params.id);
        if (!result) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }
        res.status(200).json({ success: true, data: result });
    });

    update = catchAsync(async (req: Request, res: Response) => {
        const result = await this.service.update(req.params.id, req.body);
        res.status(200).json({ success: true, data: result });
    });

    delete = catchAsync(async (req: Request, res: Response) => {
        await this.service.delete(req.params.id);
        res.status(204).send();
    });
}
