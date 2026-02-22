/**
 * coupons.js routes
 * POST /api/coupons/validate  — validate coupon code (auth required)
 * GET  /api/coupons           — list all coupons (admin)
 * POST /api/coupons           — create coupon (admin)
 * DELETE /api/coupons/:id     — delete coupon (admin)
 */

const router  = require('express').Router();
const auth    = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const pool    = require('../config/db');

// Validate a coupon code (user action during checkout)
router.post('/validate', auth, async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: 'Coupon code is required.' });

  try {
    const result = await pool.query(
      `SELECT * FROM coupons
       WHERE code = $1 AND (expiry_date IS NULL OR expiry_date >= CURRENT_DATE)`,
      [code.toUpperCase()]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ error: 'Invalid or expired coupon code.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// List all coupons (admin)
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM coupons ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Create coupon (admin)
router.post('/', auth, isAdmin, async (req, res) => {
  const { code, discount_percent, expiry_date } = req.body;
  if (!code || !discount_percent) {
    return res.status(400).json({ error: 'Code and discount_percent are required.' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO coupons (code, discount_percent, expiry_date) VALUES ($1, $2, $3) RETURNING *',
      [code.toUpperCase(), discount_percent, expiry_date || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') { // Unique violation
      return res.status(409).json({ error: 'Coupon code already exists.' });
    }
    res.status(500).json({ error: 'Server error.' });
  }
});

// Delete coupon (admin)
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM coupons WHERE id = $1', [req.params.id]);
    res.json({ message: 'Coupon deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
