import { BaseRoutes } from '../../core/base/BaseRoutes';
import { categoryController } from './category.controller';
import { validate } from '../../middlewares/validate';
import { createCategorySchema, updateCategorySchema } from './category.schema';

class CategoryRoutes extends BaseRoutes {
    constructor() {
        super(categoryController);
    }

    protected initializeRoutes(): void {
        /**
         * @swagger
         * tags:
         *   name: Categories
         *   description: Category management
         */

        this.router.route('/')
            .post(validate(createCategorySchema), this.controller.create)
            .get(this.controller.getAll);

        this.router.route('/:id')
            .get(this.controller.getById)
            .patch(validate(updateCategorySchema), this.controller.update)
            .delete(this.controller.delete);
    }
}

export default new CategoryRoutes().router;
