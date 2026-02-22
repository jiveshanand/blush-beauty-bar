/**
 * Home.jsx — Landing page
 * Sections: Hero banner, category cards, featured products, CTA
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api         from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    // Fetch the latest 8 products as "featured"
    api.get('/products?sort=newest')
      .then(res => setFeatured(res.data.slice(0, 8)))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    { id: 1, name: 'Skincare',  emoji: '✨', desc: 'Glow your best skin',        color: 'from-pink-100 to-rose-100' },
    { id: 2, name: 'Makeup',    emoji: '💄', desc: 'Express your beauty',         color: 'from-blush-100 to-pink-100' },
    { id: 3, name: 'Haircare',  emoji: '💆', desc: 'Nourish every strand',         color: 'from-purple-50 to-pink-100' },
  ];

  return (
    <div>
      {/* ── Hero Banner ──────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-blush-50 via-white to-blush-100 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-blush-600 font-semibold tracking-widest uppercase text-sm mb-3">
              Welcome to Blush Beauty Bar
            </p>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-800 leading-tight mb-6">
              Your Beauty,<br />
              <span className="text-blush-700">Our Passion</span>
            </h1>
            <p className="text-gray-500 text-lg mb-8 leading-relaxed">
              Discover premium skincare, makeup, and haircare products
              curated for every skin type and style.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products" className="btn-primary text-base px-8 py-3">
                Shop Now
              </Link>
              <Link to="/products?category_id=1" className="btn-secondary text-base px-8 py-3">
                Explore Skincare
              </Link>
            </div>

            {/* Quick stats */}
            <div className="flex gap-8 mt-10 pt-8 border-t border-blush-200">
              {[
                { label: 'Products',   value: '100+' },
                { label: 'Brands',     value: '20+'  },
                { label: 'Happy Customers', value: '500+' },
              ].map(stat => (
                <div key={stat.label}>
                  <p className="text-2xl font-bold text-blush-700">{stat.value}</p>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Category Cards ───────────────────────────────────── */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="section-title text-center mb-2">Shop by Category</h2>
        <p className="text-center text-gray-500 mb-10">Find exactly what you're looking for</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {categories.map(cat => (
            <Link
              key={cat.id}
              to={`/products?category_id=${cat.id}`}
              className={`bg-gradient-to-br ${cat.color} rounded-2xl p-8 text-center
                         hover:shadow-md transition-shadow duration-200 group`}
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-200">
                {cat.emoji}
              </div>
              <h3 className="font-bold text-xl text-gray-800 mb-1">{cat.name}</h3>
              <p className="text-gray-500 text-sm">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured Products ────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="text-gray-500">Hand-picked favorites just for you</p>
            </div>
            <Link to="/products" className="text-blush-700 hover:text-blush-800 font-semibold hidden sm:block">
              View All →
            </Link>
          </div>

          {loading ? (
            // Loading skeleton
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-100" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-100 rounded w-1/3" />
                    <div className="h-4 bg-gray-100 rounded" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featured.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="text-center mt-8">
            <Link to="/products" className="btn-secondary">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* ── Why choose us ────────────────────────────────────── */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="section-title text-center mb-12">Why Blush Beauty Bar?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: '🚚', title: 'Fast Delivery',    desc: 'Get products delivered in 2-5 business days' },
            { icon: '✅', title: 'Authentic Products',desc: '100% genuine, lab-tested products' },
            { icon: '↩️', title: 'Easy Returns',     desc: '7-day hassle-free return policy' },
            { icon: '💳', title: 'Secure Payment',   desc: 'Safe and encrypted checkout experience' },
          ].map(item => (
            <div key={item.title} className="text-center p-6 rounded-2xl bg-blush-50">
              <div className="text-4xl mb-3">{item.icon}</div>
              <h3 className="font-semibold text-gray-800 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-blush-300 to-blush-700 py-14 text-white text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to glow up? ✨</h2>
        <p className="text-blush-50 mb-8 text-lg">Join thousands of beauty lovers who trust Blush Beauty Bar.</p>
        <Link to="/register" className="bg-white text-blush-700 font-bold px-8 py-3 rounded-full hover:bg-blush-50 transition-colors">
          Create Your Account
        </Link>
      </section>
    </div>
  );
}
