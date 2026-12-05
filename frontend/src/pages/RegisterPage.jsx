import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { VillCraftLogo } from '../components/VillCraftBrand';

export default function RegisterPage() {
  const { registerCustomer } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await registerCustomer(form);
      navigate('/customer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] craft-pattern-bg flex items-center justify-center p-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="max-w-md w-full bg-white rounded-3xl border border-beige shadow-md p-6 sm:p-8 space-y-4"
      >
        <VillCraftLogo variant="compact" />
        <h1 className="font-display text-2xl font-bold text-forest">Customer Registration</h1>
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>
        )}
        <input
          type="text"
          required
          placeholder="Full Name"
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
        />
        <input
          type="email"
          required
          placeholder="Email Address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
        />
        <input
          type="tel"
          placeholder="Phone Number"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
        />
        <input
          type="password"
          required
          minLength={6}
          placeholder="Password (min 6 characters)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-terracotta text-white font-semibold text-sm hover:bg-terracotta-600"
        >
          {loading ? 'Creating Account...' : 'Create Customer Account'}
        </button>
        <p className="text-xs text-center text-stone-600">
          Already registered?{' '}
          <Link to="/login" className="text-terracotta font-semibold hover:underline">Sign In</Link>
        </p>
      </form>
    </div>
  );
}
