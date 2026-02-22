/**
 * auth.js — JWT Authentication Middleware
 * Verifies the Bearer token from the Authorization header.
 * On success, attaches the decoded user payload to req.user.
 */

const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  // Get the Authorization header
  const authHeader = req.headers.authorization;

  // Expect format: "Bearer <token>"
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided. Access denied.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify the token with our secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

module.exports = auth;
