import { Router } from 'express';
import { validate } from '../../middlewares/validate';
import { createReviewSchema, updateReviewSchema } from './review.schema';
import * as reviewController from './review.controller';
import { verifyAccessToken } from '../../core/utils/jwt';

const auth = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return next(); // Guest might read reviews
    try {
        req.user = verifyAccessToken(token);
    } catch { }
    next();
};

const router = Router();
router.use(auth);

router.post('/', validate(createReviewSchema), reviewController.createReview);
router.get('/', reviewController.getReviews);
router.patch('/:id', validate(updateReviewSchema), reviewController.updateReview);
router.delete('/:id', reviewController.deleteReview);

export default router;
