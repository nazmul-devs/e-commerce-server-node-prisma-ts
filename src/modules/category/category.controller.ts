import { CategoryService, categoryService } from './category.service';
import { BaseController } from '../../core/base/BaseController';

export class CategoryController extends BaseController<CategoryService> {
    constructor() {
        super(categoryService);
    }
}

export const categoryController = new CategoryController();
