import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import AOS from 'aos';
import { newsService } from '../services';
import { Announcement, AnnouncementType } from '../types';
import { sanitizeHtml } from '../utils/sanitize';

/**
 * Announcement Detail Page
 * Displays full content of an announcement
 */

const AnnouncementDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    if (id) {
      loadAnnouncement(id);
    }
  }, [id]);

  const loadAnnouncement = async (announcementId: string) => {
    setLoading(true);
    try {
      const data = await newsService.getAnnouncementById(announcementId);
      if (data) {
        setAnnouncement(data);
      } else {
        navigate('/', { replace: true });
      }
    } catch (error) {
      console.error('Error loading announcement:', error);
      navigate('/', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const typeConfig: Record<AnnouncementType, { label: string; bgColor: string; textColor: string; icon: string }> = {
    info: { label: 'Information', bgColor: 'bg-blue-100', textColor: 'text-blue-700', icon: 'bi-info-circle' },
    warning: { label: 'Avertissement', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700', icon: 'bi-exclamation-triangle' },
    success: { label: 'Succès', bgColor: 'bg-green-100', textColor: 'text-green-700', icon: 'bi-check-circle' },
    urgent: { label: 'Urgent', bgColor: 'bg-red-100', textColor: 'text-red-700', icon: 'bi-exclamation-octagon' },
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
      </div>
    );
  }

  if (!announcement) {
    return null;
  }

  const config = typeConfig[announcement.type];

  return (
    <>
      {/* Hero Banner */}
      <section className={`relative py-20 mt-20 ${config.bgColor}`}>
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center" data-aos="fade-up">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className={`${config.bgColor} ${config.textColor} text-sm px-4 py-2 rounded-full font-medium inline-flex items-center gap-2`}>
                <i className={`bi ${announcement.icon || config.icon}`}></i>
                {config.label}
              </span>
            </div>
            <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold ${config.textColor} mb-4`}>
              {announcement.titleFr}
            </h1>
            {(announcement.startDate || announcement.endDate) && (
              <div className={`flex items-center justify-center gap-4 ${config.textColor} opacity-80 text-sm`}>
                {announcement.startDate && (
                  <span>
                    <i className="bi bi-calendar3 mr-2"></i>
                    Du {formatDate(announcement.startDate)}
                  </span>
                )}
                {announcement.endDate && (
                  <span>
                    au {formatDate(announcement.endDate)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-secondary">Accueil</Link>
            <i className="bi bi-chevron-right text-xs"></i>
            <span className="text-gray-400 truncate max-w-[200px]">{announcement.titleFr}</span>
          </nav>
        </div>
      </div>

      {/* Content */}
      <section className="section">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <article className="bg-white rounded-xl shadow-card p-6 md:p-10" data-aos="fade-up">
              {/* Content - Render HTML safely */}
              <div 
                className="prose prose-lg max-w-none dark:prose-invert
                  prose-headings:text-primary prose-headings:font-semibold
                  prose-p:text-gray-600 prose-p:leading-relaxed
                  prose-a:text-secondary prose-a:hover:text-secondary-dark
                  prose-strong:text-primary
                  prose-ul:text-gray-600 prose-ol:text-gray-600
                  prose-li:marker:text-secondary"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(announcement.contentFr) }}
              />

              {/* Action Link */}
              {announcement.link && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <Link
                    to={announcement.link.url}
                    className="btn-secondary inline-flex items-center gap-2"
                  >
                    {announcement.link.text}
                    <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              )}
            </article>

            {/* Back Button */}
            <div className="mt-8 text-center">
              <Link
                to="/"
                className="inline-flex items-center text-secondary hover:text-secondary-dark font-medium"
              >
                <i className="bi bi-arrow-left mr-2"></i>
                Retour à l'accueil
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AnnouncementDetailPage;
