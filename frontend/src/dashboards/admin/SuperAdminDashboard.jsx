import React, { useEffect, useState } from 'react';
import { Shield, Users, Palette, ShoppingBag, Package, ShoppingCart, FileChartColumn, Plus } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../../services/api';
import { formatDate, formatRoleLabel } from '../../utils/formatters';

export default function SuperAdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [newCategory, setNewCategory] = useState('');

  const load = async () => {
    const [ovRes, uRes, cRes, logRes] = await Promise.all([
      api.get('/admin/overview'),
      api.get('/admin/users'),
      api.get('/admin/categories'),
      api.get('/admin/audit-logs'),
    ]);
    setOverview(ovRes.data);
    setUsers(uRes.data.users || []);
    setCategories(cRes.data.categories || []);
    setAuditLogs(logRes.data.logs || []);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleUser = async (id) => {
    await api.patch(`/admin/users/${id}/toggle`);
    load();
  };

  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    await api.post('/admin/categories', { name: newCategory.trim() });
    setNewCategory('');
    load();
  };

  const toggleCategory = async (id) => {
    await api.patch(`/admin/categories/${id}/toggle`);
    load();
  };

  if (!overview) return <div className="p-8 text-slate-500">Loading Platform Command Center...</div>;

  const { stats, districtStats } = overview;

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-adminNavy' },
          { label: 'Artisans (Approved)', value: `${stats.totalArtisans} (${stats.approvedArtisans})`, icon: Palette, color: 'text-emerald-700' },
          { label: 'Customers', value: stats.totalCustomers, icon: ShoppingBag, color: 'text-terracotta' },
          { label: 'Monitoring Officers', value: stats.totalOfficers, icon: Shield, color: 'text-indigo-700' },
          { label: 'Listed Products', value: stats.totalProducts, icon: Package, color: 'text-gold-600' },
          { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, color: 'text-forest' },
          { label: 'Inspection Reports', value: `${stats.totalReports} (${stats.approvedReports} approved)`, icon: FileChartColumn, color: 'text-blue-700' },
          { label: 'Pending Verifications', value: stats.pendingArtisans, icon: Users, color: 'text-amber-600' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <Icon className={`w-5 h-5 ${kpi.color} mb-2`} />
              <div className="text-xl font-bold text-slate-900">{kpi.value}</div>
              <div className="text-xs text-slate-500">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      {/* District-wise Chart & Category Manager */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-display font-bold text-adminNavy mb-4">District-wise Artisan &amp; Worker Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="totalArtisans" fill="#0F2744" name="Artisans" radius={[4, 4, 0, 0]} />
                <Bar dataKey="totalWorkers" fill="#C99738" name="Total Workers" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-display font-bold text-adminNavy">Craft Categories ({categories.length})</h3>
          <form onSubmit={addCategory} className="flex gap-2">
            <input
              type="text"
              placeholder="New category name..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-adminNavy text-white text-xs font-semibold inline-flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
          <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 text-xs">
            {categories.map((c) => (
              <div key={c._id} className="py-2 flex items-center justify-between">
                <span className="font-medium text-slate-800">{c.name}</span>
                <button
                  type="button"
                  onClick={() => toggleCategory(c._id)}
                  className={`px-2 py-0.5 rounded-full font-semibold ${
                    c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {c.isActive ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="font-display font-bold text-adminNavy mb-3">Platform Users</h3>
        <div className="overflow-x-auto max-h-72">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 uppercase text-slate-500 border-b">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Origin</th>
                <th className="p-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="p-3 font-semibold text-slate-900">{u.fullName}</td>
                  <td className="p-3 text-slate-600">{u.email}</td>
                  <td className="p-3">{formatRoleLabel(u.role)}</td>
                  <td className="p-3">{u.isDemo ? 'Demo' : 'Production'}</td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleUser(u._id)}
                      className={`px-2.5 py-0.5 rounded-full font-semibold ${
                        u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Platform Activity Audit Log */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="font-display font-bold text-adminNavy mb-3">Recent Platform Audit Trail</h3>
        <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
          {auditLogs.slice(0, 15).map((log) => (
            <div key={log._id} className="py-2 flex flex-wrap justify-between gap-2">
              <div>
                <span className="font-bold text-adminNavy">{log.action}</span> &bull;{' '}
                <span className="text-slate-700">{log.actorName}</span> ({formatRoleLabel(log.actorRole)})
              </div>
              <span className="text-slate-400">{formatDate(log.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
