import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  MapPin,
  Mail,
  Phone,
} from 'lucide-react';
import { VillCraftLogo } from '../components/VillCraftBrand';
import { useAuth, ROLE_DASHBOARD_MAP } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import NotificationBell from '../components/NotificationBell';

export default function MarketplaceLayout() {
  const { user, logout } = useAuth();
  const { cartCount, wishlist } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/explore', label: 'Explore Handicrafts' },
    { to: '/artisans', label: 'Artisans' },
    { to: '/become-artisan', label: 'Become an Artisan' },
    { to: '/about', label: 'About VillCraft' },
    { to: '/contact', label: 'Contact' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-stone-900">
      {/* Top Heritage Strip */}
      <div className="bg-forest text-cream text-xs py-1.5 px-4 text-center tracking-wide">
        <span>VILLCRAFT — Connecting Rural Artisans to the Digital World</span>
        <span className="mx-2 text-gold">•</span>
        <span>Authentic Village Crafts &bull; Transparent Development Monitoring</span>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-beige shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-2.5 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <VillCraftLogo variant="compact" />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `transition hover:text-terracotta ${
                    isActive ? 'text-terracotta font-semibold underline underline-offset-8' : 'text-stone-700'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/wishlist"
              className="relative p-2 rounded-lg text-stone-700 hover:bg-beige transition"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-forest text-white text-[10px] font-bold px-1.5 rounded-full">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative p-2 rounded-lg text-stone-700 hover:bg-beige transition"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-terracotta text-white text-[10px] font-bold px-1.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <NotificationBell />
                <Link
                  to={ROLE_DASHBOARD_MAP[user.role] || '/customer/dashboard'}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest text-white text-xs font-semibold hover:bg-forest-700 transition"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-stone-600 hover:bg-beige"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-lg border border-terracotta text-terracotta text-sm font-semibold hover:bg-terracotta-50 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-lg bg-terracotta text-white text-sm font-semibold hover:bg-terracotta-600 transition"
                >
                  Register
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg text-stone-700 hover:bg-beige"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-beige bg-cream px-4 py-4 space-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-stone-800 hover:bg-beige"
              >
                {item.label}
              </Link>
            ))}
            {!user ? (
              <div className="pt-2 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-terracotta text-terracotta text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-terracotta text-white text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            ) : (
              <Link
                to={ROLE_DASHBOARD_MAP[user.role] || '/customer/dashboard'}
                onClick={() => setMobileOpen(false)}
                className="block text-center py-2 rounded-lg bg-forest text-white text-sm font-semibold"
              >
                Go to Dashboard
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-forest-700 text-cream border-t-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <VillCraftLogo variant="footer" />
            <p className="text-sm text-beige/90 max-w-md leading-relaxed">
              An integrated rural handicrafts marketplace and transparent district-to-village
              craft development monitoring ecosystem empowering Indian rural artisans.
            </p>
          </div>

          <div>
            <h4 className="font-display font-bold text-gold mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm text-beige/90">
              <li><Link to="/explore" className="hover:text-white">Explore Handicrafts</Link></li>
              <li><Link to="/artisans" className="hover:text-white">Artisan Directory</Link></li>
              <li><Link to="/become-artisan" className="hover:text-white">Artisan Registration</Link></li>
              <li><Link to="/about" className="hover:text-white">About VillCraft</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-gold mb-3">Ecosystem Access</h4>
            <ul className="space-y-2 text-sm text-beige/90">
              <li><Link to="/login" className="hover:text-white inline-flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Portal Login</Link></li>
              <li className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-gold" /> Rural Craft Clusters, India</li>
              <li className="inline-flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-gold" /> support@villcraft.org</li>
              <li className="inline-flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-gold" /> +91-800-120-4545</li>
            </ul>
          </div>
        </div>
        <div className="bg-forest-700/80 border-t border-white/10 py-4 text-center text-xs text-beige/80">
          &copy; {new Date().getFullYear()} VILLCRAFT. Connecting Rural Artisans to the Digital World.
        </div>
      </footer>
    </div>
  );
}
