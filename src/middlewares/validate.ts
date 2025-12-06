import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../core/errors/AppError';

export const validate = (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    } catch (error) {
        if (error instanceof ZodError) {
            const messages = error.errors.map((err) => `${err.path.join('.')}: ${err.message}`).join(', ');
            next(new AppError(400, messages));
        } else {
            next(error);
        }
    }
};
