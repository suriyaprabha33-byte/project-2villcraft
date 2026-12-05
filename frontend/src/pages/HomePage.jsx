import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  Palette,
  ShieldCheck,
  Sparkles,
  FileChartColumn,
} from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import { VillCraftLogo, MonitoringEmblem } from '../components/VillCraftBrand';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [artisans, setArtisans] = useState([]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/marketplace/products?limit=8'),
      api.get('/marketplace/categories'),
      api.get('/marketplace/artisans'),
    ])
      .then(([pRes, cRes, aRes]) => {
        setProducts(pRes.data.products || []);
        setCategories(cRes.data.categories || []);
        setArtisans((aRes.data.artisans || []).slice(0, 4));
      })
      .catch(() => {});
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <div>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-forest text-white px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium">
          {toast}
        </div>
      )}

      {/* Hero Section */}
      <section className="craft-pattern-bg border-b border-beige">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-50 border border-terracotta-200 text-terracotta-700 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Rural Handicrafts Marketplace &amp; Monitoring Ecosystem
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold text-forest leading-tight">
              Connecting Rural Artisans to the{' '}
              <span className="text-terracotta">Digital World.</span>
            </h1>

            <p className="text-base sm:text-lg text-stone-700 max-w-2xl leading-relaxed">
              Discover authentic bamboo, terracotta, handloom, lacquerware, and tribal crafts directly
              from verified village workshops — backed by transparent district, mandal, and
              village-level craft development monitoring.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-terracotta text-white font-semibold hover:bg-terracotta-600 shadow-sm transition"
              >
                Explore Handicrafts <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/become-artisan"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest text-white font-semibold hover:bg-forest-700 shadow-sm transition"
              >
                <Palette className="w-4 h-4" /> Register as Artisan
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-stone-300 bg-white text-stone-800 font-semibold hover:bg-beige/50 transition"
              >
                Officer / Admin Portal
              </Link>
            </div>
          </motion.div>

          {/* Brand & Ecosystem Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="bg-white rounded-3xl border border-beige shadow-xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-beige pb-4">
                <VillCraftLogo variant="full" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-2xl bg-terracotta-50 border border-terracotta-100">
                  <div className="font-bold text-terracotta-700 text-lg">12+</div>
                  <div className="text-xs text-stone-600 mt-0.5">Traditional Craft Categories</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-forest-50 border border-forest-100">
                  <div className="font-bold text-forest text-lg">6 Roles</div>
                  <div className="text-xs text-stone-600 mt-0.5">Marketplace to District Officers</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-adminNavy text-white flex items-center gap-4">
                <MonitoringEmblem size={58} showLabel={false} className="shrink-0" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-gold-400">
                    Integrated Craft Governance
                  </div>
                  <div className="text-xs text-slate-200 mt-1 leading-relaxed">
                    Field Monitoring Officers &rarr; Assistant Directors &rarr; Deputy Directors
                    verify units and approve District Monitoring Reports.
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Craft Categories Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-forest">
              Explore Rural Craft Traditions
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Supporting all 12 regional rural handicraft disciplines.
            </p>
          </div>
          <Link to="/explore" className="text-sm font-semibold text-terracotta hover:underline">
            View All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.slice(0, 12).map((cat) => (
            <Link
              key={cat._id}
              to={`/explore?category=${encodeURIComponent(cat.name)}`}
              className="p-3.5 rounded-xl bg-white border border-beige hover:border-terracotta hover:shadow-sm transition text-center"
            >
              <div className="text-xs font-semibold text-stone-800">{cat.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Handicrafts */}
      <section className="bg-beige/40 border-y border-beige py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-7">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-forest">
                Featured Handmade Crafts
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                Crafted in village workshops. Sample demo catalog clearly marked.
              </p>
            </div>
            <Link to="/explore" className="text-sm font-semibold text-terracotta hover:underline">
              Browse Marketplace &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} onNotify={notify} />
            ))}
          </div>
        </div>
      </section>

      {/* Verified Artisans Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-forest">
              Verified Rural Artisans
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Meet the master craftspeople behind VillCraft.
            </p>
          </div>
          <Link to="/artisans" className="text-sm font-semibold text-terracotta hover:underline">
            Artisan Directory &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {artisans.map((art) => (
            <Link
              key={art._id}
              to={`/artisans/${art._id}`}
              className="bg-white rounded-2xl border border-beige p-5 hover:shadow-md transition flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={resolveMediaUrl(art.profilePhotoUrl || '/uploads/demo/artisan-avatar.svg')}
                  alt={art.fullName}
                  className="w-14 h-14 rounded-full object-cover border-2 border-gold"
                />
                <div className="min-w-0">
                  <div className="font-display font-bold text-stone-900 truncate flex items-center gap-1">
                    {art.fullName}
                    <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                  <div className="text-xs text-terracotta font-medium truncate">
                    {art.craftInfo?.categoryName}
                  </div>
                </div>
              </div>
              <p className="text-xs text-stone-600 line-clamp-2">{art.craftInfo?.specialization}</p>
              <div className="mt-auto pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-forest" />
                  {art.address?.village}, {art.address?.district}
                </span>
                <span className="font-semibold text-forest">{art.craftInfo?.yearsOfExperience} yrs</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Monitoring Workflow Summary */}
      <section className="bg-adminNavy text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <ShieldCheck className="w-8 h-8 text-gold-400" />
            <h3 className="font-display text-xl font-bold">Verified Craft Onboarding</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Multi-step artisan registration with workshop photos and field verification ensures
              genuine village craft authenticity for buyers.
            </p>
          </div>
          <div className="space-y-3">
            <FileChartColumn className="w-8 h-8 text-gold-400" />
            <h3 className="font-display text-xl font-bold">Multi-Tier Field Reporting</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Field Monitoring Officers, Assistant Directors, and Deputy Directors collaborate with
              complete audit trails and PDF/Excel exports.
            </p>
          </div>
          <div className="space-y-3">
            <MapPin className="w-8 h-8 text-gold-400" />
            <h3 className="font-display text-xl font-bold">District-to-Village Analytics</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Real-time database insights across districts, mandals, and villages highlight training,
              infrastructure, and scheme needs.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
