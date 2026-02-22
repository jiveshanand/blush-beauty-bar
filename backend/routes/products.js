/**
 * products.js routes
 * GET    /api/products        — public (supports ?search=&category_id=&min_price=&max_price=&sort=)
 * GET    /api/products/:id    — public
 * POST   /api/products        — admin only
 * PUT    /api/products/:id    — admin only
 * DELETE /api/products/:id    — admin only
 */

const router    = require('express').Router();
const auth      = require('../middleware/auth');
const isAdmin   = require('../middleware/isAdmin');
const {
  getAllProducts, getProduct, createProduct, updateProduct, deleteProduct
} = require('../controllers/productController');

router.get('/',     getAllProducts);
router.get('/:id',  getProduct);
router.post('/',    auth, isAdmin, createProduct);
router.put('/:id',  auth, isAdmin, updateProduct);
router.delete('/:id', auth, isAdmin, deleteProduct);

module.exports = router;
