import { Router } from 'express';

export abstract class BaseRoutes {
    public router: Router;
    protected controller: any;

    constructor(controller: any) {
        this.router = Router();
        this.controller = controller;
        this.initializeRoutes();
    }

    protected abstract initializeRoutes(): void;
}
