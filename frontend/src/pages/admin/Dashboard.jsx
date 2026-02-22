/**
 * admin/Dashboard.jsx — Admin overview with stat cards and recent orders
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

// A single stat card
const StatCard = ({ icon, label, value, color, link }) => (
  <Link to={link} className="card p-6 flex items-center gap-4 hover:shadow-md transition-shadow">
    <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center text-2xl flex-shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
      <p className="text-gray-500 text-sm">{label}</p>
    </div>
  </Link>
);

const statusBadge = (status) => {
  const map = {
    processing: 'badge-processing',
    shipped:    'badge-shipped',
    delivered:  'badge-delivered',
    cancelled:  'badge-cancelled',
  };
  return map[status] || 'bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium';
};

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/stats')
      .then(res => setStats(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse">
        <div className="h-8 bg-gray-100 rounded w-48 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-6 h-24 bg-gray-50" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="text-gray-500">Welcome back! Here's what's happening.</p>
        </div>
        <span className="text-sm text-gray-400">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <StatCard
          icon="📦"
          label="Total Orders"
          value={stats?.total_orders?.toLocaleString() || 0}
          color="bg-blue-50"
          link="/admin/orders"
        />
        <StatCard
          icon="💰"
          label="Total Revenue"
          value={`₹${(stats?.total_revenue || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          color="bg-green-50"
          link="/admin/orders"
        />
        <StatCard
          icon="👥"
          label="Registered Users"
          value={stats?.total_users?.toLocaleString() || 0}
          color="bg-purple-50"
          link="/admin/users"
        />
        <StatCard
          icon="🛍️"
          label="Products Listed"
          value={stats?.total_products?.toLocaleString() || 0}
          color="bg-blush-50"
          link="/admin/products"
        />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Add Product', icon: '➕', link: '/admin/products', color: 'bg-blush-50 hover:bg-blush-100 text-blush-700' },
          { label: 'Manage Orders', icon: '📋', link: '/admin/orders', color: 'bg-blue-50 hover:bg-blue-100 text-blue-700' },
          { label: 'View Users', icon: '👤', link: '/admin/users', color: 'bg-purple-50 hover:bg-purple-100 text-purple-700' },
          { label: 'All Products', icon: '🌸', link: '/products', color: 'bg-green-50 hover:bg-green-100 text-green-700' },
        ].map(action => (
          <Link key={action.label} to={action.link}
            className={`${action.color} rounded-xl p-4 flex items-center gap-3 transition-colors font-medium text-sm`}>
            <span className="text-2xl">{action.icon}</span>
            {action.label}
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Recent Orders</h2>
          <Link to="/admin/orders" className="text-blush-700 text-sm hover:underline">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="px-5 py-3 text-left">Order ID</th>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-left">Date</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {stats?.recent_orders?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-400">
                    No orders yet
                  </td>
                </tr>
              ) : (
                stats?.recent_orders?.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-gray-700">#{order.id}</td>
                    <td className="px-5 py-3 text-gray-600">{order.user_name}</td>
                    <td className="px-5 py-3 text-gray-500">
                      {new Date(order.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-5 py-3 text-right font-medium text-gray-700">
                      ₹{parseFloat(order.total).toFixed(0)}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span className={statusBadge(order.status)}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
