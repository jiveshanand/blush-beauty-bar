/**
 * uploads.js — Multer image upload route
 * POST /api/uploads — upload a single product image (admin only)
 * Returns: { image_url: "filename.jpg" }
 *
 * Images are saved to: backend/uploads/products/
 * And served at: http://localhost:5000/uploads/products/<filename>
 */

const router  = require('express').Router();
const multer  = require('multer');
const path    = require('path');
const auth    = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

// Configure storage: save to uploads/products/ with a timestamped filename
const storage = multer.diskStorage({
  destination: './uploads/products/',
  filename: (req, file, cb) => {
    const ext      = path.extname(file.originalname).toLowerCase();
    const filename = `${Date.now()}-${file.fieldname}${ext}`;
    cb(null, filename);
  },
});

// Only accept image files
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const isValid      = allowedTypes.test(path.extname(file.originalname).toLowerCase())
                    && allowedTypes.test(file.mimetype.split('/')[1]);
  if (isValid) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, and WebP images are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

// Upload endpoint — admin only
router.post('/', auth, isAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  // Return just the filename; frontend constructs the full URL
  res.json({ image_url: req.file.filename });
});

// Handle multer errors
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  if (err) {
    return res.status(400).json({ error: err.message });
  }
  next();
});

module.exports = router;
