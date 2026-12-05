import React from 'react';
import { VillCraftLogo, MonitoringEmblem } from '../components/VillCraftBrand';

export default function AboutVillCraftPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <h1 className="font-display text-4xl font-bold text-forest">About VILLCRAFT</h1>
        <p className="text-base text-stone-600 max-w-2xl mx-auto">
          Connecting Rural Artisans to the Digital World — bridging traditional village craft
          workshops with direct buyers and transparent district-level development monitoring.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-beige p-6 space-y-4">
          <VillCraftLogo variant="full" />
          <h2 className="font-display text-xl font-bold text-terracotta">Marketplace Identity</h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Our marketplace brand features two artisan hands cradling a rural-development leaf
            within a woven circular craft motif, rendered in terracotta, forest green, cream, and gold.
          </p>
        </div>

        <div className="bg-adminNavy text-white rounded-3xl p-6 space-y-4">
          <MonitoringEmblem size={54} />
          <h2 className="font-display text-xl font-bold text-gold-400">Rural Craft Monitoring Identity</h2>
          <p className="text-sm text-slate-200 leading-relaxed">
            An original VillCraft project emblem guiding Field Monitoring Officers, Assistant
            Directors, and Deputy Directors in field inspections, scheme outreach, and district
            development reporting.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-beige p-8 space-y-4">
        <h2 className="font-display text-2xl font-bold text-forest">Core Ecosystem Objectives</h2>
        <ul className="grid sm:grid-cols-2 gap-3 text-sm text-stone-700 list-disc pl-5">
          <li>Promote traditional bamboo, terracotta, wood, handloom, and tribal handicrafts.</li>
          <li>Connect rural artisans directly with domestic and global customers.</li>
          <li>Standardize artisan onboarding, verification, and workshop documentation.</li>
          <li>Enable village-to-district field inspection and multi-tier report approvals.</li>
          <li>Provide real-time district, mandal, and village analytics with PDF &amp; Excel exports.</li>
          <li>Identify infrastructure, machinery, credit, and training needs transparently.</li>
        </ul>
      </div>
    </div>
  );
}
