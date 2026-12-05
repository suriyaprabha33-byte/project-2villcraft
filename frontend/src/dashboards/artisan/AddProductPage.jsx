import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload } from 'lucide-react';
import api from '../../services/api';

export default function AddProductPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    categoryName: 'Bamboo and cane crafts',
    price: '',
    stock: 10,
    images: [],
    handmadeDetails: '',
    dimensions: '',
    shippingInfo: 'Dispatched within 3-5 working days directly from artisan workshop.',
  });

  useEffect(() => {
    api.get('/marketplace/categories').then((res) => setCategories(res.data.categories || []));
  }, []);

  const handleUpload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('files', f));
      const { data } = await api.post('/uploads', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, images: [...f.images, ...(data.urls || [])] }));
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/artisans/products', form);
      navigate('/dashboard/artisan/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish product');
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-beige p-6 sm:p-8 space-y-5">
      <h2 className="font-display text-2xl font-bold text-forest">Add New Handicraft Product</h2>
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">Product Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Category *</label>
            <select
              value={form.categoryName}
              onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c._id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Price (₹ INR) *</label>
            <input
              type="number"
              required
              min={1}
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Stock Quantity *</label>
            <input
              type="number"
              required
              min={0}
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">Product Description *</label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Handmade Production Details</label>
            <input
              type="text"
              value={form.handmadeDetails}
              onChange={(e) => setForm({ ...form, handmadeDetails: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Product Dimensions</label>
            <input
              type="text"
              placeholder="e.g., 24 cm x 18 cm"
              value={form.dimensions}
              onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl border border-dashed border-stone-300 space-y-2">
          <label className="text-xs font-semibold text-stone-700 flex items-center gap-2">
            <Upload className="w-4 h-4 text-terracotta" /> Upload Product Photographs
          </label>
          <input type="file" multiple accept="image/*" onChange={(e) => handleUpload(e.target.files)} className="text-xs" />
          {uploading && <p className="text-xs text-terracotta">Uploading...</p>}
          {form.images.length > 0 && (
            <p className="text-xs text-emerald-700 font-semibold">{form.images.length} photo(s) attached</p>
          )}
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-terracotta text-white font-semibold text-sm hover:bg-terracotta-600"
        >
          Publish Craft Product
        </button>
      </form>
    </div>
  );
}
