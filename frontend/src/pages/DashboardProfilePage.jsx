import React, { useEffect, useState } from 'react';
import { Camera, Save, UserRound } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_ARTISAN_AVATAR, getArtisanAvatar } from '../utils/craftMedia';
import { formatRoleLabel } from '../utils/formatters';

export default function DashboardProfilePage() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setFullName(user?.fullName || '');
    setPhone(user?.phone || '');
  }, [user?.fullName, user?.phone]);

  useEffect(() => {
    if (!photo) {
      setPreview('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(photo);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

  const choosePhoto = (event) => {
    const selected = event.target.files?.[0];
    setError('');
    setMessage('');
    if (!selected) return;
    if (!selected.type.startsWith('image/')) {
      setError('Choose an image file (JPEG, PNG, WEBP, or GIF).');
      event.target.value = '';
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError('The image must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }
    setPhoto(selected);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      let avatarUrl = user?.avatarUrl || user?.artisan?.profilePhotoUrl || '';
      if (photo) {
        const formData = new FormData();
        formData.append('files', photo);
        const uploadResponse = await api.post('/uploads', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        avatarUrl = uploadResponse.data.urls?.[0] || '';
        if (!avatarUrl) throw new Error('The uploaded image could not be saved. Please try again.');
      }

      await api.put('/auth/profile', { fullName: fullName.trim(), phone: phone.trim(), avatarUrl });
      await refreshUser();
      setPhoto(null);
      setMessage('Profile updated successfully.');
    } catch (saveError) {
      setError(saveError.response?.data?.message || saveError.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const currentAvatar = preview || getArtisanAvatar({
    profilePhotoUrl: user?.avatarUrl || user?.artisan?.profilePhotoUrl,
  });

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-forest">My Profile</h2>
        <p className="mt-1 text-sm text-stone-600">Update your account details and profile picture.</p>
      </div>

      <form onSubmit={saveProfile} className="bg-white rounded-2xl border border-beige p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative">
            <img
              src={currentAvatar}
              alt={`${user?.fullName || 'Account'} profile`}
              onError={(event) => {
                if (event.currentTarget.src !== DEFAULT_ARTISAN_AVATAR) event.currentTarget.src = DEFAULT_ARTISAN_AVATAR;
              }}
              className="w-28 h-28 rounded-full object-cover border-4 border-beige bg-beige/40"
            />
            <span className="absolute bottom-0 right-0 p-2 rounded-full bg-terracotta text-white shadow">
              <Camera className="w-4 h-4" />
            </span>
          </div>
          <div className="space-y-2">
            <label className="inline-flex cursor-pointer items-center gap-2 px-4 py-2 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-700">
              <UserRound className="w-4 h-4" /> Choose profile picture
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={choosePhoto} className="sr-only" />
            </label>
            <p className="text-xs text-stone-500">JPEG, PNG, WEBP, or GIF. Maximum size: 5 MB.</p>
            {photo && <p className="text-xs text-emerald-700">Selected: {photo.name}</p>}
          </div>
        </div>

        {message && <div role="status" className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-sm">{message}</div>}
        {error && <div role="alert" className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block text-sm font-medium text-stone-700">
            Full name
            <input
              required
              maxLength={120}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="mt-1.5 w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Phone
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-1.5 w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm"
            />
          </label>
          <div className="block text-sm font-medium text-stone-700">
            Email
            <div className="mt-1.5 px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-100 text-sm text-stone-600">{user?.email}</div>
          </div>
          <div className="block text-sm font-medium text-stone-700">
            Account role
            <div className="mt-1.5 px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-100 text-sm text-stone-600">{formatRoleLabel(user?.role)}</div>
          </div>
        </div>

        <div className="flex justify-end border-t border-stone-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta text-white text-sm font-semibold hover:bg-terracotta-600 disabled:opacity-60"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
