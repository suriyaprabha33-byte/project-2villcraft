import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './routes/ProtectedRoute';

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

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Marketplace Layout */}
            <Route element={<MarketplaceLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutVillCraftPage />} />
              <Route path="/explore" element={<ExploreHandicraftsPage />} />
              <Route path="/products/:id" element={<ProductDetailsPage />} />
              <Route path="/artisans" element={<ArtisanDirectoryPage />} />
              <Route path="/artisans/:id" element={<ArtisanProfilePage />} />
              <Route path="/become-artisan" element={<BecomeArtisanPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route
                path="/cart"
                element={
                  <ProtectedRoute>
                    <CartPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute>
                    <WishlistPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Customer Portal */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={['customer', 'super_admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<CustomerDashboardPage />} />
              <Route path="orders" element={<OrderHistoryPage />} />
            </Route>

            {/* Artisan & Officer/Admin Dashboards */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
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
                  <ProtectedRoute allowedRoles={['deputy_director', 'super_admin']}>
                    <DeputyDirectorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="assistant-director"
                element={
                  <ProtectedRoute allowedRoles={['assistant_director', 'super_admin']}>
                    <AssistantDirectorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="field-officer"
                element={
                  <ProtectedRoute allowedRoles={['field_officer', 'super_admin']}>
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
