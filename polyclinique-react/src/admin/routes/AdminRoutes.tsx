import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminProvider, useAdmin } from '../context';
import { AdminLayout } from '../components/layout';
import {
  DashboardPage,
  LoginPage,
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

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};

/**
 * Admin Routes
 */
const AdminRoutes = () => {
  return (
    <AdminProvider>
      <Routes>
        {/* Login Route - Public */}
        <Route path="/login" element={<LoginPage />} />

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

          {/* Profile */}
          <Route path="profile" element={<ProfilePage />} />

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
