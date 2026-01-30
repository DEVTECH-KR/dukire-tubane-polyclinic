import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminProvider, useAdmin } from '../context';
import { AdminLayout } from '../components/layout';
import {
  DashboardPage,
  LoginPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  TwoFactorSetupPage,
  TwoFactorVerifyPage,
  ProfilePage,
  NotificationsPage,
  UsersManagementPage,
  AppointmentRequestsPage,
  ContactMessagesPage,
  ServicesManagementPage,
  DoctorsManagementPage,
  TestimonialsManagementPage,
  GalleryManagementPage,
  NewsManagementPage,
  AnnouncementsManagementPage,
  PartnersManagementPage,
  NewsletterPage,
  FAQManagementPage,
  ActivityLogsPage,
  SettingsPage,
} from '../pages';

/**
 * Protected Route Component
 * Ensures user is authenticated before accessing protected content
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-secondary mx-auto mb-4"></div>
          <p className="text-gray-500 text-sm">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};

/**
 * Guest Route Component  
 * Redirects authenticated users away from auth pages
 */
const GuestRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};

/**
 * Admin Routes
 * Defines all routes for the admin panel
 */
const AdminRoutes = () => {
  return (
    <AdminProvider>
      <Routes>
        {/* Public Auth Routes - Guest only */}
        <Route 
          path="/login" 
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          } 
        />
        <Route 
          path="/forgot-password" 
          element={
            <GuestRoute>
              <ForgotPasswordPage />
            </GuestRoute>
          } 
        />
        <Route 
          path="/reset-password" 
          element={
            <GuestRoute>
              <ResetPasswordPage />
            </GuestRoute>
          } 
        />
        
        {/* 2FA Verification - Special route (requires pending auth) */}
        <Route path="/2fa-verify" element={<TwoFactorVerifyPage />} />

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard */}
          <Route index element={<DashboardPage />} />

          {/* Profile & Account */}
          <Route path="profile" element={<ProfilePage />} />
          <Route path="2fa-setup" element={<TwoFactorSetupPage />} />

          {/* Notifications */}
          <Route path="notifications" element={<NotificationsPage />} />

          {/* User Management */}
          <Route path="users" element={<UsersManagementPage />} />

          {/* Public Information */}
          <Route path="services" element={<ServicesManagementPage />} />
          <Route path="doctors" element={<DoctorsManagementPage />} />
          <Route path="testimonials" element={<TestimonialsManagementPage />} />
          <Route path="gallery" element={<GalleryManagementPage />} />

          {/* Patient Engagement */}
          <Route path="appointment-requests" element={<AppointmentRequestsPage />} />
          <Route path="messages" element={<ContactMessagesPage />} />

          {/* News & Announcements */}
          <Route path="news" element={<NewsManagementPage />} />
          <Route path="announcements" element={<AnnouncementsManagementPage />} />

          {/* Partners */}
          <Route path="partners" element={<PartnersManagementPage />} />
          <Route path="partners/requests" element={<PartnersManagementPage />} />

          {/* External Communication */}
          <Route path="newsletter" element={<NewsletterPage />} />
          <Route path="faq" element={<FAQManagementPage />} />

          {/* System */}
          <Route path="logs" element={<ActivityLogsPage />} />

          {/* Settings */}
          <Route path="settings" element={<SettingsPage />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AdminProvider>
  );
};

export default AdminRoutes;
