/**
 * Cart.jsx — Shopping cart with coupon input and checkout button
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem    from '../components/CartItem';
import api         from '../api/axios';

export default function Cart() {
  const { cartItems, cartTotal, clearCart, loading } = useCart();
  const navigate = useNavigate();

  const [couponCode,     setCouponCode]     = useState('');
  const [couponData,     setCouponData]     = useState(null);
  const [couponMsg,      setCouponMsg]      = useState('');
  const [couponLoading,  setCouponLoading]  = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponMsg('');
    setCouponData(null);
    try {
      const res = await api.post('/coupons/validate', { code: couponCode });
      setCouponData(res.data);
      setCouponMsg(`✅ "${res.data.code}" applied! ${res.data.discount_percent}% off`);
    } catch (err) {
      setCouponMsg(err.response?.data?.error || 'Invalid coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setCouponData(null);
    setCouponCode('');
    setCouponMsg('');
  };

  const discountAmount = couponData
    ? (cartTotal * couponData.discount_percent) / 100
    : 0;
  const finalTotal = Math.max(0, cartTotal - discountAmount);

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading cart...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title mb-8">Your Cart</h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-7xl mb-5">🛒</div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-3">Your cart is empty</h2>
          <p className="text-gray-500 mb-8">Add some beautiful products to get started!</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* ── Cart Items ──────────────────────────────────── */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-800">{cartItems.length} Item{cartItems.length !== 1 ? 's' : ''}</h2>
                <button onClick={clearCart} className="text-xs text-red-400 hover:text-red-600">
                  Clear Cart
                </button>
              </div>
              {cartItems.map(item => (
                <CartItem key={item.product_id} item={item} />
              ))}
            </div>
          </div>

          {/* ── Order Summary ────────────────────────────────── */}
          <div className="space-y-4">
            {/* Coupon */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-800 mb-3">Have a coupon?</h3>
              {!couponData ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    className="input-field flex-1 text-sm uppercase"
                    onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={couponLoading}
                    className="btn-secondary text-sm px-4 py-2"
                  >
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-green-50 rounded-xl px-4 py-2.5">
                  <span className="text-green-700 text-sm font-semibold">{couponData.code}</span>
                  <button onClick={removeCoupon} className="text-red-400 text-xs hover:text-red-600">Remove</button>
                </div>
              )}
              {couponMsg && (
                <p className={`text-xs mt-2 ${couponData ? 'text-green-600' : 'text-red-500'}`}>
                  {couponMsg}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-800 mb-4">Order Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{cartTotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({couponData.discount_percent}%)</span>
                    <span>− ₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-base text-gray-800">
                  <span>Total</span>
                  <span>₹{finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout', {
                  state: { couponCode: couponData?.code, discountAmount, finalTotal }
                })}
                className="btn-primary w-full mt-4"
              >
                Proceed to Checkout →
              </button>

              <Link to="/products" className="block text-center text-sm text-blush-700 hover:underline mt-3">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
