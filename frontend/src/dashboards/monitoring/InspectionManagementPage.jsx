import React, { useEffect, useState } from 'react';
import { ClipboardList, Navigation, Upload, CalendarPlus } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function InspectionManagementPage() {
  const { user } = useAuth();
  const [artisans, setArtisans] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    artisanId: '',
    productionStatus: 'active_growing',
    numberOfWorkers: 4,
    machineryAndInfrastructure: '',
    marketingChallenges: '',
    financialChallenges: '',
    trainingRequirements: '',
    schemeAwarenessStatus: 'Aware',
    artisanFeedback: '',
    photographs: [],
    inspectionDate: new Date().toISOString().slice(0, 10),
    observations: '',
    officerRemarks: '',
    recommendations: '',
    gpsLat: '',
    gpsLng: '',
    submitImmediately: true,
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    district: user?.assignment?.district || 'Visakhapatnam',
    mandal: '',
    village: '',
    scheduledDate: new Date().toISOString().slice(0, 10),
    priority: 'medium',
  });

  useEffect(() => {
    api.get('/artisans/monitoring/list').then((res) => {
      const list = res.data.artisans || [];
      setArtisans(list);
      if (list[0]) setForm((f) => ({ ...f, artisanId: list[0]._id }));
    });
    if (['deputy_director', 'assistant_director', 'super_admin'].includes(user?.role)) {
      api.get('/admin/officers').then((res) => setOfficers(res.data.officers || [])).catch(() => {});
    }
  }, [user?.role]);

  const captureGPS = () => {
    if (!navigator.geolocation) return setMessage('Geolocation unavailable');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          gpsLat: pos.coords.latitude.toFixed(6),
          gpsLng: pos.coords.longitude.toFixed(6),
        }));
        setMessage('GPS coordinates captured with browser permission.');
      },
      () => setMessage('GPS permission denied.')
    );
  };

  const handlePhotoUpload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('files', f));
      const { data } = await api.post('/uploads', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, photographs: [...f.photographs, ...(data.urls || [])] }));
    } finally {
      setUploading(false);
    }
  };

  const submitInspection = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/monitoring/reports', form);
      setMessage(`Inspection report ${data.report.reportId} (${data.report.status}) saved!`);
      setForm((f) => ({
        ...f,
        machineryAndInfrastructure: '',
        observations: '',
        recommendations: '',
      }));
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to submit report');
    }
  };

  const assignTask = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/monitoring/tasks', taskForm);
      setMessage(`Inspection task ${data.task.taskCode} assigned!`);
      setTaskForm((t) => ({ ...t, title: '', description: '' }));
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to assign task');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold text-adminNavy flex items-center gap-2">
        <ClipboardList className="w-6 h-6 text-gold-600" /> Field Inspection &amp; Task Management
      </h2>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {message}
        </div>
      )}

      {/* Inspection Submission Form (for FMO / AD / Super Admin) */}
      {['field_officer', 'assistant_director', 'super_admin'].includes(user?.role) && (
        <form onSubmit={submitInspection} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-lg text-adminNavy">
              Field Inspection Report Form
            </h3>
            <button
              type="button"
              onClick={captureGPS}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-adminNavy text-white text-xs font-semibold"
            >
              <Navigation className="w-3.5 h-3.5 text-gold-400" /> Capture GPS Location
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-sm">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Artisan Unit *</label>
              <select
                required
                value={form.artisanId}
                onChange={(e) => setForm({ ...form, artisanId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {artisans.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.fullName} ({a.registrationCode}) — {a.address?.village}, {a.craftInfo?.categoryName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Inspection Date *</label>
              <input
                type="date"
                required
                value={form.inspectionDate}
                onChange={(e) => setForm({ ...form, inspectionDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Production Status *</label>
              <select
                value={form.productionStatus}
                onChange={(e) => setForm({ ...form, productionStatus: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="active_growing">Active &amp; Growing</option>
                <option value="stable">Stable</option>
                <option value="seasonal_slowdown">Seasonal Slowdown</option>
                <option value="needs_support">Needs Support</option>
                <option value="stalled">Stalled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Number of Workers *</label>
              <input
                type="number"
                min={1}
                required
                value={form.numberOfWorkers}
                onChange={(e) => setForm({ ...form, numberOfWorkers: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GPS Lat / Lng</label>
              <input
                type="text"
                readOnly
                value={form.gpsLat ? `${form.gpsLat}, ${form.gpsLng}` : 'Click Capture GPS'}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Machinery &amp; Infrastructure *</label>
              <input
                type="text"
                required
                value={form.machineryAndInfrastructure}
                onChange={(e) => setForm({ ...form, machineryAndInfrastructure: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Marketing Challenges</label>
              <input
                type="text"
                value={form.marketingChallenges}
                onChange={(e) => setForm({ ...form, marketingChallenges: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Financial Challenges</label>
              <input
                type="text"
                value={form.financialChallenges}
                onChange={(e) => setForm({ ...form, financialChallenges: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Training Requirements</label>
              <input
                type="text"
                value={form.trainingRequirements}
                onChange={(e) => setForm({ ...form, trainingRequirements: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Field Observations *</label>
              <textarea
                required
                rows={2}
                value={form.observations}
                onChange={(e) => setForm({ ...form, observations: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Recommendations *</label>
              <input
                type="text"
                required
                value={form.recommendations}
                onChange={(e) => setForm({ ...form, recommendations: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Officer Remarks</label>
              <input
                type="text"
                value={form.officerRemarks}
                onChange={(e) => setForm({ ...form, officerRemarks: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <Upload className="w-4 h-4 text-terracotta" />
              <span>Attach Inspection Photos</span>
              <input type="file" multiple accept="image/*" onChange={(e) => handlePhotoUpload(e.target.files)} className="text-xs" />
              {uploading && <span className="text-terracotta">Uploading...</span>}
              {form.photographs.length > 0 && <span className="text-emerald-700 font-semibold">{form.photographs.length} attached</span>}
            </label>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-adminNavy text-white text-sm font-semibold hover:bg-adminNavy-700"
            >
              Submit Inspection Report
            </button>
          </div>
        </form>
      )}

      {/* Assign Inspection Task (DD / AD / Super Admin) */}
      {['deputy_director', 'assistant_director', 'super_admin'].includes(user?.role) && (
        <form onSubmit={assignTask} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-lg text-adminNavy flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-emerald-600" /> Assign Field Inspection Task
          </h3>
          <div className="grid sm:grid-cols-3 gap-3 text-sm">
            <input
              type="text"
              required
              placeholder="Task Title"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Officer User ID (or select below)"
              value={taskForm.assignedTo}
              onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="date"
              value={taskForm.scheduledDate}
              onChange={(e) => setTaskForm({ ...taskForm, scheduledDate: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            {officers.length > 0 && (
              <select
                onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
              >
                <option value="">-- Quick Select District Officer --</option>
                {officers.map((o) => (
                  <option key={o._id} value={o.user?._id}>
                    {o.user?.fullName} ({o.designation}) — {o.assignment?.district}
                  </option>
                ))}
              </select>
            )}
            <input
              type="text"
              placeholder="Mandal"
              value={taskForm.mandal}
              onChange={(e) => setTaskForm({ ...taskForm, mandal: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Village"
              value={taskForm.village}
              onChange={(e) => setTaskForm({ ...taskForm, village: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={taskForm.priority}
              onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent</option>
            </select>
            <textarea
              required
              rows={2}
              placeholder="Inspection instructions & checklist details..."
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
          >
            Assign Task
          </button>
        </form>
      )}
    </div>
  );
}
