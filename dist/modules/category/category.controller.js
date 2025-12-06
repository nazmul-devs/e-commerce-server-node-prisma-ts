"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryController = exports.CategoryController = void 0;
const category_service_1 = require("./category.service");
const BaseController_1 = require("../../core/base/BaseController");
class CategoryController extends BaseController_1.BaseController {
    constructor() {
        super(category_service_1.categoryService);
    }
}
exports.CategoryController = CategoryController;
exports.categoryController = new CategoryController();
