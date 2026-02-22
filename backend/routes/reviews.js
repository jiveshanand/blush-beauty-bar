/**
 * reviews.js routes
 * GET    /api/reviews/:productId — get reviews for a product (public)
 * POST   /api/reviews/:productId — create/update review (auth required)
 * DELETE /api/reviews/:productId — delete own review (auth required)
 */

const router = require('express').Router();
const auth   = require('../middleware/auth');
const { getProductReviews, createReview, deleteReview } = require('../controllers/reviewController');

router.get('/:productId',    getProductReviews);
router.post('/:productId',   auth, createReview);
router.delete('/:productId', auth, deleteReview);

module.exports = router;
