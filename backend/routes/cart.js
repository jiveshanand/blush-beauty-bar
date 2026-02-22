/**
 * cart.js routes — all require authentication
 * GET    /api/cart           — get user's cart
 * POST   /api/cart           — add item to cart
 * PUT    /api/cart/:productId — update quantity
 * DELETE /api/cart/:productId — remove item
 * DELETE /api/cart            — clear entire cart
 */

const router = require('express').Router();
const auth   = require('../middleware/auth');
const pool   = require('../config/db');

// All cart routes require login
router.use(auth);

// Get cart for current user (with product details)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.quantity, p.id AS product_id, p.name, p.price, p.image_url, p.stock
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Add item to cart (or update quantity if already exists)
router.post('/', async (req, res) => {
  const { product_id, quantity = 1 } = req.body;
  if (!product_id) return res.status(400).json({ error: 'product_id is required.' });

  try {
    // Check stock
    const product = await pool.query('SELECT stock FROM products WHERE id = $1', [product_id]);
    if (!product.rows[0]) return res.status(404).json({ error: 'Product not found.' });
    if (product.rows[0].stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock.' });
    }

    // Use INSERT ... ON CONFLICT to upsert
    const result = await pool.query(
      `INSERT INTO cart (user_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = cart.quantity + EXCLUDED.quantity
       RETURNING *`,
      [req.user.id, product_id, quantity]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Cart add error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// Update item quantity
router.put('/:productId', async (req, res) => {
  const { quantity } = req.body;
  if (!quantity || quantity < 1) {
    return res.status(400).json({ error: 'Quantity must be at least 1.' });
  }

  try {
    const result = await pool.query(
      'UPDATE cart SET quantity=$1 WHERE user_id=$2 AND product_id=$3 RETURNING *',
      [quantity, req.user.id, req.params.productId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Cart item not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Remove single item from cart
router.delete('/:productId', async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM cart WHERE user_id = $1 AND product_id = $2',
      [req.user.id, req.params.productId]
    );
    res.json({ message: 'Item removed from cart.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Clear entire cart
router.delete('/', async (req, res) => {
  try {
    await pool.query('DELETE FROM cart WHERE user_id = $1', [req.user.id]);
    res.json({ message: 'Cart cleared.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
