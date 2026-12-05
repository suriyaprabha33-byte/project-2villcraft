import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Package, PlusCircle, ShoppingCart, Star, IndianRupee } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';

export default function ArtisanDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/artisans/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-stone-500">Loading Artisan Studio...</div>;
  if (!data) return <div className="p-8 text-red-600">Unable to load artisan dashboard.</div>;

  const { artisan, stats, salesSeries, reviews } = data;

  return (
    <div className="space-y-6">
      {/* Verification & Profile Header */}
      <div className="bg-white rounded-2xl border border-beige p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold text-forest">{artisan.fullName}</h2>
            <StatusBadge status={artisan.verificationStatus} />
          </div>
          <p className="text-xs text-stone-600 mt-1">
            Reg ID: <strong>{artisan.registrationCode}</strong> &bull; {artisan.craftInfo?.categoryName} &bull;{' '}
            {artisan.address?.village}, {artisan.address?.district}
          </p>
          {artisan.verificationStatus !== 'approved' && (
            <p className="text-xs text-amber-700 mt-2 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 inline-block">
              Note: Product publishing is enabled once your registration is approved by district monitoring officers.
            </p>
          )}
        </div>
        <Link
          to="/dashboard/artisan/add-product"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-terracotta text-white text-sm font-semibold hover:bg-terracotta-600"
        >
          <PlusCircle className="w-4 h-4" /> Add Product
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-beige">
          <IndianRupee className="w-5 h-5 text-forest mb-2" />
          <div className="text-2xl font-bold text-stone-900">{formatCurrency(stats.totalEarnings)}</div>
          <div className="text-xs text-stone-500">Total Craft Earnings</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-beige">
          <ShoppingCart className="w-5 h-5 text-terracotta mb-2" />
          <div className="text-2xl font-bold text-stone-900">{stats.totalOrders}</div>
          <div className="text-xs text-stone-500">Orders ({stats.totalUnitsSold} units sold)</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-beige">
          <Package className="w-5 h-5 text-gold-600 mb-2" />
          <div className="text-2xl font-bold text-stone-900">{stats.totalProducts}</div>
          <div className="text-xs text-stone-500">Listed Crafts ({stats.activeProducts} active)</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-beige">
          <Star className="w-5 h-5 text-amber-500 mb-2" />
          <div className="text-2xl font-bold text-stone-900">{stats.averageRating || 'N/A'}</div>
          <div className="text-xs text-stone-500">Customer Rating</div>
        </div>
      </div>

      {/* Sales Chart & Recent Reviews */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-beige p-5">
          <h3 className="font-display font-bold text-lg text-forest mb-4">Monthly Craft Revenue</h3>
          <div className="h-64">
            {salesSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-stone-400">
                No completed orders yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#C85A32" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-beige p-5 space-y-3">
          <h3 className="font-display font-bold text-lg text-forest flex items-center gap-2">
            <BadgeCheck className="w-5 h-5 text-emerald-600" /> Recent Customer Reviews
          </h3>
          {reviews.length === 0 ? (
            <p className="text-sm text-stone-500">No customer reviews yet.</p>
          ) : (
            <div className="space-y-3">
              {reviews.slice(0, 4).map((r) => (
                <div key={r._id} className="p-3 rounded-xl bg-cream border border-beige text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-stone-800">
                    <span>{r.product?.name}</span>
                    <span className="text-amber-600">{r.rating}/5 ★</span>
                  </div>
                  <p className="text-stone-600">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
