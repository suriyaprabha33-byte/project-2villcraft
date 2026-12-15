import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth, ROLE_DASHBOARD_MAP } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './routes/ProtectedRoute';
import { VillCraftLoadingScreen } from './components/VillCraftBrand';

import MarketplaceLayout from './layouts/MarketplaceLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import HomePage from './pages/HomePage';
import AboutVillCraftPage from './pages/AboutVillCraftPage';
import ExploreHandicraftsPage from './pages/ExploreHandicraftsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import ArtisanDirectoryPage from './pages/ArtisanDirectoryPage';
import ArtisanProfilePage from './pages/ArtisanProfilePage';
import BecomeArtisanPage from './pages/BecomeArtisanPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardProfilePage from './pages/DashboardProfilePage';

// Customer Pages
import CustomerDashboardPage from './pages/CustomerDashboardPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import WishlistPage from './pages/WishlistPage';
import OrderHistoryPage from './pages/OrderHistoryPage';

// Artisan Seller Pages
import ArtisanDashboardPage from './dashboards/artisan/ArtisanDashboardPage';
import AddProductPage from './dashboards/artisan/AddProductPage';
import ManageProductsPage from './dashboards/artisan/ManageProductsPage';
import ManageOrdersPage from './dashboards/artisan/ManageOrdersPage';
import ArtisanAnalyticsPage from './dashboards/artisan/ArtisanAnalyticsPage';

// Administrative & Monitoring Pages
import SuperAdminDashboard from './dashboards/admin/SuperAdminDashboard';
import OfficerManagementPage from './dashboards/admin/OfficerManagementPage';
import AdminSettingsPage from './dashboards/admin/AdminSettingsPage';
import DeputyDirectorDashboard from './dashboards/monitoring/DeputyDirectorDashboard';
import AssistantDirectorDashboard from './dashboards/monitoring/AssistantDirectorDashboard';
import FieldOfficerDashboard from './dashboards/monitoring/FieldOfficerDashboard';
import ArtisanVerificationPage from './dashboards/monitoring/ArtisanVerificationPage';
import MonitoringReportsPage from './dashboards/monitoring/MonitoringReportsPage';
import InspectionManagementPage from './dashboards/monitoring/InspectionManagementPage';
import DistrictAnalyticsPage from './dashboards/monitoring/DistrictAnalyticsPage';

const OFFICER_AND_ADMIN = ['super_admin', 'deputy_director', 'assistant_director', 'field_officer'];

function PublicAuthOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <VillCraftLoadingScreen />;
  if (user) return <Navigate to={ROLE_DASHBOARD_MAP[user.role] || '/'} replace />;
  return children;
}

function RoleDashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={ROLE_DASHBOARD_MAP[user?.role] || '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Authentication Gate Routes */}
            <Route
              path="/login"
              element={
                <PublicAuthOnly>
                  <LoginPage />
                </PublicAuthOnly>
              }
            />
            <Route
              path="/register"
              element={
                <PublicAuthOnly>
                  <RegisterPage />
                </PublicAuthOnly>
              }
            />
            <Route path="/become-artisan" element={<BecomeArtisanPage />} />

            {/* Authenticated Marketplace Layout (login required for all website pages) */}
            <Route
              element={
                <ProtectedRoute>
                  <MarketplaceLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutVillCraftPage />} />
              <Route path="/explore" element={<ExploreHandicraftsPage />} />
              <Route path="/products/:id" element={<ProductDetailsPage />} />
              <Route path="/artisans" element={<ArtisanDirectoryPage />} />
              <Route path="/artisans/:id" element={<ArtisanProfilePage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
            </Route>

            {/* Authorized Customer Portal */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/customer/dashboard" replace />} />
              <Route path="dashboard" element={<CustomerDashboardPage />} />
              <Route path="orders" element={<OrderHistoryPage />} />
              <Route path="profile" element={<DashboardProfilePage />} />
            </Route>

            {/* Authorized Role Dashboards */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<RoleDashboardRedirect />} />
              <Route path="profile" element={<DashboardProfilePage />} />
              {/* Artisan Seller Routes */}
              <Route
                path="artisan"
                element={
                  <ProtectedRoute allowedRoles={['artisan']}>
                    <ArtisanDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="artisan/add-product"
                element={
                  <ProtectedRoute allowedRoles={['artisan']}>
                    <AddProductPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="artisan/products"
                element={
                  <ProtectedRoute allowedRoles={['artisan']}>
                    <ManageProductsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="artisan/orders"
                element={
                  <ProtectedRoute allowedRoles={['artisan']}>
                    <ManageOrdersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="artisan/analytics"
                element={
                  <ProtectedRoute allowedRoles={['artisan']}>
                    <ArtisanAnalyticsPage />
                  </ProtectedRoute>
                }
              />

              {/* Super Admin Routes */}
              <Route
                path="super-admin"
                element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <SuperAdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/officers"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'deputy_director']}>
                    <OfficerManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Deputy Director, Assistant Director & Field Officer Dashboards */}
              <Route
                path="deputy-director"
                element={
                  <ProtectedRoute allowedRoles={['deputy_director']}>
                    <DeputyDirectorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="assistant-director"
                element={
                  <ProtectedRoute allowedRoles={['assistant_director']}>
                    <AssistantDirectorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="field-officer"
                element={
                  <ProtectedRoute allowedRoles={['field_officer']}>
                    <FieldOfficerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Shared Monitoring Workflows (scoped by officer role & district/mandal/village on API) */}
              <Route
                path="monitoring/verifications"
                element={
                  <ProtectedRoute allowedRoles={OFFICER_AND_ADMIN}>
                    <ArtisanVerificationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="monitoring/reports"
                element={
                  <ProtectedRoute allowedRoles={OFFICER_AND_ADMIN}>
                    <MonitoringReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="monitoring/inspections"
                element={
                  <ProtectedRoute allowedRoles={OFFICER_AND_ADMIN}>
                    <InspectionManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="monitoring/analytics"
                element={
                  <ProtectedRoute allowedRoles={OFFICER_AND_ADMIN}>
                    <DistrictAnalyticsPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
