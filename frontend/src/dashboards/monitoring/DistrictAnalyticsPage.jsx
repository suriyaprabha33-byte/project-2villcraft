import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Download, FileSpreadsheet, ChartNoAxesCombined } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DistrictMap from '../../components/DistrictMap';

const CHART_COLORS = ['#0F2744', '#C85A32', '#1F6E4A', '#C99738', '#4F46E5', '#0D9488'];

export default function DistrictAnalyticsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [districts, setDistricts] = useState([]);
  const [districtFilter, setDistrictFilter] = useState('');

  useEffect(() => {
    if (user?.role === 'super_admin') {
      api.get('/monitoring/locations').then((res) => setDistricts(res.data.districts || [])).catch(() => {});
    }
  }, [user?.role]);

  useEffect(() => {
    const query = districtFilter ? `?district=${encodeURIComponent(districtFilter)}` : '';
    api.get(`/analytics/overview${query}`).then((res) => setData(res.data));
  }, [districtFilter]);

  const exportFile = async (type) => {
    const query = districtFilter ? `?district=${encodeURIComponent(districtFilter)}` : '';
    const endpoint = type === 'pdf' ? `/analytics/export/pdf${query}` : `/analytics/export/excel${query}`;
    const res = await api.get(endpoint, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = type === 'pdf' ? 'VillCraft-Analytics-Report.pdf' : 'VillCraft-Analytics.xlsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  if (!data) return <div className="p-8 text-slate-500">Computing analytics from database...</div>;

  const { charts, mapMarkers, scopeLabel, officerActivity, infrastructureNeeds } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-adminNavy flex items-center gap-2">
            <ChartNoAxesCombined className="w-6 h-6 text-gold-600" />
            Development Analytics &amp; Reports ({scopeLabel})
          </h2>
          <p className="text-xs text-slate-500">Live aggregations from MongoDB collections.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user?.role === 'super_admin' && (
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
            >
              <option value="">All Districts</option>
              {districts.map((d) => (
                <option key={d._id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => exportFile('pdf')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-adminNavy text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
          <button
            type="button"
            onClick={() => exportFile('excel')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bar Chart: Mandal Artisans */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-sm text-adminNavy mb-3">Mandal-wise Artisan &amp; Employment Statistics</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.artisansByMandal}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#0F2744" name="Units" radius={[4, 4, 0, 0]} />
                <Bar dataKey="workers" fill="#C99738" name="Workers" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Craft Categories */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-sm text-adminNavy mb-3">Craft-Category Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.artisansByCategory}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label={({ name, count }) => `${name.slice(0, 14)} (${count})`}
                >
                  {charts.artisansByCategory.map((_entry, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart: Sales Trend */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-sm text-adminNavy mb-3">Monthly Marketplace Sales (INR)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.salesTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#C85A32" strokeWidth={3} name="Revenue ₹" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* OpenStreetMap Cluster Map */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-sm text-adminNavy mb-3">Village Craft Cluster Map</h3>
          <DistrictMap markers={mapMarkers} height="256px" />
        </div>
      </div>

      {/* Tables: Village Stats & Infrastructure Needs */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-sm text-adminNavy mb-3">Village-wise Craft Summary</h3>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 uppercase text-slate-500 border-b">
              <tr>
                <th className="p-2.5">Village</th>
                <th className="p-2.5">Mandal</th>
                <th className="p-2.5">District</th>
                <th className="p-2.5">Artisans</th>
                <th className="p-2.5">Workers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {charts.artisansByVillage.map((v) => (
                <tr key={v.name}>
                  <td className="p-2.5 font-semibold">{v.name}</td>
                  <td className="p-2.5">{v.mandal}</td>
                  <td className="p-2.5">{v.district}</td>
                  <td className="p-2.5">{v.total}</td>
                  <td className="p-2.5">{v.workers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-semibold text-sm text-adminNavy">Officer Activity &amp; Infrastructure Needs</h3>
          <div className="space-y-1.5 text-xs">
            {officerActivity.map((o) => (
              <div key={o.officerName} className="flex justify-between p-2 rounded bg-slate-50">
                <span className="font-medium">{o.officerName}</span>
                <span>{o.reportsCount} reports / {o.approvedCount} approved</span>
              </div>
            ))}
          </div>
          {infrastructureNeeds.length > 0 && (
            <div className="pt-2 border-t border-slate-100 text-xs space-y-1">
              <div className="font-bold text-slate-700">Infrastructure Requests</div>
              {infrastructureNeeds.map((n, idx) => (
                <div key={idx} className="text-slate-600">
                  &bull; <strong>{n.village}</strong>: {n.need}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
