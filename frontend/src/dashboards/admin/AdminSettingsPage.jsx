import React, { useEffect, useState } from 'react';
import { Settings } from 'lucide-react';
import api from '../../services/api';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then((res) => setSettings(res.data.settings));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved(false);
    await api.put('/admin/settings', settings);
    setSaved(true);
  };

  if (!settings) return <div className="p-8 text-slate-500">Loading settings...</div>;

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
      <h2 className="font-display text-2xl font-bold text-adminNavy flex items-center gap-2">
        <Settings className="w-6 h-6 text-gold-600" /> Platform Settings
      </h2>

      {saved && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          Platform settings saved to database.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4 text-sm">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Platform Name</label>
          <input
            type="text"
            value={settings.platformName}
            onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
          <input
            type="text"
            value={settings.tagline}
            onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Commission (%)</label>
            <input
              type="number"
              value={settings.commissionPercent}
              onChange={(e) => setSettings({ ...settings, commissionPercent: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Flat Shipping (₹)</label>
            <input
              type="number"
              value={settings.shippingFlatFee}
              onChange={(e) => setSettings({ ...settings, shippingFlatFee: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Free Shipping Over (₹)</label>
            <input
              type="number"
              value={settings.freeShippingThreshold}
              onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
        </div>
        <div className="flex items-center gap-6 text-xs pt-2">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.allowNewArtisanRegistrations}
              onChange={(e) => setSettings({ ...settings, allowNewArtisanRegistrations: e.target.checked })}
            />
            Allow New Artisan Registrations
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
            />
            Maintenance Mode
          </label>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-adminNavy text-white font-semibold text-sm hover:bg-adminNavy-700"
        >
          Save Platform Configuration
        </button>
      </form>
    </div>
  );
}
