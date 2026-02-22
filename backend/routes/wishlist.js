/**
 * wishlist.js routes — all require authentication
 * GET    /api/wishlist           — get user's wishlist
 * POST   /api/wishlist           — add product to wishlist
 * DELETE /api/wishlist/:productId — remove from wishlist
 */

const router = require('express').Router();
const auth   = require('../middleware/auth');
const pool   = require('../config/db');

router.use(auth);

// Get wishlist with product details
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT w.id, p.id AS product_id, p.name, p.price, p.image_url,
              COALESCE(AVG(r.rating), 0) AS avg_rating
       FROM wishlist w
       JOIN products p ON w.product_id = p.id
       LEFT JOIN reviews r ON r.product_id = p.id
       WHERE w.user_id = $1
       GROUP BY w.id, p.id`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Add to wishlist
router.post('/', async (req, res) => {
  const { product_id } = req.body;
  if (!product_id) return res.status(400).json({ error: 'product_id is required.' });

  try {
    // Use ON CONFLICT DO NOTHING to prevent duplicates
    const result = await pool.query(
      `INSERT INTO wishlist (user_id, product_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, product_id) DO NOTHING
       RETURNING *`,
      [req.user.id, product_id]
    );
    res.status(201).json(result.rows[0] || { message: 'Already in wishlist.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Remove from wishlist
router.delete('/:productId', async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM wishlist WHERE user_id = $1 AND product_id = $2',
      [req.user.id, req.params.productId]
    );
    res.json({ message: 'Removed from wishlist.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
