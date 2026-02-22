/**
 * OrderHistory.jsx — List of user's past orders with status tracking
 */

import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/axios';

const statusBadge = (status) => {
  const map = {
    processing: 'badge-processing',
    shipped:    'badge-shipped',
    delivered:  'badge-delivered',
    cancelled:  'badge-cancelled',
  };
  return map[status] || 'bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium';
};

const statusStep = { processing: 1, shipped: 2, delivered: 3 };

export default function OrderHistory() {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const location  = useLocation();

  // Show success message if redirected from checkout
  const newOrderId = location.state?.newOrderId;
  const success    = location.state?.success;

  useEffect(() => {
    api.get('/orders/my')
      .then(res => setOrders(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading orders...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title mb-2">My Orders</h1>
      <p className="text-gray-500 mb-6">Track and manage your orders</p>

      {/* Success banner after checkout */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-5 py-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">🎉</span>
          <div>
            <p className="font-semibold">Order placed successfully!</p>
            <p className="text-sm text-green-600">
              Order #{newOrderId} has been placed. You'll receive it soon.
            </p>
          </div>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-7xl mb-5">📦</div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-3">No orders yet</h2>
          <p className="text-gray-500 mb-8">Start shopping to see your orders here.</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map(order => (
            <div key={order.id} className="card overflow-hidden">
              {/* Order header */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-gray-100">
                <div>
                  <p className="font-semibold text-gray-800">Order #{order.id}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={statusBadge(order.status)}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                  <span className="font-bold text-gray-800">₹{parseFloat(order.total).toFixed(2)}</span>
                </div>
              </div>

              {/* Progress tracker */}
              {order.status !== 'cancelled' && (
                <div className="px-5 py-4 bg-gray-50">
                  <div className="flex items-center">
                    {['Order Placed', 'Shipped', 'Delivered'].map((step, i) => {
                      const step_num   = i + 1;
                      const isCompleted = statusStep[order.status] >= step_num;
                      const isCurrent   = statusStep[order.status] === step_num;
                      return (
                        <React.Fragment key={step}>
                          <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                              ${isCompleted ? 'bg-blush-300 text-white' : 'bg-gray-200 text-gray-500'}`}>
                              {isCompleted ? '✓' : step_num}
                            </div>
                            <p className={`text-xs mt-1 ${isCurrent ? 'text-blush-700 font-semibold' : 'text-gray-400'}`}>
                              {step}
                            </p>
                          </div>
                          {i < 2 && (
                            <div className={`flex-1 h-0.5 mx-1 ${statusStep[order.status] > step_num ? 'bg-blush-300' : 'bg-gray-200'}`} />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Order items */}
              <div className="p-5">
                <div className="space-y-3">
                  {order.items?.map(item => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-blush-50 flex items-center justify-center flex-shrink-0 text-2xl">
                        🌸
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 text-sm line-clamp-1">{item.name}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{parseFloat(item.price).toFixed(0)}</p>
                      </div>
                      <p className="font-semibold text-gray-800 text-sm flex-shrink-0">
                        ₹{(parseFloat(item.price) * item.quantity).toFixed(0)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Shipping address & coupon */}
                <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-500">
                  <p>📍 {order.shipping_address}</p>
                  {order.coupon_code && (
                    <p className="text-green-600 mt-1">
                      🎟 Coupon: {order.coupon_code} (−₹{parseFloat(order.discount_amount).toFixed(0)})
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
