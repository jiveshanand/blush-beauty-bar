/**
 * Navbar.jsx — Top navigation bar
 * Shows: Logo, nav links, cart badge, user menu / login button
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount }    = useCart();
  const navigate         = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🌸</span>
            <span className="font-bold text-xl text-blush-700">Blush Beauty Bar</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/"        className="text-gray-600 hover:text-blush-700 transition-colors font-medium">Home</Link>
            <Link to="/products" className="text-gray-600 hover:text-blush-700 transition-colors font-medium">Shop</Link>

            {/* Cart icon with badge */}
            {user && (
              <Link to="/cart" className="relative text-gray-600 hover:text-blush-700 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2 5h12M9 19a1 1 0 100 2 1 1 0 000-2zm10 0a1 1 0 100 2 1 1 0 000-2z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-blush-300 text-white text-xs
                                   rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* User menu or Login/Register */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 text-gray-700 hover:text-blush-700 font-medium"
                >
                  <div className="w-8 h-8 bg-blush-300 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span>{user.name.split(' ')[0]}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown menu */}
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-2 border border-gray-100">
                    {user.role === 'admin' && (
                      <>
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blush-50 hover:text-blush-700">
                          Dashboard
                        </Link>
                        <hr className="my-1 border-gray-100" />
                      </>
                    )}
                    <Link to="/profile"  onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-blush-50 hover:text-blush-700">
                      My Profile
                    </Link>
                    <Link to="/orders"   onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-blush-50 hover:text-blush-700">
                      My Orders
                    </Link>
                    <Link to="/wishlist" onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-blush-50 hover:text-blush-700">
                      Wishlist
                    </Link>
                    <hr className="my-1 border-gray-100" />
                    <button onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50">
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login"    className="text-gray-600 hover:text-blush-700 font-medium">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Sign Up</Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-gray-600"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3">
          <Link to="/"         onClick={() => setMenuOpen(false)} className="block text-gray-700 py-2">Home</Link>
          <Link to="/products" onClick={() => setMenuOpen(false)} className="block text-gray-700 py-2">Shop</Link>
          {user ? (
            <>
              <Link to="/cart"     onClick={() => setMenuOpen(false)} className="block text-gray-700 py-2">Cart ({cartCount})</Link>
              <Link to="/wishlist" onClick={() => setMenuOpen(false)} className="block text-gray-700 py-2">Wishlist</Link>
              <Link to="/orders"   onClick={() => setMenuOpen(false)} className="block text-gray-700 py-2">Orders</Link>
              <Link to="/profile"  onClick={() => setMenuOpen(false)} className="block text-gray-700 py-2">Profile</Link>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMenuOpen(false)} className="block text-blush-700 font-semibold py-2">Admin Dashboard</Link>
              )}
              <button onClick={() => { handleLogout(); setMenuOpen(false); }}
                className="block w-full text-left text-red-500 py-2">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    onClick={() => setMenuOpen(false)} className="block text-gray-700 py-2">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="block btn-primary text-center mt-2">Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
