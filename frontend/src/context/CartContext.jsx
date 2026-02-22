/**
 * CartContext.jsx — Shopping cart state management
 *
 * Syncs cart with the backend (PostgreSQL via Express).
 * Cart is per-user and persists in the database.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading,   setLoading]   = useState(false);

  // Fetch cart from backend whenever the user changes
  const fetchCart = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/cart');
      setCartItems(res.data);
    } catch (err) {
      console.error('Failed to fetch cart:', err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // ── Add item to cart ──────────────────────────────────────
  const addToCart = async (productId, quantity = 1) => {
    try {
      await api.post('/cart', { product_id: productId, quantity });
      await fetchCart(); // Refresh cart
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Failed to add to cart.' };
    }
  };

  // ── Update item quantity ──────────────────────────────────
  const updateQuantity = async (productId, quantity) => {
    try {
      await api.put(`/cart/${productId}`, { quantity });
      setCartItems(prev =>
        prev.map(item =>
          item.product_id === productId ? { ...item, quantity } : item
        )
      );
    } catch (err) {
      console.error('Update quantity error:', err.message);
    }
  };

  // ── Remove item from cart ─────────────────────────────────
  const removeFromCart = async (productId) => {
    try {
      await api.delete(`/cart/${productId}`);
      setCartItems(prev => prev.filter(item => item.product_id !== productId));
    } catch (err) {
      console.error('Remove from cart error:', err.message);
    }
  };

  // ── Clear entire cart ─────────────────────────────────────
  const clearCart = async () => {
    try {
      await api.delete('/cart');
      setCartItems([]);
    } catch (err) {
      console.error('Clear cart error:', err.message);
    }
  };

  // Compute total item count for the navbar badge
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Compute cart subtotal
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity, 0
  );

  return (
    <CartContext.Provider value={{
      cartItems, cartCount, cartTotal, loading,
      addToCart, updateQuantity, removeFromCart, clearCart, fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};
