import { useState, useEffect } from 'react';
import { Badge, Button } from '../components/ui';

/**
 * Activity Logs Page
 * Displays user activity for auditing and traceability
 */

interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  action: string;
  actionType: 'create' | 'update' | 'delete' | 'login' | 'logout' | 'view' | 'export';
  resource: string;
  resourceId?: string;
  details?: string;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
}

// Mock data
const mockLogs: ActivityLog[] = [
  { id: '1', userId: 'admin-001', userName: 'Admin Principal', userEmail: 'admin@dukiretubane.bi', action: 'Connexion', actionType: 'login', resource: 'auth', ipAddress: '192.168.1.1', userAgent: 'Chrome 120', timestamp: new Date().toISOString() },
  { id: '2', userId: 'admin-001', userName: 'Admin Principal', userEmail: 'admin@dukiretubane.bi', action: 'Création article', actionType: 'create', resource: 'news', resourceId: '123', details: 'Nouvel article: "Campagne de vaccination"', ipAddress: '192.168.1.1', userAgent: 'Chrome 120', timestamp: new Date(Date.now() - 600000).toISOString() },
  { id: '3', userId: 'admin-002', userName: 'Jean Habimana', userEmail: 'jean@dukiretubane.bi', action: 'Validation RDV', actionType: 'update', resource: 'appointments', resourceId: '456', details: 'RDV validé pour Marie Nshimirimana', ipAddress: '192.168.1.2', userAgent: 'Firefox 121', timestamp: new Date(Date.now() - 1800000).toISOString() },
  { id: '4', userId: 'admin-003', userName: 'Marie Uwimana', userEmail: 'marie@dukiretubane.bi', action: 'Ajout image', actionType: 'create', resource: 'gallery', resourceId: '789', details: 'Image ajoutée: "Nouvelle maternité"', ipAddress: '192.168.1.3', userAgent: 'Safari 17', timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: '5', userId: 'admin-001', userName: 'Admin Principal', userEmail: 'admin@dukiretubane.bi', action: 'Modification paramètres', actionType: 'update', resource: 'settings', details: 'Horaires d\'ouverture mis à jour', ipAddress: '192.168.1.1', userAgent: 'Chrome 120', timestamp: new Date(Date.now() - 7200000).toISOString() },
  { id: '6', userId: 'admin-002', userName: 'Jean Habimana', userEmail: 'jean@dukiretubane.bi', action: 'Suppression témoignage', actionType: 'delete', resource: 'testimonials', resourceId: '101', details: 'Témoignage supprimé', ipAddress: '192.168.1.2', userAgent: 'Firefox 121', timestamp: new Date(Date.now() - 10800000).toISOString() },
  { id: '7', userId: 'admin-001', userName: 'Admin Principal', userEmail: 'admin@dukiretubane.bi', action: 'Export newsletter', actionType: 'export', resource: 'newsletter', details: '248 abonnés exportés', ipAddress: '192.168.1.1', userAgent: 'Chrome 120', timestamp: new Date(Date.now() - 14400000).toISOString() },
  { id: '8', userId: 'admin-003', userName: 'Marie Uwimana', userEmail: 'marie@dukiretubane.bi', action: 'Déconnexion', actionType: 'logout', resource: 'auth', ipAddress: '192.168.1.3', userAgent: 'Safari 17', timestamp: new Date(Date.now() - 18000000).toISOString() },
  { id: '9', userId: 'admin-001', userName: 'Admin Principal', userEmail: 'admin@dukiretubane.bi', action: 'Approbation partenaire', actionType: 'update', resource: 'partners', resourceId: '202', details: 'HealthTech Solutions approuvé', ipAddress: '192.168.1.1', userAgent: 'Chrome 120', timestamp: new Date(Date.now() - 86400000).toISOString() },
  { id: '10', userId: 'admin-002', userName: 'Jean Habimana', userEmail: 'jean@dukiretubane.bi', action: 'Connexion', actionType: 'login', resource: 'auth', ipAddress: '192.168.1.2', userAgent: 'Firefox 121', timestamp: new Date(Date.now() - 172800000).toISOString() },
];

const actionTypeConfig: Record<string, { icon: string; color: string; label: string }> = {
  create: { icon: 'bi-plus-circle', color: 'text-green-500', label: 'Création' },
  update: { icon: 'bi-pencil', color: 'text-blue-500', label: 'Modification' },
  delete: { icon: 'bi-trash', color: 'text-red-500', label: 'Suppression' },
  login: { icon: 'bi-box-arrow-in-right', color: 'text-emerald-500', label: 'Connexion' },
  logout: { icon: 'bi-box-arrow-right', color: 'text-gray-500', label: 'Déconnexion' },
  view: { icon: 'bi-eye', color: 'text-purple-500', label: 'Consultation' },
  export: { icon: 'bi-download', color: 'text-orange-500', label: 'Export' },
};

const resourceLabels: Record<string, string> = {
  auth: 'Authentification',
  news: 'Articles',
  appointments: 'Rendez-vous',
  gallery: 'Galerie',
  settings: 'Paramètres',
  testimonials: 'Témoignages',
  newsletter: 'Newsletter',
  partners: 'Partenaires',
  users: 'Utilisateurs',
  services: 'Services',
  doctors: 'Médecins',
  faq: 'FAQ',
};

const ActivityLogsPage = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterUser, setFilterUser] = useState<string>('all');
  const [filterResource, setFilterResource] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('7days');

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setLogs(mockLogs);
      setLoading(false);
    };
    fetchData();
  }, []);

  // Get unique users for filter
  const uniqueUsers = Array.from(new Set(logs.map(l => l.userId))).map(userId => {
    const log = logs.find(l => l.userId === userId);
    return { id: userId, name: log?.userName || '' };
  });

  // Filter logs
  const filteredLogs = logs.filter(log => {
    if (filterType !== 'all' && log.actionType !== filterType) return false;
    if (filterUser !== 'all' && log.userId !== filterUser) return false;
    if (filterResource !== 'all' && log.resource !== filterResource) return false;
    
    // Date filter
    const logDate = new Date(log.timestamp);
    const now = new Date();
    switch (dateRange) {
      case 'today':
        if (logDate.toDateString() !== now.toDateString()) return false;
        break;
      case '7days':
        if (now.getTime() - logDate.getTime() > 7 * 24 * 60 * 60 * 1000) return false;
        break;
      case '30days':
        if (now.getTime() - logDate.getTime() > 30 * 24 * 60 * 60 * 1000) return false;
        break;
    }
    return true;
  });

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Journal d'Activité</h1>
          <p className="text-gray-500 mt-1">Suivez les actions des utilisateurs pour l'audit et la traçabilité</p>
        </div>
        <Button variant="outline" icon="bi-download">
          Exporter
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Période</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
            >
              <option value="today">Aujourd'hui</option>
              <option value="7days">7 derniers jours</option>
              <option value="30days">30 derniers jours</option>
              <option value="all">Tout</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Type d'action</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
            >
              <option value="all">Tous</option>
              {Object.entries(actionTypeConfig).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Utilisateur</label>
            <select
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
            >
              <option value="all">Tous</option>
              {uniqueUsers.map(user => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Ressource</label>
            <select
              value={filterResource}
              onChange={(e) => setFilterResource(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
            >
              <option value="all">Toutes</option>
              {Object.entries(resourceLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredLogs.length}</p>
          <p className="text-sm text-gray-500">Actions totales</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <p className="text-2xl font-bold text-green-600">{filteredLogs.filter(l => l.actionType === 'create').length}</p>
          <p className="text-sm text-gray-500">Créations</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <p className="text-2xl font-bold text-blue-600">{filteredLogs.filter(l => l.actionType === 'update').length}</p>
          <p className="text-sm text-gray-500">Modifications</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <p className="text-2xl font-bold text-red-600">{filteredLogs.filter(l => l.actionType === 'delete').length}</p>
          <p className="text-sm text-gray-500">Suppressions</p>
        </div>
      </div>

      {/* Logs Timeline */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">Historique des activités</h2>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {filteredLogs.length > 0 ? (
            filteredLogs.map((log) => {
              const config = actionTypeConfig[log.actionType];
              return (
                <div key={log.id} className="px-4 sm:px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 ${config.color}`}>
                      <i className={`bi ${config.icon}`}></i>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-gray-900 dark:text-white">{log.action}</span>
                        <Badge variant="secondary" size="sm">{resourceLabels[log.resource]}</Badge>
                      </div>
                      {log.details && (
                        <p className="text-sm text-gray-500 mt-0.5 truncate">{log.details}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <i className="bi bi-person"></i>
                          {log.userName}
                        </span>
                        <span className="hidden sm:flex items-center gap-1">
                          <i className="bi bi-pc-display"></i>
                          {log.ipAddress}
                        </span>
                        <span className="hidden sm:flex items-center gap-1">
                          <i className="bi bi-browser-chrome"></i>
                          {log.userAgent}
                        </span>
                      </div>
                    </div>
                    
                    {/* Timestamp */}
                    <div className="text-right text-sm text-gray-500 flex-shrink-0">
                      {formatTimestamp(log.timestamp)}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-6 py-12 text-center text-gray-500">
              <i className="bi bi-clock-history text-4xl mb-2"></i>
              <p>Aucune activité trouvée</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityLogsPage;
