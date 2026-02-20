import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../context';
import { Button, Badge, Modal } from '../components/ui';

/**
 * Notifications Page
 * View all notifications with delete functionality
 */
const NotificationsPage = () => {
  const { 
    notifications, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification, 
    deleteAllNotifications,
    isSocketConnected,
  } = useAdmin();
  const navigate = useNavigate();
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return { icon: 'bi-check-circle-fill', color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' };
      case 'warning': return { icon: 'bi-exclamation-triangle-fill', color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/30' };
      case 'error': return { icon: 'bi-x-circle-fill', color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' };
      default: return { icon: 'bi-info-circle-fill', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' };
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `Il y a ${minutes} minutes`;
    if (hours < 24) return `Il y a ${hours} heures`;
    if (days < 7) return `Il y a ${days} jours`;
    return date.toLocaleDateString('fr-FR', { dateStyle: 'medium' });
  };

  const handleNotificationClick = (notif: typeof notifications[0]) => {
    markAsRead(notif.id);
    if (notif.actionUrl) {
      navigate(notif.actionUrl);
    }
  };

  const handleDeleteAll = () => {
    deleteAllNotifications();
    setShowDeleteAllModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
            {/* Real-time connection status */}
            <span 
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                isSocketConnected 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}
              title={isSocketConnected ? 'Notifications en temps réel actives' : 'Connexion temps réel inactive'}
            >
              <span className={`w-2 h-2 rounded-full ${isSocketConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              {isSocketConnected ? 'Temps réel' : 'Hors ligne'}
            </span>
          </div>
          <p className="text-gray-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} non lu(e)s` : 'Aucune notification non lue'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" icon="bi-check-all" onClick={markAllAsRead}>
              Tout marquer comme lu
            </Button>
          )}
          {notifications.length > 0 && (
            <Button 
              variant="danger" 
              size="sm" 
              icon="bi-trash" 
              onClick={() => setShowDeleteAllModal(true)}
            >
              Tout supprimer
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl w-fit">
        {(['all', 'unread', 'read'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              filter === f
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {f === 'all' && `Toutes (${notifications.length})`}
            {f === 'unread' && `Non lues (${unreadCount})`}
            {f === 'read' && `Lues (${notifications.length - unreadCount})`}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        {filteredNotifications.length > 0 ? (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {filteredNotifications.map((notif) => {
              const iconConfig = getNotificationIcon(notif.type);
              return (
                <div
                  key={notif.id}
                  className={`p-4 sm:p-6 transition-colors ${
                    !notif.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center flex-shrink-0 ${iconConfig.bg}`}>
                      <i className={`bi ${iconConfig.icon} ${iconConfig.color} text-lg sm:text-xl`}></i>
                    </div>

                    {/* Content */}
                    <div 
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => handleNotificationClick(notif)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={`font-medium text-gray-900 dark:text-white ${!notif.read ? 'font-semibold' : ''}`}>
                          {notif.title}
                        </h3>
                        {!notif.read && (
                          <Badge variant="info" size="sm">Nouveau</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{notif.message}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-2">
                        <span className="text-xs text-gray-400">{formatTimestamp(notif.createdAt)}</span>
                        {notif.actionUrl && (
                          <span className="text-xs text-secondary hover:underline cursor-pointer">
                            Voir les détails →
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {!notif.read && (
                        <button
                          onClick={() => markAsRead(notif.id)}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                          title="Marquer comme lu"
                        >
                          <i className="bi bi-check-lg text-gray-500"></i>
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notif.id)}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <i className="bi bi-trash text-red-500"></i>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="px-6 py-16 text-center text-gray-500">
            <i className="bi bi-bell-slash text-5xl mb-4 block"></i>
            <p className="text-lg font-medium">Aucune notification</p>
            <p className="text-sm mt-1">
              {filter === 'unread' ? 'Vous avez lu toutes vos notifications' : 'Vous n\'avez pas de notifications'}
            </p>
          </div>
        )}
      </div>

      {/* Delete All Modal */}
      <Modal
        isOpen={showDeleteAllModal}
        onClose={() => setShowDeleteAllModal(false)}
        title="Supprimer toutes les notifications"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowDeleteAllModal(false)}>
              Annuler
            </Button>
            <Button variant="danger" onClick={handleDeleteAll}>
              Supprimer tout
            </Button>
          </>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">
          Êtes-vous sûr de vouloir supprimer toutes les notifications? Cette action est irréversible.
        </p>
      </Modal>
    </div>
  );
};

export default NotificationsPage;
