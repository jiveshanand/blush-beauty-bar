/**
 * reviewController.js — Product reviews and ratings
 * Users can leave one review per product.
 */

const pool = require('../config/db');

// ── Get reviews for a product ──────────────────────────────
// GET /api/reviews/:productId
const getProductReviews = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name AS user_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC`,
      [req.params.productId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Create or update a review ──────────────────────────────
// POST /api/reviews/:productId
const createReview = async (req, res) => {
  const { rating, comment } = req.body;
  const userId    = req.user.id;
  const productId = req.params.productId;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }

  try {
    // Check if user already reviewed this product
    const existing = await pool.query(
      'SELECT id FROM reviews WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );

    let result;
    if (existing.rows.length > 0) {
      // Update existing review
      result = await pool.query(
        'UPDATE reviews SET rating=$1, comment=$2 WHERE user_id=$3 AND product_id=$4 RETURNING *',
        [rating, comment, userId, productId]
      );
    } else {
      // Create new review
      result = await pool.query(
        'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
        [userId, productId, rating, comment]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Review error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Delete a review ────────────────────────────────────────
// DELETE /api/reviews/:productId  (user deletes own review)
const deleteReview = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM reviews WHERE user_id = $1 AND product_id = $2 RETURNING id',
      [req.user.id, req.params.productId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Review not found.' });
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { getProductReviews, createReview, deleteReview };
