import React, { useEffect, useState } from 'react';
import { Download, FileChartColumn, RotateCcw, CheckCircle2, Send, Eye } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatRoleLabel } from '../../utils/formatters';

export default function MonitoringReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [selected, setSelected] = useState(null);
  const [approvals, setApprovals] = useState([]);
  const [remarks, setRemarks] = useState('');
  const [correctionObs, setCorrectionObs] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [message, setMessage] = useState('');

  const loadReports = () => {
    const query = statusFilter ? `?status=${statusFilter}` : '';
    api.get(`/monitoring/reports${query}`).then((res) => setReports(res.data.reports || []));
  };

  useEffect(() => {
    loadReports();
  }, [statusFilter]);

  const openReport = async (id) => {
    const { data } = await api.get(`/monitoring/reports/${id}`);
    setSelected(data.report);
    setApprovals(data.approvals || []);
    setCorrectionObs(data.report.observations || '');
    setRemarks('');
  };

  const handleReview = async (decision) => {
    if (!selected) return;
    try {
      await api.patch(`/monitoring/reports/${selected._id}/review`, {
        decision,
        remarks: remarks || `Action: ${decision}`,
      });
      setMessage(`Report ${selected.reportId} updated (${decision.replace(/_/g, ' ')}).`);
      loadReports();
      openReport(selected._id);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Action failed');
    }
  };

  const handleResubmit = async () => {
    if (!selected) return;
    try {
      await api.put(`/monitoring/reports/${selected._id}/resubmit`, {
        observations: correctionObs,
        correctionNote: remarks || 'Corrected and resubmitted',
        resubmit: true,
      });
      setMessage(`Report ${selected.reportId} corrected and resubmitted.`);
      loadReports();
      openReport(selected._id);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Resubmit failed');
    }
  };

  const downloadPdf = async (report) => {
    try {
      const res = await api.get(`/monitoring/reports/${report._id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.reportId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setMessage('Unable to download PDF report.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-adminNavy flex items-center gap-2">
          <FileChartColumn className="w-6 h-6 text-gold-600" />
          Monitoring Reports &amp; Approval Workflow
        </h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="">All Report Statuses</option>
          <option value="draft">Draft</option>
          <option value="submitted">Submitted</option>
          <option value="under_review">Under Review</option>
          <option value="returned_for_correction">Returned for Correction</option>
          <option value="approved">Approved</option>
        </select>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {message}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Reports List */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
          {reports.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No inspection reports found in your scope.</p>
          ) : (
            reports.map((r) => (
              <div
                key={r._id}
                onClick={() => openReport(r._id)}
                className={`p-4 cursor-pointer hover:bg-slate-50 transition ${
                  selected?._id === r._id ? 'bg-adminNavy-50 border-l-4 border-adminNavy' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-adminNavy">{r.reportId}</span>
                  <StatusBadge status={r.status} />
                </div>
                <div className="text-xs font-semibold text-slate-800 mt-1">
                  {r.artisanName} — {r.craftCategory}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 flex justify-between">
                  <span>{r.location?.village}, {r.location?.district}</span>
                  <span>{formatDate(r.inspectionDate)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Selected Report Detail & Workflow Actions */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          {!selected ? (
            <div className="text-center py-14 text-slate-400 text-sm flex flex-col items-center gap-2">
              <Eye className="w-8 h-8" />
              Select an inspection report on the left to inspect details, audit trail, and approval controls.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-xl font-bold text-adminNavy">{selected.reportId}</h3>
                    <StatusBadge status={selected.status} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Submitted by {selected.officerName} ({formatRoleLabel(selected.designation)}) on{' '}
                    {formatDate(selected.inspectionDate)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadPdf(selected)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-adminNavy text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> PDF Report
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl">
                <div><strong>Artisan:</strong> {selected.artisanName} ({selected.artisanRegistrationId})</div>
                <div><strong>Location:</strong> {selected.location?.village}, {selected.location?.mandal}, {selected.location?.district}</div>
                <div><strong>Craft:</strong> {selected.craftCategory}</div>
                <div><strong>Production Status:</strong> {selected.productionStatus?.replace(/_/g, ' ')}</div>
                <div><strong>Workers:</strong> {selected.numberOfWorkers}</div>
                <div><strong>GPS:</strong> {selected.location?.gpsCoordinates?.lat ? `${selected.location.gpsCoordinates.lat}, ${selected.location.gpsCoordinates.lng}` : 'Not captured'}</div>
                <div className="sm:col-span-2"><strong>Machinery &amp; Infra:</strong> {selected.machineryAndInfrastructure}</div>
                <div className="sm:col-span-2"><strong>Marketing / Financial Challenges:</strong> {selected.marketingChallenges} / {selected.financialChallenges}</div>
                <div className="sm:col-span-2"><strong>Training Requirements:</strong> {selected.trainingRequirements}</div>
                <div className="sm:col-span-2"><strong>Observations:</strong> {selected.observations}</div>
                <div className="sm:col-span-2"><strong>Recommendations:</strong> {selected.recommendations}</div>
              </div>

              {/* Correction & Resubmit for Authoring Officer */}
              {['returned_for_correction', 'draft'].includes(selected.status) &&
                String(selected.submittedBy?._id || selected.submittedBy) === String(user?.id || user?._id) && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                    <div className="text-xs font-bold text-amber-800">
                      Correction &amp; Resubmission Required
                    </div>
                    <textarea
                      rows={2}
                      value={correctionObs}
                      onChange={(e) => setCorrectionObs(e.target.value)}
                      className="w-full p-2 rounded-lg border border-amber-200 text-xs bg-white"
                      placeholder="Update observations..."
                    />
                    <button
                      type="button"
                      onClick={handleResubmit}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold"
                    >
                      Save Corrections &amp; Resubmit
                    </button>
                  </div>
                )}

              {/* Reviewer Controls (AD / DD / Super Admin) */}
              {['assistant_director', 'deputy_director', 'super_admin'].includes(user?.role) &&
                selected.status !== 'approved' && (
                  <div className="p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="text-xs font-bold text-adminNavy uppercase">Officer Review Action</div>
                    <input
                      type="text"
                      placeholder="Enter review remarks or correction instructions..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                    <div className="flex flex-wrap gap-2">
                      {['assistant_director', 'super_admin'].includes(user?.role) && (
                        <button
                          type="button"
                          onClick={() => handleReview('forward_to_dd')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                        >
                          <Send className="w-3.5 h-3.5" /> Forward to Deputy Director
                        </button>
                      )}
                      {['deputy_director', 'super_admin'].includes(user?.role) && (
                        <button
                          type="button"
                          onClick={() => handleReview('approve')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve into District Report
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleReview('return_for_correction')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-600 text-white text-xs font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Return for Correction
                      </button>
                    </div>
                  </div>
                )}

              {/* Audit Trail */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Approval &amp; Submission Audit Trail
                </h4>
                <div className="space-y-2 border-l-2 border-gold pl-4">
                  {approvals.map((a) => (
                    <div key={a._id} className="text-xs">
                      <div className="font-semibold text-slate-900">
                        {a.action.replace(/_/g, ' ').toUpperCase()} — {a.actorName} ({formatRoleLabel(a.actorRole)})
                      </div>
                      <div className="text-slate-500">
                        {a.fromStatus} &rarr; {a.toStatus} &bull; {formatDate(a.createdAt)}
                      </div>
                      {a.remarks && <div className="text-slate-700 italic">"{a.remarks}"</div>}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
