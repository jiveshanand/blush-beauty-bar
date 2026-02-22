/**
 * Products.jsx — Product listing page with search + filters
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api         from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);

  // Filter state — initialize from URL query params
  const [search,     setSearch]     = useState(searchParams.get('search')      || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('category_id') || '');
  const [minPrice,   setMinPrice]   = useState(searchParams.get('min_price')   || '');
  const [maxPrice,   setMaxPrice]   = useState(searchParams.get('max_price')   || '');
  const [sort,       setSort]       = useState(searchParams.get('sort')        || 'newest');

  // Load categories once
  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data));
  }, []);

  // Fetch products whenever filters change
  const fetchProducts = useCallback(() => {
    setLoading(true);
    const params = {};
    if (search)     params.search      = search;
    if (categoryId) params.category_id = categoryId;
    if (minPrice)   params.min_price   = minPrice;
    if (maxPrice)   params.max_price   = maxPrice;
    if (sort)       params.sort        = sort;

    // Sync filters to URL
    setSearchParams(params, { replace: true });

    api.get('/products', { params })
      .then(res => setProducts(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [search, categoryId, minPrice, maxPrice, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300); // Debounce search
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const clearFilters = () => {
    setSearch('');
    setCategoryId('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
  };

  const hasFilters = search || categoryId || minPrice || maxPrice;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title mb-1">All Products</h1>
      <p className="text-gray-500 mb-8">
        {loading ? 'Loading...' : `${products.length} product${products.length !== 1 ? 's' : ''} found`}
      </p>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* ── Sidebar Filters ─────────────────────────────── */}
        <aside className="lg:w-64 flex-shrink-0">
          <div className="card p-5 sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-800">Filters</h2>
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-blush-600 hover:text-blush-800">
                  Clear all
                </button>
              )}
            </div>

            {/* Search */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-600 mb-2">Search</label>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products..."
                className="input-field text-sm"
              />
            </div>

            {/* Category */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-600 mb-2">Category</label>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="cat" value=""
                    checked={categoryId === ''}
                    onChange={() => setCategoryId('')}
                    className="accent-blush-400"
                  />
                  <span className="text-sm text-gray-700">All Categories</span>
                </label>
                {categories.map(cat => (
                  <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="cat" value={cat.id}
                      checked={categoryId === String(cat.id)}
                      onChange={() => setCategoryId(String(cat.id))}
                      className="accent-blush-400"
                    />
                    <span className="text-sm text-gray-700">{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-600 mb-2">Price Range (₹)</label>
              <div className="flex gap-2">
                <input
                  type="number" placeholder="Min"
                  value={minPrice}
                  onChange={e => setMinPrice(e.target.value)}
                  className="input-field text-sm w-full"
                  min="0"
                />
                <input
                  type="number" placeholder="Max"
                  value={maxPrice}
                  onChange={e => setMaxPrice(e.target.value)}
                  className="input-field text-sm w-full"
                  min="0"
                />
              </div>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Sort By</label>
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="input-field text-sm"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </aside>

        {/* ── Product Grid ─────────────────────────────────── */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-100" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-100 rounded w-1/3" />
                    <div className="h-4 bg-gray-100 rounded" />
                    <div className="h-3 bg-gray-100 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="font-semibold text-gray-700 text-xl mb-2">No products found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your search or filters.</p>
              <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
