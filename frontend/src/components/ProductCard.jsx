/**
 * ProductCard.jsx — Reusable product grid card
 *
 * Props:
 *   product - product object from the API
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart }    from '../context/CartContext';
import { useAuth }    from '../context/AuthContext';
import StarRating     from './StarRating';
import api            from '../api/axios';

// Helper to build the image src URL
const getImageSrc = (image_url) => {
  if (!image_url) return null;
  // Admin-uploaded images are served from the backend
  if (image_url.startsWith('http')) return image_url;
  return `/uploads/products/${image_url}`;
};

export default function ProductCard({ product }) {
  const { addToCart }   = useCart();
  const { user }        = useAuth();
  const [adding, setAdding]       = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [addMsg, setAddMsg]         = useState('');

  const handleAddToCart = async (e) => {
    e.preventDefault(); // Don't navigate to product detail
    if (!user) return;
    setAdding(true);
    const result = await addToCart(product.id);
    if (result.success) {
      setAddMsg('Added!');
      setTimeout(() => setAddMsg(''), 1500);
    }
    setAdding(false);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      if (wishlisted) {
        await api.delete(`/wishlist/${product.id}`);
        setWishlisted(false);
      } else {
        await api.post('/wishlist', { product_id: product.id });
        setWishlisted(true);
      }
    } catch (err) {
      console.error('Wishlist error:', err.message);
    }
  };

  const imageSrc = getImageSrc(product.image_url);

  return (
    <Link to={`/products/${product.id}`} className="card group block">
      {/* Product image */}
      <div className="relative aspect-square bg-blush-50 overflow-hidden">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          // Placeholder when no image
          <div className="w-full h-full flex items-center justify-center text-6xl bg-gradient-to-br from-blush-50 to-blush-100">
            🌸
          </div>
        )}

        {/* Wishlist heart button */}
        {user && (
          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full shadow-sm
                       flex items-center justify-center hover:bg-blush-50 transition-colors"
          >
            <svg className={`w-4 h-4 ${wishlisted ? 'fill-blush-400 stroke-blush-400' : 'fill-none stroke-gray-400'}`}
              viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        )}

        {/* Out of stock overlay */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-700 text-sm font-semibold px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product info */}
      <div className="p-4">
        <p className="text-xs text-blush-600 uppercase tracking-wide font-medium mb-1">
          {product.category_name}
        </p>
        <h3 className="font-semibold text-gray-800 mb-2 leading-snug line-clamp-2">
          {product.name}
        </h3>

        {/* Star rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <StarRating rating={parseFloat(product.avg_rating || 0)} size="sm" />
          <span className="text-xs text-gray-500">
            ({product.review_count || 0})
          </span>
        </div>

        {/* Price + Add to cart */}
        <div className="flex items-center justify-between">
          <span className="font-bold text-lg text-gray-800">
            ₹{parseFloat(product.price).toFixed(0)}
          </span>

          {user && product.stock > 0 && (
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className="btn-primary text-sm py-1.5 px-3"
            >
              {addMsg || (adding ? '...' : '+ Cart')}
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}
