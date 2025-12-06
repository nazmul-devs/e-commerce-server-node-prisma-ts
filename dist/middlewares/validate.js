"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const AppError_1 = require("../core/errors/AppError");
const validate = (schema) => (req, res, next) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            const messages = error.errors.map((err) => `${err.path.join('.')}: ${err.message}`).join(', ');
            next(new AppError_1.AppError(400, messages));
        }
        else {
            next(error);
        }
    }
};
exports.validate = validate;
