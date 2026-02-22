/**
 * ProductDetail.jsx — Full product page with image, info, reviews, add to cart/wishlist
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api        from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import StarRating  from '../components/StarRating';

const getImageSrc = (image_url) => {
  if (!image_url) return null;
  if (image_url.startsWith('http')) return image_url;
  return `/uploads/products/${image_url}`;
};

const statusBadge = {
  processing: 'badge-processing',
  shipped:    'badge-shipped',
  delivered:  'badge-delivered',
  cancelled:  'badge-cancelled',
};

export default function ProductDetail() {
  const { id }      = useParams();
  const { user }    = useAuth();
  const { addToCart } = useCart();
  const navigate    = useNavigate();

  const [product,    setProduct]    = useState(null);
  const [reviews,    setReviews]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [quantity,   setQuantity]   = useState(1);
  const [addMsg,     setAddMsg]     = useState('');
  const [wishlisted, setWishlisted] = useState(false);

  // Review form state
  const [myRating,  setMyRating]  = useState(0);
  const [myComment, setMyComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewMsg,  setReviewMsg]  = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/products/${id}`),
      api.get(`/reviews/${id}`),
    ])
      .then(([prodRes, revRes]) => {
        setProduct(prodRes.data);
        setReviews(revRes.data);
      })
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) return navigate('/login');
    const result = await addToCart(product.id, quantity);
    if (result.success) {
      setAddMsg('Added to cart! 🛒');
      setTimeout(() => setAddMsg(''), 2000);
    } else {
      setAddMsg(result.error);
    }
  };

  const handleWishlist = async () => {
    if (!user) return navigate('/login');
    try {
      if (wishlisted) {
        await api.delete(`/wishlist/${product.id}`);
        setWishlisted(false);
      } else {
        await api.post('/wishlist', { product_id: product.id });
        setWishlisted(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!myRating) return setReviewMsg('Please select a rating.');
    setSubmitting(true);
    try {
      await api.post(`/reviews/${id}`, { rating: myRating, comment: myComment });
      const res = await api.get(`/reviews/${id}`);
      setReviews(res.data);
      setMyRating(0);
      setMyComment('');
      setReviewMsg('Review submitted! ✅');
      setTimeout(() => setReviewMsg(''), 3000);
    } catch (err) {
      setReviewMsg(err.response?.data?.error || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse">
        <div className="grid md:grid-cols-2 gap-10">
          <div className="aspect-square bg-gray-100 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-100 rounded w-1/4" />
            <div className="h-8 bg-gray-100 rounded" />
            <div className="h-4 bg-gray-100 rounded w-3/4" />
            <div className="h-10 bg-gray-100 rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const imageSrc     = getImageSrc(product.image_url);
  const avgRating    = parseFloat(product.avg_rating || 0);
  const isOutOfStock = product.stock === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blush-700">Home</Link>
        <span className="mx-2">›</span>
        <Link to="/products" className="hover:text-blush-700">Products</Link>
        <span className="mx-2">›</span>
        <span className="text-gray-800">{product.name}</span>
      </nav>

      {/* ── Product Info ──────────────────────────────────── */}
      <div className="grid md:grid-cols-2 gap-10 mb-16">
        {/* Image */}
        <div className="aspect-square rounded-2xl overflow-hidden bg-blush-50">
          {imageSrc ? (
            <img src={imageSrc} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-9xl">🌸</div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-blush-600 text-sm font-semibold uppercase tracking-wider mb-2">
            {product.category_name}
          </p>
          <h1 className="text-3xl font-bold text-gray-800 mb-3">{product.name}</h1>

          {/* Rating summary */}
          <div className="flex items-center gap-3 mb-4">
            <StarRating rating={avgRating} size="md" />
            <span className="text-gray-500 text-sm">
              {avgRating.toFixed(1)} ({product.review_count} review{product.review_count !== 1 ? 's' : ''})
            </span>
          </div>

          {/* Price */}
          <p className="text-3xl font-bold text-gray-800 mb-4">
            ₹{parseFloat(product.price).toFixed(2)}
          </p>

          {/* Stock */}
          <p className={`text-sm mb-6 font-medium ${isOutOfStock ? 'text-red-500' : 'text-green-600'}`}>
            {isOutOfStock ? '✗ Out of Stock' : `✓ In Stock (${product.stock} available)`}
          </p>

          {/* Description */}
          {product.description && (
            <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>
          )}

          {/* Quantity + Buttons */}
          {!isOutOfStock && (
            <div className="flex flex-wrap items-center gap-3 mb-6">
              {/* Quantity picker */}
              <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-4 py-2 hover:bg-gray-50 text-lg text-gray-600">−</button>
                <span className="px-4 font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="px-4 py-2 hover:bg-gray-50 text-lg text-gray-600">+</button>
              </div>

              <button onClick={handleAddToCart} className="btn-primary flex-1 sm:flex-none">
                {addMsg || 'Add to Cart 🛒'}
              </button>

              <button onClick={handleWishlist}
                className={`p-2.5 rounded-full border-2 transition-colors
                  ${wishlisted ? 'border-blush-400 bg-blush-50' : 'border-gray-200 hover:border-blush-300'}`}>
                <svg className={`w-5 h-5 ${wishlisted ? 'fill-blush-400 stroke-blush-400' : 'fill-none stroke-gray-400'}`}
                  viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          )}

          {/* Ingredients */}
          {product.ingredients && (
            <div className="bg-blush-50 rounded-xl p-4">
              <h3 className="font-semibold text-gray-800 mb-1 text-sm">Key Ingredients</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{product.ingredients}</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Reviews Section ───────────────────────────────── */}
      <section>
        <h2 className="section-title mb-8">Customer Reviews</h2>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Write a review */}
          <div className="md:col-span-2">
            {user ? (
              <div className="card p-6">
                <h3 className="font-semibold text-gray-800 mb-4">Write a Review</h3>
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">Your Rating</label>
                    <StarRating
                      rating={myRating}
                      interactive
                      onRate={setMyRating}
                      size="lg"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">Your Comment</label>
                    <textarea
                      value={myComment}
                      onChange={e => setMyComment(e.target.value)}
                      placeholder="Share your experience with this product..."
                      rows={4}
                      className="input-field resize-none text-sm"
                    />
                  </div>
                  {reviewMsg && (
                    <p className={`text-sm ${reviewMsg.includes('✅') ? 'text-green-600' : 'text-red-500'}`}>
                      {reviewMsg}
                    </p>
                  )}
                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="card p-6 text-center">
                <p className="text-gray-500 mb-4">Login to leave a review</p>
                <Link to="/login" className="btn-primary">Login</Link>
              </div>
            )}
          </div>

          {/* Review list */}
          <div className="md:col-span-3 space-y-4">
            {reviews.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <p className="text-4xl mb-3">💬</p>
                <p>No reviews yet. Be the first!</p>
              </div>
            ) : (
              reviews.map(review => (
                <div key={review.id} className="card p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-800">{review.user_name}</p>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    <p className="text-xs text-gray-400">
                      {new Date(review.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </p>
                  </div>
                  {review.comment && (
                    <p className="text-gray-600 text-sm mt-2 leading-relaxed">{review.comment}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
