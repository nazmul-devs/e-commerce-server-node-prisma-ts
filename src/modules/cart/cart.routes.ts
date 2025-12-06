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

/**
 * @swagger
 * tags:
 *   name: Cart
 *   description: Cart management (Supports Guest/Auth)
 */

/**
 * @swagger
 * /api/v1/cart:
 *   get:
 *     summary: Get current cart
 *     tags: [Cart]
 *     responses:
 *       200:
 *         description: Cart details
 *   post:
 *     summary: Add item to cart
 *     tags: [Cart]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: string
 *               variantId:
 *                 type: string
 *               quantity:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Item added to cart
 *   delete:
 *     summary: Clear cart
 *     tags: [Cart]
 *     responses:
 *       200:
 *         description: Cart cleared
 */
router.get('/', cartController.getCart);
router.post('/', validate(addToCartSchema), cartController.addToCart);
router.delete('/', cartController.clearCart);

/**
 * @swagger
 * /api/v1/cart/{itemId}:
 *   patch:
 *     summary: Update cart item quantity
 *     tags: [Cart]
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *             properties:
 *               quantity:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Cart item updated
 *   delete:
 *     summary: Remove item from cart
 *     tags: [Cart]
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item removed
 */
router.patch('/:itemId', validate(updateCartItemSchema), cartController.updateCartItem);
router.delete('/:itemId', cartController.removeFromCart);

export default router;
