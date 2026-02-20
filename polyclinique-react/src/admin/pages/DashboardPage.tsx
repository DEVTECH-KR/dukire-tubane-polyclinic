import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../context';
import { StatsCard, Badge, Button } from '../components/ui';
import { 
  dashboardService,
  DashboardStats,
  RecentActivity,
  getActivityTypeConfig,
  getActionLabel,
  formatRelativeTime,
} from '../../services/admin/dashboardService';
import { useToast } from '../../components/common/Toast';

/**
 * Dashboard Page
 * Professional admin dashboard with aggregated statistics and real-time activity feed
 * 
 * Features:
 * - Unified statistics from all modules
 * - Action required section for urgent items
 * - Real-time activity feed from audit logs
 * - Content overview with quick links
 * - Medical team and services summary
 * - Responsive design
 */
const DashboardPage = () => {
  const { user } = useAdmin();
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  // State
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const dashboardStats = await dashboardService.getStats();
      setStats(dashboardStats);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
      setError('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch activities separately for better UX
  const fetchActivities = useCallback(async () => {
    setActivitiesLoading(true);
    try {
      const recentActivities = await dashboardService.getRecentActivities(10);
      setActivities(recentActivities);
    } catch (err) {
      console.error('Failed to fetch activities:', err);
      // Don't show error for activities, just empty list
    } finally {
      setActivitiesLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchDashboardData();
    fetchActivities();
  }, [fetchDashboardData, fetchActivities]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboardData();
      fetchActivities();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [fetchDashboardData, fetchActivities]);

  // Refresh handler
  const handleRefresh = () => {
    fetchDashboardData();
    fetchActivities();
    toastRef.current.success('Données actualisées');
  };

  // Get greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  // Format change percentage
  const formatChange = (change: number) => {
    if (change === 0) return null;
    const isPositive = change > 0;
    return (
      <span className={`text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? '+' : ''}{change}%
      </span>
    );
  };

  // Get activity route
  const getActivityRoute = (activity: RecentActivity): string => {
    const routes: Record<string, string> = {
      appointment: '/admin/appointment-requests',
      message: '/admin/messages',
      user: '/admin/users',
      news: '/admin/news',
      announcement: '/admin/announcements',
      partner: '/admin/partners',
      testimonial: '/admin/testimonials',
      gallery: '/admin/gallery',
      faq: '/admin/faq',
      service: '/admin/services',
      doctor: '/admin/doctors',
      department: '/admin/departments',
      settings: '/admin/settings',
      newsletter: '/admin/newsletter',
      campaign: '/admin/campaigns',
      auth: '/admin/activity-logs',
    };
    return routes[activity.type] || '/admin';
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-secondary mx-auto"></div>
          <p className="mt-4 text-gray-500">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <i className="bi bi-exclamation-triangle text-4xl text-yellow-500 mb-4"></i>
        <p className="text-gray-600 dark:text-gray-400">{error}</p>
        <button 
          onClick={fetchDashboardData}
          className="mt-4 px-4 py-2 bg-secondary text-white rounded-lg hover:bg-secondary/90 transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl text-white font-bold">{getGreeting()}, {user?.firstName || 'Admin'}! 👋</h1>
            <p className="text-white/80 mt-1">
              Bienvenue sur le tableau de bord de la Polyclinique Dukire Tubane
            </p>
            <p className="text-white/60 text-sm mt-2">
              Dernière mise à jour: {lastRefresh.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              icon="bi-arrow-clockwise"
              onClick={handleRefresh}
              className="bg-secondary text-white hover:bg-secondary/60"
            >
              Actualiser
            </Button>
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

      {/* Action Required Section */}
      {stats && (stats.actionRequired.pendingAppointments > 0 || 
                 stats.actionRequired.unreadMessages > 0 || 
                 stats.actionRequired.pendingApplications > 0 ||
                 stats.actionRequired.draftArticles > 0) && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <i className="bi bi-exclamation-circle text-orange-500"></i>
            Actions en attente
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.actionRequired.pendingAppointments > 0 && (
              <StatsCard
                title="Demandes de RDV"
                value={stats.actionRequired.pendingAppointments}
                icon="bi-calendar-check"
                color="danger"
                action={
                  <Link to="/admin/appointment-requests" className="text-sm text-secondary hover:underline">
                    Traiter →
                  </Link>
                }
              />
            )}
            {stats.actionRequired.unreadMessages > 0 && (
              <StatsCard
                title="Messages non lus"
                value={stats.actionRequired.unreadMessages}
                icon="bi-envelope"
                color="info"
                action={
                  <Link to="/admin/messages" className="text-sm text-secondary hover:underline">
                    Voir →
                  </Link>
                }
              />
            )}
            {stats.actionRequired.pendingApplications > 0 && (
              <StatsCard
                title="Demandes partenariat"
                value={stats.actionRequired.pendingApplications}
                icon="bi-building"
                color="warning"
                action={
                  <Link to="/admin/partners/requests" className="text-sm text-secondary hover:underline">
                    Examiner →
                  </Link>
                }
              />
            )}
            {stats.actionRequired.draftArticles > 0 && (
              <StatsCard
                title="Articles brouillons"
                value={stats.actionRequired.draftArticles}
                icon="bi-file-earmark-text"
                color="secondary"
                action={
                  <Link to="/admin/news" className="text-sm text-secondary hover:underline">
                    Publier →
                  </Link>
                }
              />
            )}
          </div>
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Appointments */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-3 sm:p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <i className="bi bi-calendar-check text-blue-600" aria-hidden="true"></i>
            </div>
            {stats && formatChange(stats.appointments.change)}
          </div>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{stats?.appointments.total || 0}</p>
          <p className="text-xs text-gray-500">Rendez-vous</p>
          <p className="text-xs text-blue-600 mt-1">{stats?.appointments.today || 0} aujourd'hui</p>
        </div>

        {/* Messages */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <i className="bi bi-envelope text-green-600"></i>
            </div>
            {stats && formatChange(stats.messages.change)}
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.messages.total || 0}</p>
          <p className="text-xs text-gray-500">Messages</p>
          <p className="text-xs text-green-600 mt-1">{stats?.messages.unread || 0} non lus</p>
        </div>

        {/* Newsletter */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
              <i className="bi bi-envelope-at text-teal-600"></i>
            </div>
            {stats && formatChange(stats.newsletter.change)}
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.newsletter.active || 0}</p>
          <p className="text-xs text-gray-500">Abonnés actifs</p>
          <p className="text-xs text-teal-600 mt-1">+{stats?.newsletter.thisMonth || 0} ce mois</p>
        </div>

        {/* Partners */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <i className="bi bi-building text-purple-600"></i>
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.partners.active || 0}</p>
          <p className="text-xs text-gray-500">Partenaires actifs</p>
          <p className="text-xs text-purple-600 mt-1">{stats?.partners.pendingApplications || 0} en attente</p>
        </div>

        {/* Doctors */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <i className="bi bi-person-badge text-emerald-600"></i>
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.doctors.active || 0}</p>
          <p className="text-xs text-gray-500">Médecins actifs</p>
          <p className="text-xs text-emerald-600 mt-1">{stats?.doctors.available || 0} disponibles</p>
        </div>

        {/* Services */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <i className="bi bi-clipboard2-pulse text-red-600"></i>
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.services.active || 0}</p>
          <p className="text-xs text-gray-500">Services actifs</p>
          <p className="text-xs text-red-600 mt-1">{stats?.services.featured || 0} en vedette</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <i className="bi bi-clock-history text-secondary"></i>
              Activité récente
            </h2>
            <Link 
              to="/admin/logs"
              className="text-sm text-secondary hover:underline"
            >
              Voir tout →
            </Link>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-[400px] overflow-y-auto">
            {activitiesLoading ? (
              <div className="px-6 py-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary mx-auto"></div>
                <p className="mt-2 text-sm text-gray-500">Chargement...</p>
              </div>
            ) : activities.length > 0 ? (
              activities.map((activity) => {
                const typeConfig = getActivityTypeConfig(activity.type);
                return (
                  <Link
                    key={activity.id}
                    to={getActivityRoute(activity)}
                    className="block px-4 sm:px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${typeConfig.bgColor}`}>
                        <i className={`bi ${typeConfig.icon} ${typeConfig.color}`}></i>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-gray-900 dark:text-white truncate">
                            {activity.title}
                          </p>
                          <Badge variant="secondary" size="sm">
                            {getActionLabel(activity.action)}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 truncate">{activity.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-400">
                            {activity.user.name}
                          </span>
                          <span className="text-xs text-gray-300">•</span>
                          <span className="text-xs text-gray-400">
                            {formatRelativeTime(activity.timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="px-4 sm:px-6 py-12 text-center text-gray-500">
                <i className="bi bi-inbox text-4xl mb-2"></i>
                <p>Aucune activité récente</p>
                <p className="text-sm mt-1">Les actions apparaîtront ici</p>
              </div>
            )}
          </div>
        </div>

        {/* Content Stats & Quick Actions */}
        <div className="space-y-6">
          {/* Content Overview */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-white">Contenu du site</h2>
            </div>
            <div className="p-4 sm:p-6 space-y-3">
              <Link to="/admin/news" className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <i className="bi bi-newspaper text-blue-500 flex-shrink-0"></i>
                  <span className="font-medium truncate">Articles publiés</span>
                </div>
                <span className="text-lg font-bold text-gray-900 dark:text-white flex-shrink-0 ml-2">
                  {stats?.news.published || 0}
                </span>
              </Link>
              
              <Link to="/admin/testimonials" className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <i className="bi bi-chat-quote text-green-500 flex-shrink-0"></i>
                  <span className="font-medium truncate">Témoignages</span>
                </div>
                <span className="text-lg font-bold text-gray-900 dark:text-white flex-shrink-0 ml-2">
                  {stats?.content.testimonials.active || 0}
                </span>
              </Link>
              
              <Link to="/admin/gallery" className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <i className="bi bi-images text-purple-500 flex-shrink-0"></i>
                  <span className="font-medium truncate">Images galerie</span>
                </div>
                <span className="text-lg font-bold text-gray-900 dark:text-white flex-shrink-0 ml-2">
                  {stats?.content.gallery.active || 0}
                </span>
              </Link>
              
              <Link to="/admin/faq" className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <i className="bi bi-question-circle text-yellow-500 flex-shrink-0"></i>
                  <span className="font-medium truncate">Questions FAQ</span>
                </div>
                <span className="text-lg font-bold text-gray-900 dark:text-white flex-shrink-0 ml-2">
                  {stats?.content.faq.active || 0}
                </span>
              </Link>
            </div>
          </div>

          {/* Today's Activity */}
          <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 dark:from-secondary/20 dark:to-secondary/10 rounded-xl p-4 sm:p-6 border border-secondary/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center">
                <i className="bi bi-activity text-secondary"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats?.activity.todayActions || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Actions aujourd'hui</p>
              </div>
            </div>
            <Link
              to="/admin/logs"
              className="text-sm text-secondary hover:underline flex items-center gap-1"
            >
              Voir le journal complet
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Accès rapide</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <Link to="/admin/services" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
            <i className="bi bi-clipboard2-pulse text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
            <p className="font-medium mt-2 text-gray-900 dark:text-white">Services</p>
            <p className="text-xs text-gray-500">{stats?.services.total || 0} services</p>
          </Link>
          <Link to="/admin/doctors" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
            <i className="bi bi-person-badge text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
            <p className="font-medium mt-2 text-gray-900 dark:text-white">Médecins</p>
            <p className="text-xs text-gray-500">{stats?.doctors.total || 0} médecins</p>
          </Link>
          <Link to="/admin/departments" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
            <i className="bi bi-hospital text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
            <p className="font-medium mt-2 text-gray-900 dark:text-white">Départements</p>
            <p className="text-xs text-gray-500">{stats?.departments.total || 0} départements</p>
          </Link>
          <Link to="/admin/partners" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
            <i className="bi bi-building text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
            <p className="font-medium mt-2 text-gray-900 dark:text-white">Partenaires</p>
            <p className="text-xs text-gray-500">{stats?.partners.total || 0} partenaires</p>
          </Link>
          <Link to="/admin/announcements" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
            <i className="bi bi-megaphone text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
            <p className="font-medium mt-2 text-gray-900 dark:text-white">Annonces</p>
            <p className="text-xs text-gray-500">{stats?.announcements.active || 0} actives</p>
          </Link>
          <Link to="/admin/settings" className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 hover:border-secondary transition-colors group">
            <i className="bi bi-gear text-2xl text-gray-400 group-hover:text-secondary transition-colors"></i>
            <p className="font-medium mt-2 text-gray-900 dark:text-white">Paramètres</p>
            <p className="text-xs text-gray-500">Configuration</p>
          </Link>
        </div>
      </div>

      {/* Admin Users Section */}
      {stats && stats.users.total > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <i className="bi bi-people text-secondary"></i>
              Équipe administrative
            </h2>
            <Link to="/admin/users" className="text-sm text-secondary hover:underline">
              Gérer →
            </Link>
          </div>
          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                  <i className="bi bi-people text-secondary text-xl"></i>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.users.total}</p>
                  <p className="text-sm text-gray-500">Utilisateurs total</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-green-600">{stats.users.active}</p>
                <p className="text-sm text-gray-500">Actifs</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
