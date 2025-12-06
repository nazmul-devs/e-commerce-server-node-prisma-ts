import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { createProductSchema, updateProductSchema } from './product.schema';
import * as productController from './product.controller';

const router = Router();

router.route('/')
    .post(validate(createProductSchema), productController.createProduct)
    .get(productController.getProducts);

router.route('/:id')
    .get(productController.getProduct)
    .patch(validate(updateProductSchema), productController.updateProduct)
    .delete(productController.deleteProduct);

export default router;
