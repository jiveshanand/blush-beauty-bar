/**
 * CartItem.jsx — A single row in the cart
 *
 * Props:
 *   item - cart item object { product_id, name, price, quantity, image_url, stock }
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const getImageSrc = (image_url) => {
  if (!image_url) return null;
  if (image_url.startsWith('http')) return image_url;
  return `/uploads/products/${image_url}`;
};

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();

  const subtotal  = (parseFloat(item.price) * item.quantity).toFixed(2);
  const imageSrc  = getImageSrc(item.image_url);

  return (
    <div className="flex items-center gap-4 py-4 border-b border-gray-100 last:border-0">
      {/* Product image */}
      <Link to={`/products/${item.product_id}`} className="flex-shrink-0">
        <div className="w-20 h-20 rounded-xl overflow-hidden bg-blush-50">
          {imageSrc ? (
            <img src={imageSrc} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl">🌸</div>
          )}
        </div>
      </Link>

      {/* Product details */}
      <div className="flex-1 min-w-0">
        <Link to={`/products/${item.product_id}`}
          className="font-semibold text-gray-800 hover:text-blush-700 transition-colors line-clamp-1">
          {item.name}
        </Link>
        <p className="text-blush-600 font-medium text-sm mt-0.5">₹{parseFloat(item.price).toFixed(0)} each</p>

        {/* Quantity controls */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => {
              if (item.quantity > 1) updateQuantity(item.product_id, item.quantity - 1);
              else removeFromCart(item.product_id);
            }}
            className="w-7 h-7 rounded-full bg-gray-100 hover:bg-blush-100 flex items-center
                       justify-center text-gray-600 transition-colors text-lg font-medium"
          >
            −
          </button>
          <span className="w-8 text-center font-semibold text-gray-800">{item.quantity}</span>
          <button
            onClick={() => {
              if (item.quantity < item.stock) updateQuantity(item.product_id, item.quantity + 1);
            }}
            disabled={item.quantity >= item.stock}
            className="w-7 h-7 rounded-full bg-gray-100 hover:bg-blush-100 flex items-center
                       justify-center text-gray-600 transition-colors text-lg font-medium
                       disabled:opacity-40 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>
      </div>

      {/* Subtotal + remove */}
      <div className="text-right flex-shrink-0">
        <p className="font-bold text-gray-800">₹{subtotal}</p>
        <button
          onClick={() => removeFromCart(item.product_id)}
          className="text-xs text-red-400 hover:text-red-600 mt-1 transition-colors"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
