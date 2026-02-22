/**
 * StarRating.jsx — Displays star ratings (static or interactive)
 *
 * Props:
 *   rating     - current rating (1-5)
 *   maxStars   - total stars to show (default 5)
 *   interactive- if true, user can click to rate
 *   onRate     - callback when user clicks a star
 *   size       - 'sm' | 'md' | 'lg' (default 'md')
 */

import React from 'react';

export default function StarRating({
  rating = 0,
  maxStars = 5,
  interactive = false,
  onRate,
  size = 'md',
}) {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxStars }, (_, i) => {
        const starValue = i + 1;
        const isFilled  = starValue <= Math.round(rating);

        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRate?.(starValue)}
            className={`
              ${sizeClasses[size]}
              ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
            `}
          >
            <svg
              viewBox="0 0 24 24"
              className={`w-full h-full transition-colors ${
                isFilled ? 'fill-yellow-400 stroke-yellow-400' : 'fill-gray-200 stroke-gray-300'
              }`}
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
