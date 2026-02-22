/**
 * Footer.jsx — Site-wide footer
 */

import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🌸</span>
              <span className="font-bold text-lg text-blush-700">Blush Beauty Bar</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Your one-stop destination for premium skincare, makeup, and haircare products.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-4">Shop</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/products?category_id=1" className="hover:text-blush-700">Skincare</Link></li>
              <li><Link to="/products?category_id=2" className="hover:text-blush-700">Makeup</Link></li>
              <li><Link to="/products?category_id=3" className="hover:text-blush-700">Haircare</Link></li>
              <li><Link to="/products"               className="hover:text-blush-700">All Products</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-4">Account</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/login"    className="hover:text-blush-700">Login</Link></li>
              <li><Link to="/register" className="hover:text-blush-700">Register</Link></li>
              <li><Link to="/orders"   className="hover:text-blush-700">My Orders</Link></li>
              <li><Link to="/wishlist" className="hover:text-blush-700">Wishlist</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-4">About</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="text-gray-400">BCA Final Year Project</li>
              <li className="text-gray-400">By Manvi &amp; Vipan Yadav</li>
              <li className="text-gray-400">React · Express · PostgreSQL</li>
              <li className="text-gray-400">Dockerized Full Stack App</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-100 mt-10 pt-6 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} Blush Beauty Bar. All rights reserved.
          Built with 💗 by Manvi &amp; Vipan Yadav.
        </div>
      </div>
    </footer>
  );
}
