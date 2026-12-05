import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileSpreadsheet, ShieldCheck, BadgeCheck, FileChartColumn, ClipboardList } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../../services/api';
import DistrictMap from '../../components/DistrictMap';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency } from '../../utils/formatters';

export default function DeputyDirectorDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [reports, setReports] = useState([]);
  const [officers, setOfficers] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview'),
      api.get('/monitoring/reports'),
      api.get('/admin/officers'),
    ]).then(([aRes, rRes, oRes]) => {
      setAnalytics(aRes.data);
      setReports(rRes.data.reports || []);
      setOfficers(oRes.data.officers || []);
    });
  }, []);

  const downloadExport = async (type) => {
    const endpoint = type === 'pdf' ? '/analytics/export/pdf' : '/analytics/export/excel';
    const res = await api.get(endpoint, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = type === 'pdf' ? 'VillCraft-District-Report.pdf' : 'VillCraft-District-Analytics.xlsx';
    a.click();
  };

  if (!analytics) return <div className="p-8 text-slate-500">Loading District Monitoring Dashboard...</div>;

  const { summary, charts, officerActivity, infrastructureNeeds, mapMarkers, scopeLabel } = analytics;
  const pendingApprovalReports = reports.filter((r) => r.status === 'under_review');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-adminNavy text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-gold-400">
            Assigned Jurisdiction: {scopeLabel}
          </div>
          <h2 className="font-display text-2xl font-bold mt-1">
            District Handicrafts Development &amp; Monitoring
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadExport('pdf')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gold text-adminNavy-900 text-xs font-bold"
          >
            <Download className="w-4 h-4" /> District PDF Report
          </button>
          <button
            type="button"
            onClick={() => downloadExport('excel')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            <FileSpreadsheet className="w-4 h-4" /> Export Excel
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Artisans', value: summary.totalArtisans, icon: ShieldCheck },
          { label: 'Verified Artisans', value: summary.verifiedArtisans, icon: BadgeCheck },
          { label: 'Pending Verifications', value: summary.pendingArtisans, icon: ClipboardList },
          { label: 'Products in District', value: summary.totalProducts, icon: FileChartColumn },
          { label: 'Platform Sales', value: formatCurrency(summary.totalSalesRevenue), icon: ShieldCheck },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <Icon className="w-5 h-5 text-adminNavy mb-1.5" />
              <div className="text-xl font-bold text-slate-900">{k.value}</div>
              <div className="text-xs text-slate-500">{k.label}</div>
            </div>
          );
        })}
      </div>

      {/* Mandal Stats Chart + District Map */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-display font-bold text-adminNavy mb-3">Mandal-wise Artisan &amp; Worker Statistics</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.artisansByMandal}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#0F2744" name="Artisan Units" radius={[4, 4, 0, 0]} />
                <Bar dataKey="workers" fill="#1F6E4A" name="Craft Workers" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-display font-bold text-adminNavy">District Craft Cluster Map</h3>
          <DistrictMap markers={mapMarkers} height="288px" />
        </div>
      </div>

      {/* Pending Report Approvals & Officer Activity */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-adminNavy">
              Reports Awaiting Deputy Director Approval ({pendingApprovalReports.length})
            </h3>
            <Link to="/dashboard/monitoring/reports" className="text-xs font-semibold text-terracotta hover:underline">
              Review All &rarr;
            </Link>
          </div>
          {pendingApprovalReports.length === 0 ? (
            <p className="text-xs text-slate-500">All forwarded reports have been processed.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {pendingApprovalReports.map((r) => (
                <div key={r._id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900">{r.reportId} — {r.artisanName}</div>
                    <div className="text-slate-500">{r.location?.village}, {r.location?.mandal} &bull; {r.officerName}</div>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-display font-bold text-adminNavy">Officer Activity &amp; Infrastructure Needs</h3>
          <div className="text-xs space-y-2">
            {officerActivity.map((o) => (
              <div key={o.officerName} className="p-2.5 rounded-xl bg-slate-50 flex justify-between">
                <span className="font-semibold text-slate-800">{o.officerName}</span>
                <span className="text-emerald-700 font-bold">{o.reportsCount} reports ({o.approvedCount} approved)</span>
              </div>
            ))}
            {officers.length > 0 && (
              <div className="text-[11px] text-slate-500 pt-1">
                Active district officers tracked: {officers.length}
              </div>
            )}
          </div>

          {infrastructureNeeds.length > 0 && (
            <div className="pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-700 mb-1.5">Identified Infrastructure Needs</div>
              <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                {infrastructureNeeds.map((item, idx) => (
                  <li key={idx}>
                    <strong>{item.village}:</strong> {item.need} ({item.artisan})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
