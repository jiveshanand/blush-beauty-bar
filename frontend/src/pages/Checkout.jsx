/**
 * Checkout.jsx — Shipping form + order summary + place order
 */

import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../api/axios';

export default function Checkout() {
  const { user }     = useAuth();
  const { cartItems, cartTotal, fetchCart } = useCart();
  const navigate     = useNavigate();
  const location     = useLocation();

  // Coupon data passed from Cart page
  const { couponCode, discountAmount = 0, finalTotal } = location.state || {};
  const total = finalTotal ?? cartTotal;

  // Pre-fill shipping address from user profile
  const [address,   setAddress]   = useState(user?.address || '');
  const [placing,   setPlacing]   = useState(false);
  const [error,     setError]     = useState('');
  const [payMethod, setPayMethod] = useState('cod'); // cash on delivery (mock)

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!address.trim()) return setError('Please enter your shipping address.');
    if (cartItems.length === 0) return setError('Your cart is empty.');

    setPlacing(true);
    setError('');
    try {
      const res = await api.post('/orders', {
        shipping_address: address,
        coupon_code:      couponCode || null,
      });

      // Refresh cart (it gets cleared by the backend after order)
      await fetchCart();

      navigate(`/orders`, {
        state: { newOrderId: res.data.id, success: true }
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🛒</div>
        <p className="text-gray-500 mb-4">No items to checkout.</p>
        <Link to="/products" className="btn-primary">Shop Now</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title mb-8">Checkout</h1>

      <form onSubmit={handlePlaceOrder}>
        <div className="grid md:grid-cols-5 gap-8">
          {/* ── Shipping & Payment ──────────────────────────── */}
          <div className="md:col-span-3 space-y-6">
            {/* Shipping address */}
            <div className="card p-6">
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span>📦</span> Shipping Address
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">Full Name</label>
                  <input type="text" value={user?.name} disabled className="input-field bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1.5">Delivery Address *</label>
                  <textarea
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="House no., Street, City, State, PIN code"
                    rows={3}
                    className="input-field resize-none"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Payment method */}
            <div className="card p-6">
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span>💳</span> Payment Method
              </h2>
              <div className="space-y-3">
                {[
                  { id: 'cod',   label: 'Cash on Delivery',    icon: '💵', desc: 'Pay when you receive' },
                  { id: 'upi',   label: 'UPI (Mock)',           icon: '📱', desc: 'Google Pay, PhonePe, etc.' },
                  { id: 'card',  label: 'Credit/Debit Card (Mock)', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
                ].map(method => (
                  <label key={method.id}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors
                      ${payMethod === method.id ? 'border-blush-300 bg-blush-50' : 'border-gray-200 hover:border-blush-200'}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={method.id}
                      checked={payMethod === method.id}
                      onChange={() => setPayMethod(method.id)}
                      className="accent-blush-400"
                    />
                    <span className="text-2xl">{method.icon}</span>
                    <div>
                      <p className="font-medium text-gray-800">{method.label}</p>
                      <p className="text-xs text-gray-500">{method.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-3">
                * This is a demo project. No real payments are processed.
              </p>
            </div>
          </div>

          {/* ── Order Summary ────────────────────────────────── */}
          <div className="md:col-span-2">
            <div className="card p-6 sticky top-20">
              <h2 className="font-semibold text-gray-800 mb-4">Order Summary</h2>

              {/* Item list */}
              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                {cartItems.map(item => (
                  <div key={item.product_id} className="flex justify-between text-sm">
                    <span className="text-gray-600 line-clamp-1 flex-1 pr-2">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium text-gray-800 flex-shrink-0">
                      ₹{(parseFloat(item.price) * item.quantity).toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{cartTotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Coupon ({couponCode})</span>
                    <span>− ₹{parseFloat(discountAmount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-base text-gray-800">
                  <span>Total</span>
                  <span>₹{parseFloat(total).toFixed(2)}</span>
                </div>
              </div>

              {error && (
                <p className="text-red-500 text-sm mt-3">{error}</p>
              )}

              <button
                type="submit"
                disabled={placing}
                className="btn-primary w-full mt-4 text-base py-3"
              >
                {placing ? 'Placing Order...' : `Place Order • ₹${parseFloat(total).toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
