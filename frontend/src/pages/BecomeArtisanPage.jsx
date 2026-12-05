import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Upload, ArrowRight, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const STEPS = [
  'Personal Details',
  'Workshop Address',
  'Craft Information',
  'Upload Documents',
  'Review & Submit',
];

export default function BecomeArtisanPage() {
  const { registerArtisan } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    profilePhotoUrl: '',
    village: '',
    mandal: '',
    district: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    pinCode: '',
    categoryName: 'Bamboo and cane crafts',
    specialization: '',
    yearsOfExperience: 5,
    description: '',
    productionCapacity: '',
    workerCount: 2,
    identityDocUrl: '',
    craftPhotoUrls: [],
    workshopPhotoUrls: [],
  });

  useEffect(() => {
    Promise.all([api.get('/marketplace/categories'), api.get('/monitoring/locations')])
      .then(([cRes, lRes]) => {
        setCategories(cRes.data.categories || []);
        setDistricts(lRes.data.districts || []);
      })
      .catch(() => {});
  }, []);

  const uploadFiles = async (files, targetField, multiple = false) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('files', f));
      const { data } = await api.post('/uploads', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const urls = data.urls || [];
      setForm((prev) => ({
        ...prev,
        [targetField]: multiple ? [...prev[targetField], ...urls] : urls[0] || '',
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      await registerArtisan(form);
      navigate('/dashboard/artisan');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Check all required fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-bold text-forest">
          Artisan Registration Portal
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Register your rural craft unit for digital marketplace onboarding and district verification.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-2 mb-8">
        {STEPS.map((label, idx) => (
          <div key={label} className="text-center">
            <div
              className={`h-2 rounded-full mb-2 transition ${
                idx <= step ? 'bg-terracotta' : 'bg-beige'
              }`}
            />
            <span
              className={`text-[11px] font-semibold hidden sm:block ${
                idx === step ? 'text-terracotta' : 'text-stone-500'
              }`}
            >
              {idx + 1}. {label}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-beige shadow-sm p-6 sm:p-8 space-y-6">
        {step === 0 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <h2 className="sm:col-span-2 font-display text-xl font-bold text-forest">
              Step 1: Personal Details
            </h2>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Password (min 6 chars) *</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">Profile Photograph</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => uploadFiles(e.target.files, 'profilePhotoUrl', false)}
                className="text-xs"
              />
              {form.profilePhotoUrl && (
                <span className="ml-2 text-xs text-emerald-700 font-semibold">Uploaded</span>
              )}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <h2 className="sm:col-span-2 font-display text-xl font-bold text-forest">
              Step 2: Village &amp; Workshop Address
            </h2>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Village *</label>
              <input
                type="text"
                required
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Mandal *</label>
              <input
                type="text"
                required
                value={form.mandal}
                onChange={(e) => setForm({ ...form, mandal: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">District *</label>
              <input
                list="district-list"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
              <datalist id="district-list">
                {districts.map((d) => (
                  <option key={d._id} value={d.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">State *</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">PIN Code *</label>
              <input
                type="text"
                required
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <h2 className="sm:col-span-2 font-display text-xl font-bold text-forest">
              Step 3: Craft Information
            </h2>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Craft Category *</label>
              <select
                value={form.categoryName}
                onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Craft Specialization *</label>
              <input
                type="text"
                placeholder="e.g., Etikoppaka Lacquer Toys"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Years of Experience *</label>
              <input
                type="number"
                min={0}
                value={form.yearsOfExperience}
                onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Monthly Production Capacity *</label>
              <input
                type="text"
                placeholder="e.g., 100 units / month"
                value={form.productionCapacity}
                onChange={(e) => setForm({ ...form, productionCapacity: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Workshop Workers</label>
              <input
                type="number"
                min={1}
                value={form.workerCount}
                onChange={(e) => setForm({ ...form, workerCount: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">Artisan Story &amp; Craft Description *</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-forest">
              Step 4: Upload Identity, Craft &amp; Workshop Documents
            </h2>
            {uploading && <p className="text-xs text-terracotta font-semibold">Uploading files...</p>}

            <div className="p-4 rounded-2xl border border-dashed border-stone-300 space-y-2">
              <label className="text-xs font-semibold text-stone-700 flex items-center gap-2">
                <Upload className="w-4 h-4 text-terracotta" /> Identity Verification Document (PDF/Image)
              </label>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => uploadFiles(e.target.files, 'identityDocUrl', false)}
                className="text-xs"
              />
              {form.identityDocUrl && <p className="text-xs text-emerald-700">Uploaded: {form.identityDocUrl}</p>}
            </div>

            <div className="p-4 rounded-2xl border border-dashed border-stone-300 space-y-2">
              <label className="text-xs font-semibold text-stone-700 flex items-center gap-2">
                <Upload className="w-4 h-4 text-terracotta" /> Craft Sample Photographs
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => uploadFiles(e.target.files, 'craftPhotoUrls', true)}
                className="text-xs"
              />
              {form.craftPhotoUrls.length > 0 && (
                <p className="text-xs text-emerald-700">{form.craftPhotoUrls.length} craft photo(s) uploaded</p>
              )}
            </div>

            <div className="p-4 rounded-2xl border border-dashed border-stone-300 space-y-2">
              <label className="text-xs font-semibold text-stone-700 flex items-center gap-2">
                <Upload className="w-4 h-4 text-terracotta" /> Workshop Photographs
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => uploadFiles(e.target.files, 'workshopPhotoUrls', true)}
                className="text-xs"
              />
              {form.workshopPhotoUrls.length > 0 && (
                <p className="text-xs text-emerald-700">{form.workshopPhotoUrls.length} workshop photo(s) uploaded</p>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-forest flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              Step 5: Review &amp; Submit Registration
            </h2>
            <div className="grid sm:grid-cols-2 gap-3 text-sm bg-cream p-4 rounded-2xl border border-beige">
              <div><span className="font-semibold">Name:</span> {form.fullName}</div>
              <div><span className="font-semibold">Phone:</span> {form.phone}</div>
              <div><span className="font-semibold">Email:</span> {form.email}</div>
              <div><span className="font-semibold">Location:</span> {form.village}, {form.mandal}, {form.district}</div>
              <div><span className="font-semibold">Craft:</span> {form.categoryName}</div>
              <div><span className="font-semibold">Specialization:</span> {form.specialization}</div>
              <div><span className="font-semibold">Experience:</span> {form.yearsOfExperience} yrs</div>
              <div><span className="font-semibold">Capacity:</span> {form.productionCapacity}</div>
            </div>
            <p className="text-xs text-stone-600">
              Upon submission, your profile enters <strong>Pending Verification</strong> and will be
              reviewed by authorized district/mandal monitoring officers.
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-beige flex items-center justify-between">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-300 text-sm font-semibold disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setError('');
                if (step === 0 && (!form.fullName.trim() || !form.phone.trim() || !form.email.trim() || form.password.length < 6)) {
                  setError('Please complete full name, phone, valid email, and password (min 6 characters).');
                  return;
                }
                if (step === 1 && (!form.village.trim() || !form.mandal.trim() || !form.district.trim() || !form.pinCode.trim())) {
                  setError('Please enter village, mandal, district, and PIN code.');
                  return;
                }
                if (step === 2 && (!form.specialization.trim() || !form.productionCapacity.trim() || !form.description.trim())) {
                  setError('Please provide craft specialization, monthly capacity, and description.');
                  return;
                }
                setStep((s) => s + 1);
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-terracotta text-white text-sm font-semibold hover:bg-terracotta-600"
            >
              Next Step <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-700 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Artisan Registration'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
