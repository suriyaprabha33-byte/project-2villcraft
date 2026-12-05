import React, { useEffect, useState } from 'react';
import { Users, UserPlus } from 'lucide-react';
import api from '../../services/api';
import { formatRoleLabel } from '../../utils/formatters';

export default function OfficerManagementPage() {
  const [officers, setOfficers] = useState([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    designation: 'field_officer',
    district: 'Visakhapatnam',
    mandals: '',
    villages: '',
  });

  const load = () => {
    api.get('/admin/officers').then((res) => setOfficers(res.data.officers || []));
  };

  useEffect(() => {
    load();
  }, []);

  const createOfficer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/officers', {
        ...form,
        mandals: form.mandals.split(',').map((s) => s.trim()).filter(Boolean),
        villages: form.villages.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setMessage('Officer account created and district/area assigned.');
      setForm({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        designation: 'field_officer',
        district: 'Visakhapatnam',
        mandals: '',
        villages: '',
      });
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create officer');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold text-adminNavy flex items-center gap-2">
        <Users className="w-6 h-6 text-gold-600" /> Officer Management &amp; Jurisdiction Assignment
      </h2>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {message}
        </div>
      )}

      <form onSubmit={createOfficer} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-sm text-adminNavy flex items-center gap-1.5">
          <UserPlus className="w-4 h-4 text-terracotta" /> Create New Department Officer
        </h3>
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <input
            type="email"
            required
            placeholder="Official Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Initial Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <select
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option value="deputy_director">Deputy Director</option>
            <option value="assistant_director">Assistant Director</option>
            <option value="field_officer">Field Monitoring Officer</option>
          </select>
          <input
            type="text"
            required
            placeholder="Assigned District"
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <input
            type="text"
            placeholder="Mandals (comma-separated)"
            value={form.mandals}
            onChange={(e) => setForm({ ...form, mandals: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <input
            type="text"
            placeholder="Villages (comma-separated, for FMO)"
            value={form.villages}
            onChange={(e) => setForm({ ...form, villages: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-adminNavy text-white font-semibold hover:bg-adminNavy-700"
          >
            Create &amp; Assign Officer
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 uppercase text-slate-500 border-b">
            <tr>
              <th className="p-3.5">Emp Code</th>
              <th className="p-3.5">Officer Name</th>
              <th className="p-3.5">Designation</th>
              <th className="p-3.5">District</th>
              <th className="p-3.5">Mandals / Villages</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {officers.map((o) => (
              <tr key={o._id}>
                <td className="p-3.5 font-mono font-semibold text-adminNavy">{o.employeeCode}</td>
                <td className="p-3.5 font-semibold text-slate-900">
                  {o.user?.fullName}
                  <div className="text-[11px] font-normal text-slate-500">{o.user?.email}</div>
                </td>
                <td className="p-3.5">{formatRoleLabel(o.designation)}</td>
                <td className="p-3.5 font-semibold">{o.assignment?.district || 'Unassigned'}</td>
                <td className="p-3.5 text-slate-600">
                  {o.assignment?.mandals?.join(', ') || 'All'}{' '}
                  {o.assignment?.villages?.length > 0 && `(${o.assignment.villages.join(', ')})`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
