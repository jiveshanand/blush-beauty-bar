/**
 * productController.js — Product CRUD operations
 * Read operations are public; write operations require admin role.
 */

const pool = require('../config/db');

// ── Get all products ───────────────────────────────────────
// GET /api/products
// Supports query params: search, category_id, min_price, max_price, sort
const getAllProducts = async (req, res) => {
  try {
    const { search, category_id, min_price, max_price, sort } = req.query;

    // Start building the query dynamically
    let query  = `
      SELECT p.*, c.name AS category_name,
             COALESCE(AVG(r.rating), 0) AS avg_rating,
             COUNT(DISTINCT r.id) AS review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON r.product_id = p.id
      WHERE 1=1
    `;
    const params = [];
    let idx = 1;

    if (search) {
      query += ` AND (LOWER(p.name) LIKE $${idx} OR LOWER(p.description) LIKE $${idx})`;
      params.push(`%${search.toLowerCase()}%`);
      idx++;
    }
    if (category_id) {
      query += ` AND p.category_id = $${idx}`;
      params.push(category_id);
      idx++;
    }
    if (min_price) {
      query += ` AND p.price >= $${idx}`;
      params.push(min_price);
      idx++;
    }
    if (max_price) {
      query += ` AND p.price <= $${idx}`;
      params.push(max_price);
      idx++;
    }

    query += ' GROUP BY p.id, c.name';

    // Sorting
    const sortOptions = {
      price_asc:   'p.price ASC',
      price_desc:  'p.price DESC',
      newest:      'p.created_at DESC',
      rating:      'avg_rating DESC',
    };
    query += ` ORDER BY ${sortOptions[sort] || 'p.created_at DESC'}`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Get products error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Get single product ─────────────────────────────────────
// GET /api/products/:id
const getProduct = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, c.name AS category_name,
              COALESCE(AVG(r.rating), 0) AS avg_rating,
              COUNT(DISTINCT r.id) AS review_count
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN reviews r ON r.product_id = p.id
       WHERE p.id = $1
       GROUP BY p.id, c.name`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Product not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Create product (admin) ─────────────────────────────────
// POST /api/products
const createProduct = async (req, res) => {
  const { name, category_id, price, stock, description, ingredients, image_url } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: 'Name and price are required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO products (name, category_id, price, stock, description, ingredients, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, category_id || null, price, stock || 0, description, ingredients, image_url]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create product error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Update product (admin) ─────────────────────────────────
// PUT /api/products/:id
const updateProduct = async (req, res) => {
  const { name, category_id, price, stock, description, ingredients, image_url } = req.body;

  try {
    const result = await pool.query(
      `UPDATE products
       SET name=$1, category_id=$2, price=$3, stock=$4,
           description=$5, ingredients=$6, image_url=$7
       WHERE id=$8
       RETURNING *`,
      [name, category_id || null, price, stock, description, ingredients, image_url, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Product not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update product error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Delete product (admin) ─────────────────────────────────
// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM products WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Product not found.' });
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('Delete product error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { getAllProducts, getProduct, createProduct, updateProduct, deleteProduct };
