import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Award, BadgeCheck, MapPin, Users } from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import ProductCard from '../components/ProductCard';
import StatusBadge from '../components/StatusBadge';

export default function ArtisanProfilePage() {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get(`/marketplace/artisans/${id}`).then((res) => {
      setArtisan(res.data.artisan);
      setProducts(res.data.products || []);
    });
  }, [id]);

  if (!artisan) {
    return <div className="max-w-6xl mx-auto p-10 text-center text-stone-500">Loading artisan profile...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="bg-white rounded-3xl border border-beige p-6 sm:p-8 shadow-sm grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-3 flex justify-center">
          <img
            src={resolveMediaUrl(artisan.profilePhotoUrl || '/uploads/demo/artisan-avatar.svg')}
            alt={artisan.fullName}
            className="w-40 h-40 rounded-full object-cover border-4 border-gold shadow-md"
          />
        </div>
        <div className="md:col-span-9 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold text-forest flex items-center gap-2">
              {artisan.fullName}
              {artisan.verificationStatus === 'approved' && (
                <BadgeCheck className="w-6 h-6 text-emerald-600" />
              )}
            </h1>
            <StatusBadge status={artisan.verificationStatus} />
          </div>
          <div className="text-sm font-semibold text-terracotta">
            {artisan.craftInfo?.categoryName} — {artisan.craftInfo?.specialization}
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-4 h-4 text-forest" />
              {artisan.address?.village}, {artisan.address?.mandal} Mandal, {artisan.address?.district},{' '}
              {artisan.address?.state}
            </span>
            <span className="inline-flex items-center gap-1">
              <Award className="w-4 h-4 text-gold-600" />
              {artisan.craftInfo?.yearsOfExperience} years experience
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-4 h-4 text-forest" />
              {artisan.craftInfo?.workerCount || 1} workshop workers &bull; Capacity:{' '}
              {artisan.craftInfo?.productionCapacity}
            </span>
          </div>
          <p className="text-sm text-stone-700 leading-relaxed pt-1">{artisan.craftInfo?.description}</p>
        </div>
      </div>

      {/* Workshop Photos */}
      {artisan.documents?.workshopPhotoUrls?.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-forest">Workshop &amp; Craft Showcase</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {artisan.documents.workshopPhotoUrls.map((url, idx) => (
              <img
                key={idx}
                src={resolveMediaUrl(url)}
                alt="Workshop"
                className="w-full h-52 object-cover rounded-2xl border border-beige bg-white"
              />
            ))}
          </div>
        </div>
      )}

      {/* Artisan's Products */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-forest">
          Crafts by {artisan.fullName}
        </h2>
        {products.length === 0 ? (
          <p className="text-sm text-stone-500">No active products listed yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
