import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Search } from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';

export default function ArtisanDirectoryPage() {
  const [artisans, setArtisans] = useState([]);
  const [categories, setCategories] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [district, setDistrict] = useState('');

  useEffect(() => {
    Promise.all([api.get('/marketplace/categories'), api.get('/monitoring/locations')])
      .then(([cRes, lRes]) => {
        setCategories(cRes.data.categories || []);
        setDistricts(lRes.data.districts || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (district) params.set('district', district);
    api.get(`/marketplace/artisans?${params.toString()}`).then((res) => setArtisans(res.data.artisans || []));
  }, [search, category, district]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-forest">Rural Artisan Directory</h1>
        <p className="text-sm text-stone-600 mt-1">
          Verified master artisans, craft cooperatives, and village workshops across districts.
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-beige grid sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search artisan or village..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
        >
          <option value="">All Craft Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.name}>{c.name}</option>
          ))}
        </select>
        <select
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
        >
          <option value="">All Districts</option>
          {districts.map((d) => (
            <option key={d._id} value={d.name}>{d.name}</option>
          ))}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {artisans.map((art) => (
          <Link
            key={art._id}
            to={`/artisans/${art._id}`}
            className="bg-white rounded-2xl border border-beige p-5 hover:shadow-md transition space-y-3"
          >
            <div className="flex items-center gap-3.5">
              <img
                src={resolveMediaUrl(art.profilePhotoUrl || '/uploads/demo/artisan-avatar.svg')}
                alt={art.fullName}
                className="w-16 h-16 rounded-full object-cover border-2 border-gold"
              />
              <div>
                <div className="font-display font-bold text-lg text-stone-900 flex items-center gap-1.5">
                  {art.fullName}
                  <BadgeCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-xs font-semibold text-terracotta">{art.craftInfo?.categoryName}</div>
                <div className="text-xs text-stone-500">{art.registrationCode}</div>
              </div>
            </div>
            <p className="text-sm text-stone-600 line-clamp-2">{art.craftInfo?.description}</p>
            <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-forest" />
                {art.address?.village}, {art.address?.mandal}, {art.address?.district}
              </span>
              <span className="font-semibold text-forest">{art.craftInfo?.yearsOfExperience} yrs exp</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
