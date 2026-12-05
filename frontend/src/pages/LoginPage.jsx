import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { useAuth, ROLE_DASHBOARD_MAP } from '../context/AuthContext';
import { VillCraftLogo } from '../components/VillCraftBrand';

const DEMO_ACCOUNTS = [
  { role: 'Super Admin', email: 'admin@villcraft.demo' },
  { role: 'Deputy Director (Vizag)', email: 'dd.vizag@villcraft.demo' },
  { role: 'Assistant Director (Vizag)', email: 'ad.vizag@villcraft.demo' },
  { role: 'Field Monitoring Officer', email: 'fmo.etikoppaka@villcraft.demo' },
  { role: 'Artisan / Seller', email: 'artisan.etikoppaka@villcraft.demo' },
  { role: 'Customer', email: 'customer@villcraft.demo' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(ROLE_DASHBOARD_MAP[user.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] craft-pattern-bg flex items-center justify-center p-4 py-12">
      <div className="max-w-4xl w-full grid md:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="md:col-span-7 bg-white rounded-3xl border border-beige shadow-md p-6 sm:p-8 space-y-5"
        >
          <VillCraftLogo variant="compact" />
          <div>
            <h1 className="font-display text-2xl font-bold text-forest">Sign In to VillCraft</h1>
            <p className="text-xs text-stone-500 mt-0.5">
              Access your customer account, artisan studio, or monitoring officer portal.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-terracotta text-white font-semibold text-sm hover:bg-terracotta-600 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>

          <div className="text-xs text-center text-stone-600 space-y-1 pt-2">
            <div>
              New customer?{' '}
              <Link to="/register" className="text-terracotta font-semibold hover:underline">
                Create an account
              </Link>
            </div>
            <div>
              Are you a rural artisan?{' '}
              <Link to="/become-artisan" className="text-forest font-semibold hover:underline">
                Register your craft unit
              </Link>
            </div>
          </div>
        </form>

        {/* Demo Credentials Reference Box */}
        <div className="md:col-span-5 bg-adminNavy text-white rounded-3xl p-6 space-y-3 shadow-md">
          <div className="text-xs font-bold uppercase tracking-wider text-gold-400">
            Demo Accounts (Sample Data)
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Click any demo role below to populate its email &amp; demo password (
            <code className="text-gold-400">VillCraft@2026</code>), then sign in via JWT auth.
          </p>
          <div className="space-y-2 pt-1">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword('VillCraft@2026');
                }}
                className="w-full text-left px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition text-xs flex items-center justify-between"
              >
                <span className="font-semibold text-white">{acc.role}</span>
                <span className="text-slate-300 text-[11px] truncate ml-2">{acc.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
