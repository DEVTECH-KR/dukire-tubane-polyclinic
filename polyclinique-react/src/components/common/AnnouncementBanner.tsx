import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { newsService } from '../../services';
import { Announcement } from '../../types';

const AnnouncementBanner = () => {
  const { t, i18n } = useTranslation('news');
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadAnnouncements();
    // Check for dismissed announcements in sessionStorage
    const dismissedIds = sessionStorage.getItem('dismissedAnnouncements');
    if (dismissedIds) {
      setDismissed(new Set(JSON.parse(dismissedIds)));
    }
  }, []);

  useEffect(() => {
    // Auto-rotate announcements
    if (announcements.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % announcements.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [announcements.length]);

  const loadAnnouncements = async () => {
    try {
      const data = await newsService.getActiveAnnouncements();
      setAnnouncements(data);
    } catch (error) {
      console.error('Error loading announcements:', error);
    }
  };

  const handleDismiss = (id: string) => {
    const newDismissed = new Set(dismissed);
    newDismissed.add(id);
    setDismissed(newDismissed);
    sessionStorage.setItem(
      'dismissedAnnouncements',
      JSON.stringify(Array.from(newDismissed))
    );
  };

  // Helper to get localized content
  const getLocalizedText = (fr: string, en?: string) => {
    const lang = i18n.language;
    if (lang === 'en' && en) return en;
    // For Kirundi, fallback to French for now (can be extended with kiTranslations)
    return fr;
  };

  // Filter out dismissed announcements
  const visibleAnnouncements = announcements.filter((a) => !dismissed.has(a.id));

  if (visibleAnnouncements.length === 0) {
    return null;
  }

  const current = visibleAnnouncements[currentIndex % visibleAnnouncements.length];
  const title = getLocalizedText(current.titleFr, current.titleEn);
  const content = getLocalizedText(current.contentFr, current.contentEn);
  const linkLabel = current.link 
    ? getLocalizedText(current.link.labelFr, current.link.labelEn) 
    : '';

  const typeColors = {
    info: 'bg-blue-600',
    warning: 'bg-yellow-500',
    success: 'bg-green-600',
    urgent: 'bg-red-600',
  };

  const typeIcons = {
    info: 'bi-info-circle',
    warning: 'bi-exclamation-triangle',
    success: 'bi-check-circle',
    urgent: 'bi-exclamation-octagon',
  };

  return (
    <div 
      id="announcement-banner"
      className={`${typeColors[current.type]} text-white py-2 px-3 sm:px-4 fixed top-0 left-0 right-0 z-[60] overflow-hidden`}
    >
      <div className="container mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Content - mobile optimized */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 overflow-hidden">
          <i className={`bi ${current.icon || typeIcons[current.type]} text-base sm:text-lg flex-shrink-0`}></i>
          <div className="flex-1 min-w-0 overflow-hidden">
            {/* Mobile: stacked layout, Desktop: inline */}
            <div className="sm:hidden">
              <p className="font-semibold text-sm truncate">{title}</p>
              <p className="text-xs opacity-90 truncate">{content}</p>
            </div>
            <div className="hidden sm:block">
              <span className="font-semibold mr-2">{title}:</span>
              <span className="opacity-90">{content}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Link button - hidden on very small screens */}
          {current.link && (
            <Link
              to={current.link.url}
              className="hidden xs:flex flex-shrink-0 bg-white/20 hover:bg-white/30 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
            >
              <span className="hidden sm:inline">{linkLabel}</span>
              <span className="sm:hidden">{t('banner.view')}</span>
              <i className="bi bi-arrow-right ml-1"></i>
            </Link>
          )}

          {/* Navigation dots - hidden on mobile */}
          {visibleAnnouncements.length > 1 && (
            <div className="hidden md:flex items-center gap-1 mr-1">
              {visibleAnnouncements.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentIndex % visibleAnnouncements.length
                      ? 'bg-white'
                      : 'bg-white/40 hover:bg-white/60'
                  }`}
                  aria-label={`${index + 1}`}
                />
              ))}
            </div>
          )}

          {/* Dismiss button */}
          {current.dismissible && (
            <button
              onClick={() => handleDismiss(current.id)}
              className="p-1 hover:bg-white/20 rounded transition-colors flex-shrink-0"
              aria-label={t('banner.dismiss')}
            >
              <i className="bi bi-x-lg text-sm"></i>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBanner;
