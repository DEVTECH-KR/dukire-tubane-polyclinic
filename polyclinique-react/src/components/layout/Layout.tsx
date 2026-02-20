import { ReactNode, useEffect, useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import ScrollToTop from '../common/ScrollToTop';
import Preloader from '../common/Preloader';
import AnnouncementBanner from '../common/AnnouncementBanner';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const [loading, setLoading] = useState(true);
  const [bannerHeight, setBannerHeight] = useState(0);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Measure banner height for header positioning
    const measureBanner = () => {
      const banner = document.getElementById('announcement-banner');
      if (banner) {
        setBannerHeight(banner.offsetHeight);
      } else {
        setBannerHeight(0);
      }
    };

    // Measure on load and resize
    measureBanner();
    window.addEventListener('resize', measureBanner);
    
    // Re-measure when banner might change (e.g., after announcements load)
    const observer = new MutationObserver(measureBanner);
    const body = document.body;
    observer.observe(body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('resize', measureBanner);
      observer.disconnect();
    };
  }, [loading]);

  if (loading) {
    return <Preloader />;
  }

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <AnnouncementBanner />
      <Header bannerHeight={bannerHeight} />
      <main id="main-content" className="flex-grow" role="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default Layout;
