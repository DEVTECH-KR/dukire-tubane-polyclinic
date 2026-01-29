import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../context';
import { StatsCard, Badge } from '../components/ui';

// Types for dashboard
interface DashboardStats {
  appointmentRequests: number;
  pendingAppointments: number;
  contactMessages: number;
  partnerRequests: number;
  newsletterSubscribers: number;
  publishedArticles: number;
  totalTestimonials: number;
  galleryImages: number;
}

interface RecentItem {
  id: string;
  type: 'appointment' | 'message' | 'partner' | 'newsletter';
  title: string;
  subtitle: string;
  timestamp: string;
  status?: 'pending' | 'processed';
}

// Mock data
const mockStats: DashboardStats = {
  appointmentRequests: 5,
  pendingAppointments: 5,
  contactMessages: 3,
  partnerRequests: 2,
  newsletterSubscribers: 248,
  publishedArticles: 12,
  totalTestimonials: 18,
  galleryImages: 45,
};

const mockRecentItems: RecentItem[] = [
  { id: '1', type: 'appointment', title: 'Marie Nshimirimana', subtitle: 'Demande de RDV - Consultation', timestamp: new Date().toISOString(), status: 'pending' },
  { id: '2', type: 'message', title: 'Jean Ndayisaba', subtitle: 'Demande de devis pour bilan complet', timestamp: new Date(Date.now() - 1800000).toISOString(), status: 'pending' },
  { id: '3', type: 'partner', title: 'HealthTech Solutions', subtitle: 'Demande de partenariat', timestamp: new Date(Date.now() - 3600000).toISOString(), status: 'pending' },
  { id: '4', type: 'newsletter', title: 'Nouvel abonné', subtitle: 'pierre.niyongabo@email.com', timestamp: new Date(Date.now() - 7200000).toISOString() },
  { id: '5', type: 'appointment', title: 'Jeanne Mukiza', subtitle: 'Demande de RDV - Maternité', timestamp: new Date(Date.now() - 14400000).toISOString(), status: 'pending' },
];

const DashboardPage = () => {
  const { user } = useAdmin();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setStats(mockStats);
      setRecentItems(mockRecentItems);
      setLoading(false);
    };
    fetchData();
  }, []);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);

    if (minutes < 60) return `Il y a ${minutes}m`;
    if (hours < 24) return `Il y a ${hours}h`;
    return date.toLocaleDateString('fr-FR');
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, { icon: string; color: string }> = {
      appointment: { icon: 'bi-calendar-check', color: 'text-blue-500' },
      message: { icon: 'bi-envelope', color: 'text-green-500' },
      partner: { icon: 'bi-building', color: 'text-purple-500' },
      newsletter: { icon: 'bi-envelope-at', color: 'text-teal-500' },
    };
    return icons[type] || { icon: 'bi-info-circle', color: 'text-gray-500' };
  };

  const getTypeRoute = (type: string) => {
    const routes: Record<string, string> = {
      appointment: '/admin/appointment-requests',
      message: '/admin/messages',
      partner: '/admin/partners/requests',
      newsletter: '/admin/newsletter',
    };
    return routes[type] || '/admin';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Bonjour, {user?.firstName}! 👋</h1>
            <p className="text-white/80 mt-1">
              Gérez le contenu de votre site web et les demandes entrantes.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/admin/news"
              className="bg-white text-primary px-4 py-2 rounded-lg font-medium hover:bg-white/90 transition-colors flex items-center gap-2"
            >
              <i className="bi bi-plus-lg"></i>
              Nouvel Article
            </Link>
            <Link
              to="/"
              target="_blank"
              className="bg-white/20 text-white px-4 py-2 rounded-lg font-medium hover:bg-white/30 transition-colors flex items-center gap-2"
            >
              <i className="bi bi-box-arrow-up-right"></i>
              Voir le site
            </Link>
          </div>
        </div>
      </div>

      {/* Action Required Stats */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Actions en attente</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Demandes de RDV"
            value={stats?.pendingAppointments || 0}
            icon="bi-calendar-check"
            color="danger"
            action={
              <Link to="/admin/appointment-requests" className="text-sm text-secondary hover:underline">
                Voir les demandes →
              </Link>
            }
          />
          <StatsCard
            title="Messages"
            value={stats?.contactMessages || 0}
            icon="bi-chat-dots"
            color="info"
            action={
              <Link to="/admin/messages" className="text-sm text-secondary hover:underline">
                Voir les messages →
              </Link>
            }
          />
          <StatsCard
            title="Demandes Partenariat"
            value={stats?.partnerRequests || 0}
            icon="bi-building"
            color="warning"
            action={
              <Link to="/admin/partners/requests" className="text-sm text-secondary hover:underline">
                Voir les demandes →
              </Link>
            }
          />
          <StatsCard
            title="Abonnés Newsletter"
            value={stats?.newsletterSubscribers || 0}
            icon="bi-envelope-at"
            color="success"
            action={
              <Link to="/admin/newsletter" className="text-sm text-secondary hover:underline">
                Gérer →
              </Link>
            }
          />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-white">Activité récente</h2>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {recentItems.length > 0 ? (
              recentItems.map((item) => {
                const typeInfo = getTypeIcon(item.type);
                return (
                  <Link
                    key={item.id}
                    to={getTypeRoute(item.type)}
                    className="block px-4 sm:px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                      <div className={`w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0 ${typeInfo.color}`}>
                        <i className={`bi ${typeInfo.icon}`}></i>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-gray-900 dark:text-white truncate">{item.title}</p>
                          {item.status === 'pending' && (
                            <Badge variant="warning" size="sm">En attente</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 truncate">{item.subtitle}</p>
                        <p className="text-xs text-gray-400 mt-1 sm:hidden">{formatTime(item.timestamp)}</p>
                      </div>
                      <div className="text-right hidden sm:block flex-shrink-0">
                        <p className="text-xs text-gray-400">{formatTime(item.timestamp)}</p>
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="px-4 sm:px-6 py-12 text-center text-gray-500">
                <i className="bi bi-inbox text-4xl mb-2"></i>
                <p>Aucune activité récente</p>
              </div>
            )}
          </div>
        </div>

        {/* Content Stats */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">Contenu du site</h2>
          </div>
          <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <Link to="/admin/news" className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <i className="bi bi-newspaper text-blue-500 flex-shrink-0"></i>
                <span className="font-medium truncate">Articles publiés</span>
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white flex-shrink-0 ml-2">{stats?.publishedArticles}</span>
            </Link>
            
            <Link to="/admin/testimonials" className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <i className="bi bi-chat-quote text-green-500 flex-shrink-0"></i>
                <span className="font-medium truncate">Témoignages</span>
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white flex-shrink-0 ml-2">{stats?.totalTestimonials}</span>
            </Link>
            
            <Link to="/admin/gallery" className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <i className="bi bi-images text-purple-500 flex-shrink-0"></i>
                <span className="font-medium truncate">Images galerie</span>
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white flex-shrink-0 ml-2">{stats?.galleryImages}</span>
            </Link>
            
            <Link to="/admin/faq" className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <i className="bi bi-question-circle text-yellow-500 flex-shrink-0"></i>
                <span className="font-medium truncate">Questions FAQ</span>
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white flex-shrink-0 ml-2">8</span>
            </Link>
          </div>
          
          <div className="px-4 sm:px-6 pb-4 sm:pb-6">
            <Link
              to="/admin/settings"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-secondary/10 text-secondary rounded-lg font-medium hover:bg-secondary/20 transition-colors text-sm sm:text-base"
            >
              <i className="bi bi-gear"></i>
              Paramètres du site
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link to="/admin/services" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
          <i className="bi bi-clipboard2-pulse text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
          <p className="font-medium mt-2 text-gray-900 dark:text-white">Services</p>
          <p className="text-xs text-gray-500">Gérer les services</p>
        </Link>
        <Link to="/admin/doctors" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
          <i className="bi bi-person-badge text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
          <p className="font-medium mt-2 text-gray-900 dark:text-white">Équipe Médicale</p>
          <p className="text-xs text-gray-500">Profils médecins</p>
        </Link>
        <Link to="/admin/partners" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
          <i className="bi bi-building text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
          <p className="font-medium mt-2 text-gray-900 dark:text-white">Partenaires</p>
          <p className="text-xs text-gray-500">Gérer les partenaires</p>
        </Link>
        <Link to="/admin/announcements" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
          <i className="bi bi-megaphone text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
          <p className="font-medium mt-2 text-gray-900 dark:text-white">Annonces</p>
          <p className="text-xs text-gray-500">Bannière d'annonces</p>
        </Link>
      </div>
    </div>
  );
};

export default DashboardPage;
