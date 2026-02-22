/**
 * Wishlist.jsx — User's saved products
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api         from '../api/axios';
import { useCart } from '../context/CartContext';
import StarRating  from '../components/StarRating';

const getImageSrc = (image_url) => {
  if (!image_url) return null;
  if (image_url.startsWith('http')) return image_url;
  return `/uploads/products/${image_url}`;
};

export default function Wishlist() {
  const { addToCart } = useCart();
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = () => {
    api.get('/wishlist')
      .then(res => setItems(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleRemove = async (productId) => {
    await api.delete(`/wishlist/${productId}`);
    setItems(prev => prev.filter(i => i.product_id !== productId));
  };

  const handleAddToCart = async (productId) => {
    await addToCart(productId);
    await handleRemove(productId); // Move to cart
  };

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading wishlist...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title mb-2">My Wishlist</h1>
      <p className="text-gray-500 mb-8">{items.length} saved item{items.length !== 1 ? 's' : ''}</p>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-7xl mb-5">❤️</div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-3">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-8">Save products you love to buy later.</p>
          <Link to="/products" className="btn-primary">Discover Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {items.map(item => (
            <div key={item.id} className="card overflow-hidden">
              <Link to={`/products/${item.product_id}`}>
                <div className="aspect-square bg-blush-50">
                  {getImageSrc(item.image_url) ? (
                    <img src={getImageSrc(item.image_url)} alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">🌸</div>
                  )}
                </div>
              </Link>
              <div className="p-4">
                <Link to={`/products/${item.product_id}`}
                  className="font-semibold text-gray-800 hover:text-blush-700 block mb-1 line-clamp-1">
                  {item.name}
                </Link>
                <div className="flex items-center gap-1 mb-2">
                  <StarRating rating={parseFloat(item.avg_rating || 0)} size="sm" />
                </div>
                <p className="font-bold text-gray-800 mb-3">₹{parseFloat(item.price).toFixed(0)}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddToCart(item.product_id)}
                    className="btn-primary flex-1 text-sm py-2"
                  >
                    Move to Cart
                  </button>
                  <button
                    onClick={() => handleRemove(item.product_id)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
