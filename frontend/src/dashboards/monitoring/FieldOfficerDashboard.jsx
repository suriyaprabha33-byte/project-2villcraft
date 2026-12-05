import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPinned, ClipboardList, CheckCircle2, Navigation } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function FieldOfficerDashboard() {
  const [tasks, setTasks] = useState([]);
  const [artisans, setArtisans] = useState([]);
  const [reports, setReports] = useState([]);
  const [gpsStatus, setGpsStatus] = useState('');

  const load = () => {
    Promise.all([
      api.get('/monitoring/tasks'),
      api.get('/artisans/monitoring/list'),
      api.get('/monitoring/reports'),
    ]).then(([tRes, aRes, rRes]) => {
      setTasks(tRes.data.tasks || []);
      setArtisans(aRes.data.artisans || []);
      setReports(rRes.data.reports || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const markTaskComplete = async (id) => {
    await api.patch(`/monitoring/tasks/${id}`, { status: 'completed' });
    load();
  };

  const captureQuickGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus(`GPS Ready: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
      },
      () => setGpsStatus('Location permission denied by browser.')
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-adminNavy text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-gold-400">
            Field Monitoring Officer Portal
          </div>
          <h2 className="font-display text-2xl font-bold mt-1">
            Village-Level Handicrafts Field Monitoring
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={captureQuickGPS}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 text-white text-xs font-semibold"
          >
            <Navigation className="w-4 h-4 text-gold-400" /> Test GPS Capture
          </button>
          <Link
            to="/dashboard/monitoring/inspections"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold text-adminNavy-900 text-xs font-bold"
          >
            <ClipboardList className="w-4 h-4" /> Submit Field Report
          </Link>
        </div>
      </div>

      {gpsStatus && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {gpsStatus}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Daily Field Visit Schedule */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-display font-bold text-adminNavy flex items-center gap-2">
            <MapPinned className="w-5 h-5 text-terracotta" /> Assigned Field Visit Schedule
          </h3>
          {tasks.length === 0 ? (
            <p className="text-xs text-slate-500">No active tasks assigned.</p>
          ) : (
            <div className="space-y-3">
              {tasks.map((t) => (
                <div key={t._id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                  <div className="flex justify-between items-start gap-2">
                    <div className="font-bold text-slate-900">{t.title}</div>
                    <StatusBadge status={t.status} />
                  </div>
                  <p className="text-slate-600">{t.description}</p>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>{t.village}, {t.mandal} &bull; Due {formatDate(t.scheduledDate)}</span>
                    {t.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => markTaskComplete(t._id)}
                        className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Complete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Assigned Village Artisans */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-display font-bold text-adminNavy">
            Assigned Village Artisans ({artisans.length})
          </h3>
          <div className="divide-y divide-slate-100 text-xs">
            {artisans.map((a) => (
              <div key={a._id} className="py-2.5 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">{a.fullName} ({a.registrationCode})</div>
                  <div className="text-slate-500">
                    {a.address?.village} &bull; {a.craftInfo?.categoryName}
                  </div>
                </div>
                <StatusBadge status={a.verificationStatus} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Field Reports */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-adminNavy">My Submitted Field Reports</h3>
          <Link to="/dashboard/monitoring/reports" className="text-xs font-semibold text-terracotta hover:underline">
            Manage All Reports &rarr;
          </Link>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {reports.map((r) => (
            <div key={r._id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-900">{r.reportId}</span> &bull; {r.artisanName} ({r.location?.village})
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
