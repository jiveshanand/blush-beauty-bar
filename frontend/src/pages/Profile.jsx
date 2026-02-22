/**
 * Profile.jsx — User profile page: update name, address, password
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name,     setName]     = useState(user?.name     || '');
  const [address,  setAddress]  = useState(user?.address  || '');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [saving,   setSaving]   = useState(false);
  const [message,  setMessage]  = useState('');
  const [error,    setError]    = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (password && password !== confirm) {
      return setError('Passwords do not match.');
    }
    if (password && password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    setSaving(true);
    try {
      const payload = { name, address };
      if (password) payload.password = password;

      const res = await api.put('/auth/profile', payload);
      updateUser(res.data);
      setMessage('Profile updated successfully! ✅');
      setPassword('');
      setConfirm('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-2">My Profile</h1>
      <p className="text-gray-500 mb-8">Manage your account details</p>

      {/* User avatar card */}
      <div className="card p-6 mb-6 flex items-center gap-5">
        <div className="w-16 h-16 bg-blush-300 rounded-full flex items-center justify-center
                        text-white text-2xl font-bold flex-shrink-0">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-gray-800 text-lg">{user?.name}</p>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mt-1 inline-block
            ${user?.role === 'admin' ? 'bg-blush-100 text-blush-700' : 'bg-gray-100 text-gray-600'}`}>
            {user?.role === 'admin' ? '👑 Admin' : '👤 Customer'}
          </span>
        </div>
      </div>

      {/* Edit form */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-800 mb-5">Update Information</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          {message && (
            <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">
              {message}
            </div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
            <input
              type="email"
              value={user?.email}
              disabled
              className="input-field bg-gray-50 text-gray-500 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Delivery Address
            </label>
            <textarea
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="House no., Street, City, State, PIN code"
              rows={3}
              className="input-field resize-none"
            />
          </div>

          {/* Change password section */}
          <div className="border-t border-gray-100 pt-5">
            <h3 className="font-semibold text-gray-700 mb-4 text-sm">Change Password (optional)</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                  className="input-field"
                  autoComplete="new-password"
                />
              </div>
              {password && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    placeholder="Confirm your new password"
                    className="input-field"
                  />
                </div>
              )}
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full py-3">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
