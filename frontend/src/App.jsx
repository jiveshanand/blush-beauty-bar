/**
 * App.jsx — React Router setup
 *
 * Route structure:
 *   Public:   /, /products, /products/:id, /login, /register
 *   Protected (user): /cart, /wishlist, /checkout, /profile, /orders
 *   Protected (admin): /admin/*
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout
import Navbar  from './components/Navbar';
import Footer  from './components/Footer';

// Public pages
import Home          from './pages/Home';
import Products      from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Login         from './pages/Login';
import Register      from './pages/Register';

// User pages (protected)
import Cart         from './pages/Cart';
import Wishlist     from './pages/Wishlist';
import Checkout     from './pages/Checkout';
import Profile      from './pages/Profile';
import OrderHistory from './pages/OrderHistory';

// Admin pages (protected + admin role)
import Dashboard     from './pages/admin/Dashboard';
import ManageProducts from './pages/admin/ManageProducts';
import ManageOrders   from './pages/admin/ManageOrders';
import ManageUsers    from './pages/admin/ManageUsers';

// ── Protected Route wrapper ────────────────────────────────
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return children;
};

// ── App ────────────────────────────────────────────────────
export default function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public routes */}
          <Route path="/"               element={<Home />} />
          <Route path="/products"       element={<Products />} />
          <Route path="/products/:id"   element={<ProductDetail />} />
          <Route path="/login"          element={<Login />} />
          <Route path="/register"       element={<Register />} />

          {/* Protected user routes */}
          <Route path="/cart"     element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/profile"  element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/orders"   element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />

          {/* Protected admin routes */}
          <Route path="/admin"                element={<ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>} />
          <Route path="/admin/products"       element={<ProtectedRoute adminOnly><ManageProducts /></ProtectedRoute>} />
          <Route path="/admin/orders"         element={<ProtectedRoute adminOnly><ManageOrders /></ProtectedRoute>} />
          <Route path="/admin/users"          element={<ProtectedRoute adminOnly><ManageUsers /></ProtectedRoute>} />

          {/* Catch-all: redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
