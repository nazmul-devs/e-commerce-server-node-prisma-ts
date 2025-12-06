"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseController = void 0;
const catchAsync_1 = require("../utils/catchAsync");
class BaseController {
    constructor(service) {
        this.create = (0, catchAsync_1.catchAsync)(async (req, res) => {
            const result = await this.service.create(req.body);
            res.status(201).json({ success: true, data: result });
        });
        this.getAll = (0, catchAsync_1.catchAsync)(async (req, res) => {
            const result = await this.service.getAll(req.query);
            res.status(200).json({ success: true, data: result });
        });
        this.getById = (0, catchAsync_1.catchAsync)(async (req, res) => {
            const result = await this.service.getById(req.params.id);
            if (!result) {
                return res.status(404).json({ success: false, message: 'Resource not found' });
            }
            res.status(200).json({ success: true, data: result });
        });
        this.update = (0, catchAsync_1.catchAsync)(async (req, res) => {
            const result = await this.service.update(req.params.id, req.body);
            res.status(200).json({ success: true, data: result });
        });
        this.delete = (0, catchAsync_1.catchAsync)(async (req, res) => {
            await this.service.delete(req.params.id);
            res.status(204).send();
        });
        this.service = service;
    }
}
exports.BaseController = BaseController;
