import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';

export default function ArtisanAnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/artisans/dashboard').then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="p-8 text-stone-500">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold text-forest">Sales &amp; Product Performance</h2>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-beige p-5">
          <h3 className="font-semibold text-stone-800 mb-3">Units Sold per Product</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.productPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sold" fill="#1F4D36" name="Units Sold" radius={[6, 6, 0, 0]} />
                <Bar dataKey="stock" fill="#C99738" name="Remaining Stock" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-beige p-5">
          <h3 className="font-semibold text-stone-800 mb-3">Monthly Revenue Trend (INR)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.salesSeries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#C85A32" name="Revenue (₹)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
