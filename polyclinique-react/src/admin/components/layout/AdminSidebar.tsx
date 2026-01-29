import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAdmin } from '../../context';
import { AdminMenuItem } from '../../../types/admin';

const AdminSidebar = () => {
  const { sidebarOpen, sidebarCollapsed, setSidebarOpen } = useAdmin();
  const location = useLocation();
  
  // State to track which menu items are expanded
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());

  /**
   * Menu items aligned with platform scope:
   * 1. Public Information (Marketing & Showcase)
   * 2. Patient Engagement (Lead Generation)
   * 3. Partner Space (Corporate)
   * 4. External Communication
   */
  const menuItems: AdminMenuItem[] = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: 'bi-grid-1x2-fill',
      path: '/admin',
    },
    
    // === 1. PUBLIC INFORMATION MANAGEMENT ===
    {
      id: 'public-info',
      label: 'Informations Publiques',
      icon: 'bi-info-circle',
      children: [
        { id: 'services', label: 'Services', icon: 'bi-clipboard2-pulse', path: '/admin/services' },
        { id: 'doctors', label: 'Équipe Médicale', icon: 'bi-person-badge', path: '/admin/doctors' },
        { id: 'testimonials', label: 'Témoignages', icon: 'bi-chat-quote', path: '/admin/testimonials' },
        { id: 'gallery', label: 'Galerie', icon: 'bi-images', path: '/admin/gallery' },
      ],
    },
    
    // === 2. PATIENT ENGAGEMENT (LEAD GENERATION) ===
    {
      id: 'engagement',
      label: 'Demandes & Contacts',
      icon: 'bi-envelope-open',
      children: [
        { id: 'appointment-requests', label: 'Demandes de RDV', icon: 'bi-calendar-check', path: '/admin/appointment-requests', badge: { count: 5, color: 'bg-red-500' } },
        { id: 'contact-messages', label: 'Messages', icon: 'bi-chat-dots', path: '/admin/messages', badge: { count: 3, color: 'bg-blue-500' } },
      ],
    },
    
    // === 3. NEWS & ANNOUNCEMENTS ===
    {
      id: 'content',
      label: 'Actualités',
      icon: 'bi-newspaper',
      children: [
        { id: 'news', label: 'Articles', icon: 'bi-file-earmark-text', path: '/admin/news' },
        { id: 'announcements', label: 'Annonces', icon: 'bi-megaphone', path: '/admin/announcements' },
      ],
    },
    
    // === 4. PARTNER SPACE ===
    {
      id: 'partners',
      label: 'Partenaires',
      icon: 'bi-building',
      children: [
        { id: 'partners-list', label: 'Nos Partenaires', icon: 'bi-list-ul', path: '/admin/partners' },
        { id: 'partner-requests', label: 'Demandes', icon: 'bi-inbox', path: '/admin/partners/requests', badge: { count: 2, color: 'bg-yellow-500' } },
      ],
    },
    
    // === 5. EXTERNAL COMMUNICATION ===
    {
      id: 'communication',
      label: 'Communication',
      icon: 'bi-broadcast',
      children: [
        { id: 'newsletter', label: 'Newsletter', icon: 'bi-envelope-at', path: '/admin/newsletter' },
        { id: 'faq', label: 'FAQ', icon: 'bi-question-circle', path: '/admin/faq' },
      ],
    },
    
    // === 6. SYSTEM ===
    {
      id: 'system',
      label: 'Système',
      icon: 'bi-sliders',
      children: [
        { id: 'users', label: 'Utilisateurs', icon: 'bi-people', path: '/admin/users' },
        { id: 'logs', label: 'Journal d\'activité', icon: 'bi-clock-history', path: '/admin/logs' },
        { id: 'settings', label: 'Paramètres', icon: 'bi-gear', path: '/admin/settings' },
      ],
    },
  ];

  const isActive = (path?: string) => {
    if (!path) return false;
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const isChildActive = (children?: AdminMenuItem[]) => {
    if (!children) return false;
    return children.some(child => isActive(child.path));
  };

  // Auto-expand menus when their child route is active
  useEffect(() => {
    menuItems.forEach(item => {
      if (item.children && isChildActive(item.children)) {
        setExpandedMenus(prev => new Set([...prev, item.id]));
      }
    });
  }, [location.pathname]);

  // Toggle menu expansion
  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev => {
      const newSet = new Set(prev);
      if (newSet.has(menuId)) {
        newSet.delete(menuId);
      } else {
        newSet.add(menuId);
      }
      return newSet;
    });
  };

  // Check if a menu is expanded
  const isExpanded = (menuId: string) => expandedMenus.has(menuId);

  const renderMenuItem = (item: AdminMenuItem, isChild = false) => {
    const hasChildren = item.children && item.children.length > 0;
    const active = isActive(item.path) || isChildActive(item.children);
    const expanded = isExpanded(item.id);

    if (hasChildren) {
      return (
        <div key={item.id} className="mb-1">
          <button
            onClick={() => toggleMenu(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              active
                ? 'bg-secondary/10 text-secondary'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            } ${sidebarCollapsed ? 'justify-center' : ''}`}
          >
            <i className={`bi ${item.icon} text-lg`}></i>
            {!sidebarCollapsed && (
              <>
                <span className="flex-1 text-left font-medium text-sm">{item.label}</span>
                <i className={`bi bi-chevron-down text-xs transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}></i>
              </>
            )}
          </button>
          
          {/* Submenu - animated */}
          <div
            className={`overflow-hidden transition-all duration-200 ease-in-out ${
              !sidebarCollapsed && expanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            <div className="ml-4 mt-1 border-l-2 border-gray-200 dark:border-gray-700 pl-4 space-y-1 py-1">
              {item.children?.map(child => renderMenuItem(child, true))}
            </div>
          </div>
        </div>
      );
    }

    return (
      <Link
        key={item.id}
        to={item.path!}
        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
          active
            ? isChild
              ? 'text-secondary font-medium bg-secondary/10'
              : 'bg-secondary text-white shadow-lg shadow-secondary/30'
            : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
        } ${sidebarCollapsed && !isChild ? 'justify-center' : ''}`}
        onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
      >
        <i className={`bi ${item.icon} ${isChild ? 'text-sm' : 'text-lg'}`}></i>
        {(!sidebarCollapsed || isChild) && (
          <>
            <span className={`flex-1 ${isChild ? 'text-sm' : 'font-medium text-sm'}`}>{item.label}</span>
            {item.badge && (
              <span className={`${item.badge.color} text-white text-xs px-2 py-0.5 rounded-full`}>
                {item.badge.count}
              </span>
            )}
          </>
        )}
      </Link>
    );
  };

  return (
    <>
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-50 transition-all duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${sidebarCollapsed ? 'w-20' : 'w-72'}`}
      >
        {/* Logo */}
        <div className={`h-16 flex items-center border-b border-gray-200 dark:border-gray-800 ${sidebarCollapsed ? 'justify-center px-2' : 'px-6'}`}>
          <Link to="/admin" className="flex items-center gap-2">
            {sidebarCollapsed ? (
              <span className="text-2xl font-bold text-secondary">DT</span>
            ) : (
              <>
                <span className="text-xl font-bold text-primary dark:text-white">
                  Dukire<span className="text-secondary">Tubane</span>
                </span>
                <span className="text-xs bg-secondary/10 text-secondary px-2 py-0.5 rounded-full font-medium">
                  Admin
                </span>
              </>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1 h-[calc(100%-4rem)] overflow-y-auto custom-scrollbar">
          {menuItems.map(item => renderMenuItem(item))}
        </nav>
      </aside>
    </>
  );
};

export default AdminSidebar;
