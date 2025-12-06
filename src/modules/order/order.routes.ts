import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { createOrderSchema, updateOrderStatusSchema } from './order.schema';
import * as orderController from './order.controller';
import { verifyAccessToken } from '../../core/utils/jwt';

const extractUser = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
        try {
            const decoded = verifyAccessToken(token);
            req.user = decoded;
        } catch (e) {
            // invalid token
        }
    }
    next();
};

const router = Router();
router.use(extractUser);

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/', orderController.getOrders);
router.get('/:id', orderController.getOrder);
router.patch('/:id/status', validate(updateOrderStatusSchema), orderController.updateOrderStatus);

export default router;
