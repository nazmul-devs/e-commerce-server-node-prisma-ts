import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { createCategorySchema, updateCategorySchema } from './category.schema';
import * as categoryController from './category.controller';
// import { protect, restrictTo } from '../../middlewares/auth'; // TODO: Implement auth middleware

const router = Router();

router.route('/')
    .post(validate(createCategorySchema), categoryController.createCategory)
    .get(categoryController.getCategories);

router.route('/:id')
    .get(categoryController.getCategory)
    .patch(validate(updateCategorySchema), categoryController.updateCategory)
    .delete(categoryController.deleteCategory);

export default router;
