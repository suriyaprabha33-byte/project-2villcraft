import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Shield,
  ShieldCheck,
  ClipboardCheck,
  MapPinned,
  Palette,
  ShoppingBag,
  BadgeCheck,
  FileChartColumn,
  ChartNoAxesCombined,
  ClipboardList,
  Map,
  Landmark,
  Package,
  ShoppingCart,
  Settings,
  LogOut,
  Menu,
  X,
  Home,
  Users,
  PlusCircle,
  UserRound,
  PanelLeftClose,
  PanelLeftOpen,
  Compass,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { VillCraftLogo, MonitoringEmblem } from '../components/VillCraftBrand';
import NotificationBell from '../components/NotificationBell';
import { formatRoleLabel } from '../utils/formatters';
import { DEFAULT_ARTISAN_AVATAR, getArtisanAvatar } from '../utils/craftMedia';

function getRoleNavConfig(role) {
  switch (role) {
    case 'super_admin':
      return {
        title: 'Platform Command Center',
        isMonitoringTheme: true,
        RoleIcon: Shield,
        items: [
          { to: '/dashboard/super-admin', label: 'Overview & Stats', icon: Shield, end: true },
          { to: '/dashboard/admin/officers', label: 'Officer Management', icon: Users },
          { to: '/dashboard/monitoring/verifications', label: 'Artisan Verification', icon: BadgeCheck },
          { to: '/dashboard/monitoring/inspections', label: 'Field Inspections', icon: ClipboardList },
          { to: '/dashboard/monitoring/reports', label: 'Monitoring Reports', icon: FileChartColumn },
          { to: '/dashboard/monitoring/analytics', label: 'District Analytics', icon: ChartNoAxesCombined },
          { to: '/dashboard/admin/settings', label: 'Platform Settings', icon: Settings },
        ],
      };
    case 'deputy_director':
      return {
        title: 'District Handicrafts Development & Monitoring',
        isMonitoringTheme: true,
        RoleIcon: ShieldCheck,
        items: [
          { to: '/dashboard/deputy-director', label: 'District Overview', icon: ShieldCheck, end: true },
          { to: '/dashboard/admin/officers', label: 'Officer Management', icon: Users },
          { to: '/dashboard/monitoring/reports', label: 'Report Approvals', icon: FileChartColumn },
          { to: '/dashboard/monitoring/verifications', label: 'Artisan Verifications', icon: BadgeCheck },
          { to: '/dashboard/monitoring/inspections', label: 'Assign Inspections', icon: ClipboardList },
          { to: '/dashboard/monitoring/analytics', label: 'District Analytics & Maps', icon: Map },
        ],
      };
    case 'assistant_director':
      return {
        title: 'Handicrafts Field Monitoring & Development',
        isMonitoringTheme: true,
        RoleIcon: ClipboardCheck,
        items: [
          { to: '/dashboard/assistant-director', label: 'Monitoring Hub', icon: ClipboardCheck, end: true },
          { to: '/dashboard/monitoring/inspections', label: 'Field Inspections', icon: ClipboardList },
          { to: '/dashboard/monitoring/reports', label: 'Submitted Reports', icon: FileChartColumn },
          { to: '/dashboard/monitoring/verifications', label: 'Artisan Verification', icon: BadgeCheck },
          { to: '/dashboard/monitoring/analytics', label: 'Mandal Analytics', icon: ChartNoAxesCombined },
        ],
      };
    case 'field_officer':
      return {
        title: 'Village-Level Handicrafts Field Monitoring',
        isMonitoringTheme: true,
        RoleIcon: MapPinned,
        items: [
          { to: '/dashboard/field-officer', label: 'Daily Field Schedule', icon: MapPinned, end: true },
          { to: '/dashboard/monitoring/inspections', label: 'Submit Inspection', icon: ClipboardList },
          { to: '/dashboard/monitoring/reports', label: 'My Field Reports', icon: FileChartColumn },
          { to: '/dashboard/monitoring/verifications', label: 'Village Artisans', icon: BadgeCheck },
        ],
      };
    case 'artisan':
      return {
        title: 'Artisan Seller Studio',
        isMonitoringTheme: false,
        RoleIcon: Palette,
        items: [
          { to: '/dashboard/artisan', label: 'Seller Overview', icon: Palette, end: true },
          { to: '/dashboard/artisan/add-product', label: 'Add New Product', icon: PlusCircle },
          { to: '/dashboard/artisan/products', label: 'Manage Products', icon: Package },
          { to: '/dashboard/artisan/orders', label: 'Manage Orders', icon: ShoppingCart },
          { to: '/dashboard/artisan/analytics', label: 'Sales Analytics', icon: ChartNoAxesCombined },
        ],
      };
    default:
      return {
        title: 'Customer Portal',
        isMonitoringTheme: false,
        RoleIcon: ShoppingBag,
        items: [
          { to: '/customer/dashboard', label: 'My Account', icon: ShoppingBag, end: true },
          { to: '/customer/orders', label: 'Order History', icon: ShoppingCart },
          { to: '/wishlist', label: 'Wishlist', icon: Landmark },
          { to: '/cart', label: 'Shopping Cart', icon: Package },
          { to: '/explore', label: 'Explore Handicrafts', icon: Compass },
        ],
      };
  }
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const config = getRoleNavConfig(user?.role);
  const { RoleIcon, isMonitoringTheme } = config;
  const profilePath = user?.role === 'customer' ? '/customer/profile' : '/dashboard/profile';
  const navItems = [...config.items, { to: profilePath, label: 'My Profile', icon: UserRound }];
  const profileImage = getArtisanAvatar({
    profilePhotoUrl: user?.avatarUrl || user?.artisan?.profilePhotoUrl,
  });

  const sidebarBg = isMonitoringTheme
    ? 'bg-adminNavy text-white border-r border-adminNavy-700'
    : 'bg-forest text-cream border-r border-forest-700';
  const activeLinkClass = isMonitoringTheme
    ? 'bg-gold text-adminNavy-900 font-bold shadow-sm'
    : 'bg-terracotta text-white font-bold shadow-sm';
  const inactiveLinkClass = isMonitoringTheme
    ? 'text-slate-200 hover:bg-adminNavy-700'
    : 'text-beige hover:bg-forest-700';

  return (
    <div className={`min-h-screen flex ${isMonitoringTheme ? 'admin-grid-bg' : 'bg-cream'}`}>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 transform transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 shrink-0 flex flex-col ${
          collapsed ? 'w-72 lg:w-20' : 'w-72'
        } ${sidebarBg} ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2">
          {!collapsed && (
            isMonitoringTheme ? (
              <MonitoringEmblem size={44} />
            ) : (
              <VillCraftLogo variant="dashboard" />
            )
          )}
          <div className="flex items-center gap-1 ml-auto">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:inline-flex p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
            </button>
            <button
              type="button"
              className="lg:hidden p-1.5 rounded text-white/80 hover:text-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* User / Jurisdiction Summary */}
        <div className="p-4 border-b border-white/10 bg-black/15">
          <Link
            to={profilePath}
            title={user?.fullName}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center ${collapsed ? 'lg:justify-center' : 'gap-3'} rounded-xl hover:bg-white/10 p-1.5 -m-1.5 transition`}
          >
            <img
              src={profileImage}
              alt={`${user?.fullName || 'Account'} profile`}
              onError={(event) => {
                if (event.currentTarget.src !== DEFAULT_ARTISAN_AVATAR) event.currentTarget.src = DEFAULT_ARTISAN_AVATAR;
              }}
              className="w-11 h-11 rounded-full object-cover border-2 border-gold/80 bg-white/10 shrink-0"
            />
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate">{user?.fullName}</div>
                  <div className="text-xs text-gold-400 font-medium">{formatRoleLabel(user?.role)}</div>
                  <div className="text-[10px] text-white/60 mt-0.5">View or edit profile</div>
                </div>
                <RoleIcon className="w-4 h-4 text-gold-400 shrink-0" />
              </>
            )}
          </Link>
          {!collapsed && user?.assignment?.district && (
            <div className="mt-2.5 text-[11px] bg-white/10 rounded-md px-2.5 py-1.5 text-slate-200">
              Jurisdiction: <span className="font-semibold text-white">{user.assignment.district}</span>
              {user.assignment.mandals?.length > 0 && (
                <span className="block text-slate-300 truncate">
                  Mandals: {user.assignment.mandals.join(', ')}
                </span>
              )}
            </div>
          )}
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={item.label}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center ${collapsed ? 'lg:justify-center' : 'gap-3'} px-3.5 py-2.5 rounded-lg text-sm transition ${
                    isActive ? activeLinkClass : inactiveLinkClass
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            to="/"
            title="Public Marketplace"
            className={`flex items-center ${collapsed ? 'lg:justify-center' : 'gap-3'} px-3.5 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 transition`}
          >
            <Home className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Public Marketplace</span>}
          </Link>
          <button
            type="button"
            title="Sign Out"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className={`w-full flex items-center ${collapsed ? 'lg:justify-center' : 'gap-3'} px-3.5 py-2 rounded-lg text-sm text-red-200 hover:bg-red-500/20 transition`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`h-16 px-4 sm:px-6 flex items-center justify-between border-b sticky top-0 z-30 ${
            isMonitoringTheme
              ? 'bg-white border-slate-200 text-adminNavy'
              : 'bg-cream/95 border-beige text-forest'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-black/5"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-bold text-base sm:text-lg leading-tight">
                  {config.title}
                </h1>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                    isMonitoringTheme
                      ? 'bg-adminNavy-50 text-adminNavy border border-adminNavy-100'
                      : 'bg-forest-50 text-forest border border-forest-100'
                  }`}
                >
                  Authorized: {formatRoleLabel(user?.role)}
                </span>
              </div>
              {user?.isDemo && (
                <span className="text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded mt-0.5 inline-block">
                  Demo Environment Account
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
