import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminProvider, useAdmin } from '../context';
import { AdminLayout } from '../components/layout';
import { usePermission } from '../hooks/usePermission';
import { Permission } from '../../types/admin';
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
  DepartmentsManagementPage,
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
  AccessDeniedPage,
} from '../pages';

/**
 * Loading Spinner Component
 */
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
    <div className="text-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-secondary mx-auto mb-4"></div>
      <p className="text-gray-500 text-sm">Chargement...</p>
    </div>
  </div>
);

/**
 * Protected Route Component
 * Ensures user is authenticated before accessing protected content
 * Must be used inside AdminProvider
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAdmin();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};

/**
 * Permission-Protected Route Component
 * Ensures user has required permission(s) to access the route
 * Must be used inside AdminProvider and ProtectedRoute
 */
interface PermissionRouteProps {
  children: React.ReactNode;
  permission?: Permission;
  anyPermission?: Permission[];
  allPermissions?: Permission[];
}

const PermissionRoute = ({ 
  children, 
  permission, 
  anyPermission, 
  allPermissions 
}: PermissionRouteProps) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, isSuperAdmin, isLoading } = usePermission();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Super admin always has access
  if (isSuperAdmin) {
    return <>{children}</>;
  }

  // Check permission requirements
  if (permission && !hasPermission(permission)) {
    return <AccessDeniedPage />;
  }

  if (anyPermission && !hasAnyPermission(anyPermission)) {
    return <AccessDeniedPage />;
  }

  if (allPermissions && !hasAllPermissions(allPermissions)) {
    return <AccessDeniedPage />;
  }

  return <>{children}</>;
};

/**
 * Guest Route Component  
 * Redirects authenticated users away from auth pages
 * Must be used inside AdminProvider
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
 * Inner Routes Component
 * Contains all routes that need access to AdminContext
 */
const AdminRoutesInner = () => {
  return (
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

        {/* Access Denied */}
        <Route path="/access-denied" element={<AccessDeniedPage />} />

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard - All authenticated users */}
          <Route index element={
            <PermissionRoute permission="dashboard.view">
              <DashboardPage />
            </PermissionRoute>
          } />

          {/* Profile & Account - Own profile, no special permission needed */}
          <Route path="profile" element={<ProfilePage />} />
          <Route path="2fa-setup" element={<TwoFactorSetupPage />} />

          {/* Notifications - All authenticated users */}
          <Route path="notifications" element={<NotificationsPage />} />

          {/* User Management - Requires users.view */}
          <Route path="users" element={
            <PermissionRoute permission="users.view">
              <UsersManagementPage />
            </PermissionRoute>
          } />

          {/* Departments - Requires doctors.view (same permission as backend) */}
          <Route path="departments" element={
            <PermissionRoute permission="doctors.view">
              <DepartmentsManagementPage />
            </PermissionRoute>
          } />

          {/* Services - Requires services.view */}
          <Route path="services" element={
            <PermissionRoute permission="services.view">
              <ServicesManagementPage />
            </PermissionRoute>
          } />

          {/* Doctors - Requires doctors.view */}
          <Route path="doctors" element={
            <PermissionRoute permission="doctors.view">
              <DoctorsManagementPage />
            </PermissionRoute>
          } />

          {/* Testimonials - Requires testimonials.view */}
          <Route path="testimonials" element={
            <PermissionRoute permission="testimonials.view">
              <TestimonialsManagementPage />
            </PermissionRoute>
          } />

          {/* Gallery - Requires gallery.view */}
          <Route path="gallery" element={
            <PermissionRoute permission="gallery.view">
              <GalleryManagementPage />
            </PermissionRoute>
          } />

          {/* Appointments - Requires appointments.view */}
          <Route path="appointment-requests" element={
            <PermissionRoute permission="appointments.view">
              <AppointmentRequestsPage />
            </PermissionRoute>
          } />

          {/* Messages - Requires messages.view */}
          <Route path="messages" element={
            <PermissionRoute permission="messages.view">
              <ContactMessagesPage />
            </PermissionRoute>
          } />

          {/* News - Requires news.view */}
          <Route path="news" element={
            <PermissionRoute permission="news.view">
              <NewsManagementPage />
            </PermissionRoute>
          } />

          {/* Announcements - Requires announcements.view */}
          <Route path="announcements" element={
            <PermissionRoute permission="announcements.view">
              <AnnouncementsManagementPage />
            </PermissionRoute>
          } />

          {/* Partners - Requires partners.view */}
          <Route path="partners" element={
            <PermissionRoute permission="partners.view">
              <PartnersManagementPage />
            </PermissionRoute>
          } />
          <Route path="partners/requests" element={
            <PermissionRoute permission="partners.view">
              <PartnersManagementPage />
            </PermissionRoute>
          } />

          {/* Newsletter - Requires newsletter.view */}
          <Route path="newsletter" element={
            <PermissionRoute permission="newsletter.view">
              <NewsletterPage />
            </PermissionRoute>
          } />

          {/* FAQ - Requires faq.view */}
          <Route path="faq" element={
            <PermissionRoute permission="faq.view">
              <FAQManagementPage />
            </PermissionRoute>
          } />

          {/* Activity Logs - Requires system.view */}
          <Route path="logs" element={
            <PermissionRoute permission="system.view">
              <ActivityLogsPage />
            </PermissionRoute>
          } />

          {/* Settings - Requires settings.view */}
          <Route path="settings" element={
            <PermissionRoute permission="settings.view">
              <SettingsPage />
            </PermissionRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
  );
};

/**
 * Admin Routes
 * Main entry point - wraps everything in AdminProvider
 */
const AdminRoutes = () => {
  return (
    <AdminProvider>
      <AdminRoutesInner />
    </AdminProvider>
  );
};

export default AdminRoutes;
