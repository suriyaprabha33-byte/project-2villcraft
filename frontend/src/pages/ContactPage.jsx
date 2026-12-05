import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-2 gap-8">
      <div className="space-y-5">
        <h1 className="font-display text-3xl font-bold text-forest">Contact VillCraft</h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          Reach out for artisan onboarding support, bulk craft inquiries, or district monitoring
          coordination.
        </p>
        <div className="space-y-3 text-sm text-stone-700 bg-white p-5 rounded-2xl border border-beige">
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-terracotta" /> support@villcraft.org
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-terracotta" /> +91-800-120-4545
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-terracotta" /> Rural Craft Facilitation Center, Visakhapatnam &amp; East Godavari
          </div>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
        className="bg-white rounded-3xl border border-beige p-6 space-y-4 shadow-sm"
      >
        <h2 className="font-display text-xl font-bold text-forest">Send a Message</h2>
        {sent && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
            Your inquiry has been noted by the VillCraft support desk.
          </div>
        )}
        <input type="text" required placeholder="Your Name" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
        <input type="email" required placeholder="Email Address" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
        <textarea required rows={4} placeholder="How can we help?" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-terracotta text-white font-semibold text-sm hover:bg-terracotta-600"
        >
          <Send className="w-4 h-4" /> Send Inquiry
        </button>
      </form>
    </div>
  );
}
