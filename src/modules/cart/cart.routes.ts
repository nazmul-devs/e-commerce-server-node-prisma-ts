import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { addToCartSchema, updateCartItemSchema } from './cart.schema';
import * as cartController from './cart.controller';
import { signAccessToken, verifyAccessToken } from '../../core/utils/jwt'; // We need middleware

// Mock middleware for now to extract user if token present
// Ideally move to middlewares/auth.ts
const extractUser = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
        try {
            const decoded = verifyAccessToken(token);
            req.user = decoded; // { userId, role }
        } catch (e) {
            // Ignore invalid token for public cart access, or handle as guest
        }
    }
    next();
};

const router = Router();
router.use(extractUser);

router.get('/', cartController.getCart);
router.post('/', validate(addToCartSchema), cartController.addToCart);
router.delete('/', cartController.clearCart);

router.patch('/:itemId', validate(updateCartItemSchema), cartController.updateCartItem);
router.delete('/:itemId', cartController.removeFromCart);

export default router;
