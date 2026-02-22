/**
 * orderController.js — Order creation and management
 * Orders are created from the user's current cart.
 */

const pool = require('../config/db');

// ── Create order from cart ─────────────────────────────────
// POST /api/orders
const createOrder = async (req, res) => {
  const { shipping_address, coupon_code } = req.body;
  const userId = req.user.id;

  if (!shipping_address) {
    return res.status(400).json({ error: 'Shipping address is required.' });
  }

  try {
    // Get all cart items for this user with product prices
    const cartResult = await pool.query(
      `SELECT c.product_id, c.quantity, p.price, p.stock, p.name
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1`,
      [userId]
    );

    if (cartResult.rows.length === 0) {
      return res.status(400).json({ error: 'Cart is empty.' });
    }

    // Check stock availability
    for (const item of cartResult.rows) {
      if (item.quantity > item.stock) {
        return res.status(400).json({
          error: `Insufficient stock for "${item.name}". Available: ${item.stock}`,
        });
      }
    }

    // Calculate subtotal
    let subtotal = cartResult.rows.reduce(
      (sum, item) => sum + parseFloat(item.price) * item.quantity, 0
    );

    // Apply coupon if provided
    let discountAmount = 0;
    if (coupon_code) {
      const couponResult = await pool.query(
        `SELECT * FROM coupons
         WHERE code = $1 AND (expiry_date IS NULL OR expiry_date >= CURRENT_DATE)`,
        [coupon_code.toUpperCase()]
      );
      if (couponResult.rows[0]) {
        discountAmount = (subtotal * couponResult.rows[0].discount_percent) / 100;
      }
    }

    const total = Math.max(0, subtotal - discountAmount);

    // Insert the order
    const orderResult = await pool.query(
      `INSERT INTO orders (user_id, total, shipping_address, coupon_code, discount_amount)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, total.toFixed(2), shipping_address, coupon_code || null, discountAmount.toFixed(2)]
    );
    const order = orderResult.rows[0];

    // Insert order items and reduce stock
    for (const item of cartResult.rows) {
      await pool.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [order.id, item.product_id, item.quantity, item.price]
      );
      // Reduce stock
      await pool.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    // Clear the user's cart after successful order
    await pool.query('DELETE FROM cart WHERE user_id = $1', [userId]);

    res.status(201).json({ ...order, items: cartResult.rows });
  } catch (err) {
    console.error('Create order error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Get orders for logged-in user ──────────────────────────
// GET /api/orders/my
const getMyOrders = async (req, res) => {
  try {
    const ordersResult = await pool.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    // Fetch items for each order
    const orders = await Promise.all(
      ordersResult.rows.map(async (order) => {
        const itemsResult = await pool.query(
          `SELECT oi.*, p.name, p.image_url
           FROM order_items oi
           JOIN products p ON oi.product_id = p.id
           WHERE oi.order_id = $1`,
          [order.id]
        );
        return { ...order, items: itemsResult.rows };
      })
    );

    res.json(orders);
  } catch (err) {
    console.error('Get orders error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Get all orders (admin) ─────────────────────────────────
// GET /api/orders
const getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, u.name AS user_name, u.email AS user_email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Update order status (admin) ────────────────────────────
// PUT /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['processing', 'shipped', 'delivered', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const result = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Order not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

// ── Get dashboard stats (admin) ────────────────────────────
// GET /api/orders/stats
const getDashboardStats = async (req, res) => {
  try {
    const [totalOrders, totalRevenue, totalUsers, totalProducts] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM orders'),
      pool.query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'cancelled'"),
      pool.query("SELECT COUNT(*) FROM users WHERE role = 'user'"),
      pool.query('SELECT COUNT(*) FROM products'),
    ]);

    // Recent 5 orders
    const recentOrders = await pool.query(
      `SELECT o.id, o.total, o.status, o.created_at, u.name AS user_name
       FROM orders o JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 5`
    );

    res.json({
      total_orders:   parseInt(totalOrders.rows[0].count),
      total_revenue:  parseFloat(totalRevenue.rows[0].coalesce),
      total_users:    parseInt(totalUsers.rows[0].count),
      total_products: parseInt(totalProducts.rows[0].count),
      recent_orders:  recentOrders.rows,
    });
  } catch (err) {
    console.error('Stats error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus, getDashboardStats };
