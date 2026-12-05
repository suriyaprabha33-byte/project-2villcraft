import React, { useEffect, useState } from 'react';
import { BadgeCheck, Check, RotateCcw, X } from 'lucide-react';
import api, { resolveMediaUrl } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

export default function ArtisanVerificationPage() {
  const [artisans, setArtisans] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [remarksMap, setRemarksMap] = useState({});
  const [message, setMessage] = useState('');

  const load = () => {
    const params = filterStatus ? `?status=${filterStatus}` : '';
    api.get(`/artisans/monitoring/list${params}`).then((res) => setArtisans(res.data.artisans || []));
  };

  useEffect(() => {
    load();
  }, [filterStatus]);

  const decide = async (id, status) => {
    try {
      await api.patch(`/artisans/monitoring/${id}/verify`, {
        status,
        remarks: remarksMap[id] || `Marked ${status} by officer`,
      });
      setMessage(`Artisan verification updated to ${status}.`);
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-adminNavy flex items-center gap-2">
          <BadgeCheck className="w-6 h-6 text-emerald-600" /> Artisan Verification Console
        </h2>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="requires_correction">Requires Correction</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {message}
        </div>
      )}

      <div className="space-y-4">
        {artisans.map((art) => (
          <div key={art._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={resolveMediaUrl(art.profilePhotoUrl || '/uploads/demo/artisan-avatar.svg')}
                  alt={art.fullName}
                  className="w-14 h-14 rounded-full object-cover border border-slate-200"
                />
                <div>
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    {art.fullName}
                    <StatusBadge status={art.verificationStatus} />
                  </div>
                  <div className="text-xs text-slate-500">
                    {art.registrationCode} &bull; {art.craftInfo?.categoryName} ({art.craftInfo?.specialization})
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {art.address?.village}, {art.address?.mandal} Mandal, {art.address?.district} &bull; Phone: {art.phone}
                  </div>
                </div>
              </div>
              <div className="text-xs text-slate-500">
                Experience: <strong>{art.craftInfo?.yearsOfExperience} yrs</strong> &bull; Workers:{' '}
                <strong>{art.craftInfo?.workerCount}</strong>
              </div>
            </div>

            <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl">{art.craftInfo?.description}</p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="Officer verification remarks..."
                value={remarksMap[art._id] || ''}
                onChange={(e) => setRemarksMap({ ...remarksMap, [art._id]: e.target.value })}
                className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <button
                type="button"
                onClick={() => decide(art._id, 'approved')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >
                <Check className="w-3.5 h-3.5" /> Approve
              </button>
              <button
                type="button"
                onClick={() => decide(art._id, 'requires_correction')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Request Correction
              </button>
              <button
                type="button"
                onClick={() => decide(art._id, 'rejected')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
              >
                <X className="w-3.5 h-3.5" /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
