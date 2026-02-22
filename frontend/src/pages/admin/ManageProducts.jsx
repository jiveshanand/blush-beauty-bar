/**
 * admin/ManageProducts.jsx — Add, edit, delete products with image upload
 */

import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const EMPTY_FORM = {
  name: '', category_id: '', price: '', stock: '',
  description: '', ingredients: '', image_url: '',
};

const getImageSrc = (image_url) => {
  if (!image_url) return null;
  if (image_url.startsWith('http')) return image_url;
  return `/uploads/products/${image_url}`;
};

export default function ManageProducts() {
  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false);
  const [editingId,  setEditingId]  = useState(null);
  const [form,       setForm]       = useState(EMPTY_FORM);
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [search,     setSearch]     = useState('');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  // Open modal for adding a new product
  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError('');
    setShowModal(true);
  };

  // Open modal pre-filled for editing
  const openEdit = (product) => {
    setForm({
      name:        product.name         || '',
      category_id: product.category_id  || '',
      price:       product.price        || '',
      stock:       product.stock        || '',
      description: product.description  || '',
      ingredients: product.ingredients  || '',
      image_url:   product.image_url    || '',
    });
    setEditingId(product.id);
    setError('');
    setShowModal(true);
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Upload image via Multer and get back the filename
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const data = new FormData();
      data.append('image', file);
      const res = await api.post('/uploads', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm(prev => ({ ...prev, image_url: res.data.image_url }));
    } catch (err) {
      setError('Image upload failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) return setError('Name and price are required.');
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
      } else {
        await api.post('/products', form);
      }
      setShowModal(false);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed.');
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">Manage Products</h1>
          <p className="text-gray-500">{products.length} total products</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          + Add New Product
        </button>
      </div>

      {/* Search */}
      <div className="mb-5">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field max-w-sm"
        />
      </div>

      {/* Products table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading products...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No products found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Product</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3 text-center">Rating</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(product => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* Thumbnail */}
                        <div className="w-10 h-10 rounded-lg bg-blush-50 flex-shrink-0 overflow-hidden">
                          {getImageSrc(product.image_url) ? (
                            <img src={getImageSrc(product.image_url)} alt={product.name}
                              className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg">🌸</div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 line-clamp-1">{product.name}</p>
                          <p className="text-xs text-gray-400">ID: {product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{product.category_name || '—'}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-800">
                      ₹{parseFloat(product.price).toFixed(0)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-medium ${product.stock === 0 ? 'text-red-500' : product.stock < 10 ? 'text-yellow-600' : 'text-green-600'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-600">
                      ⭐ {parseFloat(product.avg_rating || 0).toFixed(1)}
                      <span className="text-gray-400 text-xs ml-1">({product.review_count})</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(product)}
                          className="text-blush-600 hover:text-blush-800 text-xs font-medium px-3 py-1 rounded-lg hover:bg-blush-50 transition-colors">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(product.id, product.name)}
                          className="text-red-500 hover:text-red-700 text-xs font-medium px-3 py-1 rounded-lg hover:bg-red-50 transition-colors">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Add/Edit Modal ───────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-bold text-xl text-gray-800">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">
                ×
              </button>
            </div>

            {/* Modal form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Name *</label>
                  <input name="name" value={form.name} onChange={handleChange}
                    required placeholder="e.g. Hydrating Rose Moisturizer"
                    className="input-field" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
                  <select name="category_id" value={form.category_id} onChange={handleChange}
                    className="input-field">
                    <option value="">Select category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Price (₹) *</label>
                  <input name="price" type="number" step="0.01" min="0"
                    value={form.price} onChange={handleChange}
                    required placeholder="999.00" className="input-field" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Stock Quantity</label>
                  <input name="stock" type="number" min="0"
                    value={form.stock} onChange={handleChange}
                    placeholder="50" className="input-field" />
                </div>

                <div>
                  {/* Image upload */}
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Image</label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer btn-secondary text-sm py-2 px-4 inline-block">
                      {uploadingImg ? 'Uploading...' : '📷 Choose Image'}
                      <input type="file" accept="image/*" onChange={handleImageUpload}
                        className="hidden" disabled={uploadingImg} />
                    </label>
                    {form.image_url && (
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-blush-50 flex-shrink-0">
                        <img src={getImageSrc(form.image_url)} alt="Preview"
                          className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                  {form.image_url && (
                    <p className="text-xs text-gray-400 mt-1 truncate">{form.image_url}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange}
                  rows={3} placeholder="Brief product description..."
                  className="input-field resize-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Ingredients</label>
                <textarea name="ingredients" value={form.ingredients} onChange={handleChange}
                  rows={2} placeholder="Key ingredients, comma separated..."
                  className="input-field resize-none" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving || uploadingImg} className="btn-primary flex-1">
                  {saving ? 'Saving...' : (editingId ? 'Save Changes' : 'Add Product')}
                </button>
                <button type="button" onClick={() => setShowModal(false)}
                  className="btn-secondary px-6">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
