/**
 * admin/ManageOrders.jsx — View all orders and update their status
 */

import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const STATUS_OPTIONS = ['processing', 'shipped', 'delivered', 'cancelled'];

const statusBadge = (status) => {
  const map = {
    processing: 'badge-processing',
    shipped:    'badge-shipped',
    delivered:  'badge-delivered',
    cancelled:  'badge-cancelled',
  };
  return map[status] || 'bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium';
};

export default function ManageOrders() {
  const [orders,      setOrders]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [updating,    setUpdating]    = useState(null); // order id being updated
  const [filterStatus, setFilterStatus] = useState('');
  const [search,       setSearch]       = useState('');

  useEffect(() => {
    api.get('/orders')
      .then(res => setOrders(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      const res = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: res.data.status } : o));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status.');
    } finally {
      setUpdating(null);
    }
  };

  // Filter by status and search (by order ID or customer name/email)
  const filtered = orders.filter(o => {
    const matchesStatus = filterStatus ? o.status === filterStatus : true;
    const query = search.toLowerCase();
    const matchesSearch = !search
      || String(o.id).includes(query)
      || o.user_name?.toLowerCase().includes(query)
      || o.user_email?.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  // Order count by status
  const counts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="section-title">Manage Orders</h1>
        <p className="text-gray-500">{orders.length} total orders</p>
      </div>

      {/* Status summary chips */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilterStatus('')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors
            ${!filterStatus ? 'bg-blush-300 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          All ({orders.length})
        </button>
        {STATUS_OPTIONS.map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s === filterStatus ? '' : s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors
              ${filterStatus === s ? 'bg-blush-300 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)} ({counts[s] || 0})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="mb-5">
        <input
          type="text"
          placeholder="Search by order ID, name, or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field max-w-sm"
        />
      </div>

      {/* Orders table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-5 py-3 text-left">Order</th>
                  <th className="px-5 py-3 text-left">Customer</th>
                  <th className="px-5 py-3 text-left">Date</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3 text-left">Shipping Address</th>
                  <th className="px-5 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">#{order.id}</p>
                      {order.coupon_code && (
                        <p className="text-xs text-green-600">🎟 {order.coupon_code}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-700">{order.user_name}</p>
                      <p className="text-xs text-gray-400">{order.user_email}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-500">
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-gray-800">
                      ₹{parseFloat(order.total).toFixed(0)}
                      {parseFloat(order.discount_amount) > 0 && (
                        <p className="text-xs text-green-600 font-normal">
                          −₹{parseFloat(order.discount_amount).toFixed(0)} off
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-gray-500 max-w-xs">
                      <p className="truncate text-xs">{order.shipping_address}</p>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <select
                        value={order.status}
                        onChange={e => handleStatusChange(order.id, e.target.value)}
                        disabled={updating === order.id}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1.5
                                   focus:outline-none focus:ring-1 focus:ring-blush-300
                                   bg-white cursor-pointer disabled:opacity-50"
                      >
                        {STATUS_OPTIONS.map(s => (
                          <option key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
