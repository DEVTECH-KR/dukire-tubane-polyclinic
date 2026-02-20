import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Layout } from './components/layout';
import {
  HomePage,
  AboutPage,
  DepartmentsPage,
  ServicesPage,
  DoctorsPage,
  ContactPage,
  AppointmentPage,
  TestimonialsPage,
  FAQPage,
  GalleryPage,
  PartnersPage,
  BecomePartnerPage,
  NewsPage,
  NewsDetailPage,
  AnnouncementDetailPage,
  TermsPage,
  PrivacyPage,
  NotFoundPage,
} from './pages';
import ScrollToTopOnNavigate from './components/common/ScrollToTopOnNavigate';
import { ToastProvider, ToastContainer } from './components/common';
import { SettingsProvider } from './context';
import { AdminRoutes } from './admin';

// Lazy load standalone pages
const UnsubscribePage = lazy(() => import('./pages/UnsubscribePage'));

function App() {
  return (
    <SettingsProvider>
      <ToastProvider>
        <Router>
          <ScrollToTopOnNavigate />
          <Routes>
            {/* Admin Routes - Separate from main layout */}
            <Route path="/admin/*" element={<AdminRoutes />} />

            {/* Standalone Pages - No layout */}
            <Route
              path="/unsubscribe"
              element={
                <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div></div>}>
                  <UnsubscribePage />
                </Suspense>
              }
            />

            {/* Public Routes - With main layout */}
            <Route
              path="/*"
              element={
                <Layout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/departments" element={<DepartmentsPage />} />
                    <Route path="/services" element={<ServicesPage />} />
                    <Route path="/services/:id" element={<ServicesPage />} />
                    <Route path="/doctors" element={<DoctorsPage />} />
                    <Route path="/doctors/:id" element={<DoctorsPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/appointment" element={<AppointmentPage />} />
                    <Route path="/testimonials" element={<TestimonialsPage />} />
                    <Route path="/faq" element={<FAQPage />} />
                    <Route path="/gallery" element={<GalleryPage />} />
                    <Route path="/partners" element={<PartnersPage />} />
                    <Route path="/become-partner" element={<BecomePartnerPage />} />
                    <Route path="/news" element={<NewsPage />} />
                    <Route path="/news/:slug" element={<NewsDetailPage />} />
                    <Route path="/announcement/:id" element={<AnnouncementDetailPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/privacy" element={<PrivacyPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Layout>
              }
            />
          </Routes>
          
          {/* Global Toast Container */}
          <ToastContainer />
        </Router>
      </ToastProvider>
    </SettingsProvider>
  );
}

export default App;
