"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const BaseRoutes_1 = require("../../core/base/BaseRoutes");
const category_controller_1 = require("./category.controller");
const validate_1 = require("../../middlewares/validate");
const category_schema_1 = require("./category.schema");
class CategoryRoutes extends BaseRoutes_1.BaseRoutes {
    constructor() {
        super(category_controller_1.categoryController);
    }
    initializeRoutes() {
        /**
         * @swagger
         * tags:
         *   name: Categories
         *   description: Category management
         */
        this.router.route('/')
            .post((0, validate_1.validate)(category_schema_1.createCategorySchema), this.controller.create)
            .get(this.controller.getAll);
        this.router.route('/:id')
            .get(this.controller.getById)
            .patch((0, validate_1.validate)(category_schema_1.updateCategorySchema), this.controller.update)
            .delete(this.controller.delete);
    }
}
exports.default = new CategoryRoutes().router;
