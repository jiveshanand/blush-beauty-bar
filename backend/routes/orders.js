/**
 * orders.js routes
 * GET  /api/orders/stats      — admin dashboard stats
 * GET  /api/orders/my         — user's own orders
 * POST /api/orders            — create order from cart
 * GET  /api/orders            — all orders (admin)
 * PUT  /api/orders/:id/status — update status (admin)
 */

const router  = require('express').Router();
const auth    = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const {
  createOrder, getMyOrders, getAllOrders, updateOrderStatus, getDashboardStats
} = require('../controllers/orderController');

// Admin stats (must come before :id routes)
router.get('/stats', auth, isAdmin, getDashboardStats);

// User routes
router.post('/',    auth, createOrder);
router.get('/my',   auth, getMyOrders);

// Admin routes
router.get('/',              auth, isAdmin, getAllOrders);
router.put('/:id/status',   auth, isAdmin, updateOrderStatus);

module.exports = router;
