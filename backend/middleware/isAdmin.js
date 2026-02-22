/**
 * isAdmin.js — Admin Role Guard Middleware
 * Must be used AFTER the auth middleware (requires req.user to be set).
 * Returns 403 Forbidden if the user is not an admin.
 */

const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admins only.' });
  }
  next();
};

module.exports = isAdmin;
