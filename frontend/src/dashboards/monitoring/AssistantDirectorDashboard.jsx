import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, BadgeCheck, FileChartColumn, ClipboardList } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function AssistantDirectorDashboard() {
  const [artisans, setArtisans] = useState([]);
  const [reports, setReports] = useState([]);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/artisans/monitoring/list'),
      api.get('/monitoring/reports'),
      api.get('/monitoring/tasks'),
    ]).then(([aRes, rRes, tRes]) => {
      setArtisans(aRes.data.artisans || []);
      setReports(rRes.data.reports || []);
      setTasks(tRes.data.tasks || []);
    });
  }, []);

  const pendingArtisans = artisans.filter((a) => a.verificationStatus === 'pending');
  const submittedReports = reports.filter((r) => r.status === 'submitted');
  const returnedReports = reports.filter((r) => r.status === 'returned_for_correction');

  return (
    <div className="space-y-6">
      <div className="bg-adminNavy text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-gold-400">
            Assistant Director Portal
          </div>
          <h2 className="font-display text-2xl font-bold mt-1">
            Handicrafts Field Monitoring &amp; Development
          </h2>
        </div>
        <div className="flex gap-2">
          <Link
            to="/dashboard/monitoring/inspections"
            className="px-4 py-2 rounded-xl bg-gold text-adminNavy-900 text-xs font-bold"
          >
            + New Inspection / Assign Task
          </Link>
          <Link
            to="/dashboard/monitoring/reports"
            className="px-4 py-2 rounded-xl bg-white/15 text-white text-xs font-semibold"
          >
            Review Reports
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <ClipboardCheck className="w-5 h-5 text-adminNavy mb-1.5" />
          <div className="text-2xl font-bold">{artisans.length}</div>
          <div className="text-xs text-slate-500">Artisans in Assigned Mandals</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <BadgeCheck className="w-5 h-5 text-amber-600 mb-1.5" />
          <div className="text-2xl font-bold">{pendingArtisans.length}</div>
          <div className="text-xs text-slate-500">Pending Verifications</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <FileChartColumn className="w-5 h-5 text-blue-700 mb-1.5" />
          <div className="text-2xl font-bold">{submittedReports.length}</div>
          <div className="text-xs text-slate-500">FMO Reports to Review</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <ClipboardList className="w-5 h-5 text-orange-600 mb-1.5" />
          <div className="text-2xl font-bold">{returnedReports.length}</div>
          <div className="text-xs text-slate-500">Returned for Correction</div>
        </div>
      </div>

      {/* Village-wise Artisan Directory & Field Visits */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-adminNavy">Village-wise Artisan Directory</h3>
            <Link to="/dashboard/monitoring/verifications" className="text-xs font-semibold text-terracotta hover:underline">
              Verify Artisans &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 uppercase text-slate-500 border-b">
                <tr>
                  <th className="p-2.5">Artisan</th>
                  <th className="p-2.5">Village / Mandal</th>
                  <th className="p-2.5">Craft</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {artisans.map((a) => (
                  <tr key={a._id}>
                    <td className="p-2.5 font-semibold text-slate-900">{a.fullName}</td>
                    <td className="p-2.5 text-slate-600">{a.address?.village}, {a.address?.mandal}</td>
                    <td className="p-2.5 text-slate-600">{a.craftInfo?.categoryName}</td>
                    <td className="p-2.5"><StatusBadge status={a.verificationStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-display font-bold text-adminNavy">Scheduled Field Visits ({tasks.length})</h3>
          <div className="space-y-2.5 text-xs">
            {tasks.map((t) => (
              <div key={t._id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{t.title}</span>
                  <StatusBadge status={t.status} />
                </div>
                <div className="text-slate-600">
                  Assigned to: {t.assignedTo?.fullName} &bull; {t.village || t.mandal}
                </div>
                <div className="text-slate-400">Due: {formatDate(t.scheduledDate)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
