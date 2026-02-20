import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdmin } from '../../context';

const AdminHeader = () => {
  const { 
    user, 
    logout, 
    sidebarOpen, 
    setSidebarOpen, 
    sidebarCollapsed, 
    setSidebarCollapsed,
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    isSocketConnected,
  } = useAdmin();
  
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleNotificationClick = (notif: typeof notifications[0]) => {
    markAsRead(notif.id);
    if (notif.actionUrl) {
      navigate(notif.actionUrl);
      setShowNotifications(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return 'bi-check-circle-fill text-green-500';
      case 'warning': return 'bi-exclamation-triangle-fill text-yellow-500';
      case 'error': return 'bi-x-circle-fill text-red-500';
      default: return 'bi-info-circle-fill text-blue-500';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `Il y a ${minutes}m`;
    if (hours < 24) return `Il y a ${hours}h`;
    return `Il y a ${days}j`;
  };

  return (
    <header className={`fixed top-0 h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-30 transition-all duration-300 left-0 right-0 ${sidebarCollapsed ? 'lg:left-20' : 'lg:left-72'}`}>
      <div className="h-full flex items-center justify-between px-3 sm:px-4 lg:px-6 w-full min-w-0">
        {/* Left Section */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            aria-label={sidebarOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={sidebarOpen}
            type="button"
          >
            <i className="bi bi-list text-xl" aria-hidden="true"></i>
          </button>

          {/* Desktop Collapse Toggle */}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden lg:flex p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            aria-label={sidebarCollapsed ? 'Développer la barre latérale' : 'Réduire la barre latérale'}
            aria-expanded={!sidebarCollapsed}
            type="button"
          >
            <i className={`bi ${sidebarCollapsed ? 'bi-arrow-bar-right' : 'bi-arrow-bar-left'} text-xl`} aria-hidden="true"></i>
          </button>

          {/* Search */}
          <div className="hidden sm:flex items-center">
            {showSearch ? (
              <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2" role="search">
                <i className="bi bi-search text-gray-400 mr-2" aria-hidden="true"></i>
                <label htmlFor="admin-search" className="sr-only">Rechercher</label>
                <input
                  id="admin-search"
                  type="search"
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none w-40 md:w-64 text-sm"
                  autoFocus
                />
                <button 
                  onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                  aria-label="Fermer la recherche"
                  type="button"
                >
                  <i className="bi bi-x text-gray-400 hover:text-gray-600" aria-hidden="true"></i>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSearch(true)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Ouvrir la recherche"
                type="button"
              >
                <i className="bi bi-search text-xl text-gray-600 dark:text-gray-300" aria-hidden="true"></i>
              </button>
            )}
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Quick Links - Desktop only */}
          <Link
            to="/"
            target="_blank"
            className="hidden md:flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <i className="bi bi-box-arrow-up-right"></i>
            <span>Voir le site</span>
          </Link>

          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors relative"
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} non lues)` : ''}`}
              aria-expanded={showNotifications}
              aria-haspopup="true"
              type="button"
            >
              <i className="bi bi-bell text-xl text-gray-600 dark:text-gray-300" aria-hidden="true"></i>
              {unreadCount > 0 && (
                <span 
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
                  aria-hidden="true"
                >
                  {unreadCount}
                </span>
              )}
              {/* WebSocket connection indicator */}
              <span 
                className={`absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-gray-900 ${
                  isSocketConnected ? 'bg-green-500' : 'bg-gray-400'
                }`}
                aria-label={isSocketConnected ? 'Connecté en temps réel' : 'Déconnecté du temps réel'}
              />
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="fixed sm:absolute inset-x-4 sm:inset-x-auto sm:right-0 top-16 sm:top-auto sm:mt-2 w-auto sm:w-80 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-secondary hover:underline whitespace-nowrap"
                    >
                      Tout marquer comme lu
                    </button>
                  )}
                </div>
                <div className="max-h-[60vh] sm:max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 5).map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => handleNotificationClick(notif)}
                        className={`px-4 py-3 border-b border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                          !notif.read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''
                        }`}
                      >
                        <div className="flex gap-3">
                          <i className={`bi ${getNotificationIcon(notif.type)} text-lg mt-0.5 flex-shrink-0`}></i>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!notif.read ? 'font-semibold' : ''} text-gray-900 dark:text-white truncate`}>
                              {notif.title}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                              {notif.message}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-xs text-gray-400">
                                {formatTime(notif.createdAt)}
                              </p>
                              {notif.actionUrl && (
                                <span className="text-xs text-secondary hidden sm:inline">
                                  Voir →
                                </span>
                              )}
                            </div>
                          </div>
                          {!notif.read && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-8 text-center text-gray-500">
                      <i className="bi bi-bell-slash text-3xl mb-2"></i>
                      <p className="text-sm">Aucune notification</p>
                    </div>
                  )}
                </div>
                <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
                  <Link
                    to="/admin/notifications"
                    className="block w-full text-center text-sm text-secondary hover:underline font-medium"
                    onClick={() => setShowNotifications(false)}
                  >
                    Voir toutes les notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              aria-label="Menu utilisateur"
              aria-expanded={showUserMenu}
              aria-haspopup="true"
              type="button"
            >
              <img
                src={user?.avatar || '/assets/img/team/default-avatar.png'}
                alt={`Photo de profil de ${user?.firstName} ${user?.lastName}`}
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500 capitalize">{user?.role.replace('_', ' ')}</p>
              </div>
              <i className="bi bi-chevron-down text-xs text-gray-500 hidden md:block"></i>
            </button>

            {/* User Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>
                <div className="py-2">
                  <Link
                    to="/admin/profile"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <i className="bi bi-person"></i>
                    Mon profil
                  </Link>
                  <Link
                    to="/admin/settings"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <i className="bi bi-gear"></i>
                    Paramètres
                  </Link>
                  <Link
                    to="/admin/logs"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <i className="bi bi-clock-history"></i>
                    Journal d'activité
                  </Link>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 py-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <i className="bi bi-box-arrow-right"></i>
                    Déconnexion
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
