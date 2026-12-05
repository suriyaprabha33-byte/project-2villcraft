import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function ExploreHandicraftsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    district: searchParams.get('district') || '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
  });

  useEffect(() => {
    Promise.all([api.get('/marketplace/categories'), api.get('/monitoring/locations')])
      .then(([cRes, lRes]) => {
        setCategories(cRes.data.categories || []);
        setDistricts(lRes.data.districts || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    api
      .get(`/marketplace/products?${params.toString()}`)
      .then((res) => setProducts(res.data.products || []))
      .finally(() => setLoading(false));
  }, [filters]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-forest text-white px-4 py-2.5 rounded-xl shadow-lg text-sm">
          {toast}
        </div>
      )}

      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-forest">Explore Rural Handicrafts</h1>
        <p className="text-sm text-stone-600 mt-1">
          Filter authentic crafts by category, price range, and artisan district.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-beige p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shadow-sm">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search crafts, villages..."
            value={filters.search}
            onChange={(e) => {
              setFilters((f) => ({ ...f, search: e.target.value }));
              setSearchParams({});
            }}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/40"
          />
        </div>

        <select
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={filters.district}
          onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
        >
          <option value="">All Districts</option>
          {districts.map((d) => (
            <option key={d._id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            value={filters.minPrice}
            onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
            className="w-1/2 px-2.5 py-2 rounded-xl border border-stone-200 text-sm"
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={filters.maxPrice}
            onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
            className="w-1/2 px-2.5 py-2 rounded-xl border border-stone-200 text-sm"
          />
        </div>

        <select
          value={filters.sort}
          onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
        >
          <option value="newest">Newest First</option>
          <option value="popular">Most Popular</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-beige/60 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-beige">
          <SlidersHorizontal className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <p className="text-stone-600 font-medium">No handicrafts match your current filters.</p>
          <button
            type="button"
            onClick={() =>
              setFilters({ search: '', category: '', district: '', minPrice: '', maxPrice: '', sort: 'newest' })
            }
            className="mt-3 px-4 py-2 rounded-xl bg-terracotta text-white text-sm font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} onNotify={notify} />
          ))}
        </div>
      )}
    </div>
  );
}
