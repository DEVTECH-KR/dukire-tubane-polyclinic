import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAdmin } from '../../context';
import { useSettings } from '../../../context';
import { usePermission } from '../../hooks/usePermission';
import { AdminMenuItem, Permission } from '../../../types/admin';
import { adminAppointmentService, adminMessageService, adminPartnerService } from '../../../services/admin';

// Type for pending counts
interface PendingCounts {
  appointments: number;
  messages: number;
  partnerRequests: number;
}

const AdminSidebar = () => {
  const { sidebarOpen, sidebarCollapsed, setSidebarOpen, isAuthenticated } = useAdmin();
  const { settings } = useSettings();
  const { hasPermission, isSuperAdmin } = usePermission();
  const location = useLocation();
  
  // State to track which menu items are expanded
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());
  
  // State for pending counts (real-time badges)
  const [pendingCounts, setPendingCounts] = useState<PendingCounts>({
    appointments: 0,
    messages: 0,
    partnerRequests: 0,
  });

  // Fetch pending counts from API
  const fetchPendingCounts = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      // Fetch all stats in parallel
      const [appointmentStats, messageStats, partnerStats] = await Promise.all([
        adminAppointmentService.getStats().catch(() => ({ pending: 0 })),
        adminMessageService.getStats().catch(() => ({ unread: 0 })),
        adminPartnerService.getRequestStats().catch(() => ({ pending: 0 })),
      ]);

      setPendingCounts({
        appointments: appointmentStats.pending || 0,
        messages: messageStats.unread || 0,
        partnerRequests: partnerStats.pending || 0,
      });
    } catch (error) {
      console.error('Failed to fetch pending counts:', error);
    }
  }, [isAuthenticated]);

  // Fetch counts on mount and when authenticated
  useEffect(() => {
    fetchPendingCounts();
  }, [fetchPendingCounts]);

  // Listen for real-time notification events to update counts
  useEffect(() => {
    const handleNewNotification = (event: CustomEvent) => {
      const notification = event.detail;
      
      // Update counts based on notification type/action URL
      if (notification.actionUrl?.includes('/appointment')) {
        setPendingCounts(prev => ({ ...prev, appointments: prev.appointments + 1 }));
      } else if (notification.actionUrl?.includes('/messages')) {
        setPendingCounts(prev => ({ ...prev, messages: prev.messages + 1 }));
      } else if (notification.actionUrl?.includes('/partners')) {
        setPendingCounts(prev => ({ ...prev, partnerRequests: prev.partnerRequests + 1 }));
      }
    };

    // Listen for manual refresh requests (e.g., after processing an item)
    const handleRefreshCounts = () => {
      fetchPendingCounts();
    };

    window.addEventListener('admin:new-notification', handleNewNotification as EventListener);
    window.addEventListener('admin:refresh-counts', handleRefreshCounts);
    
    return () => {
      window.removeEventListener('admin:new-notification', handleNewNotification as EventListener);
      window.removeEventListener('admin:refresh-counts', handleRefreshCounts);
    };
  }, [fetchPendingCounts]);

  // Refresh counts when navigating to relevant pages (user might have processed items)
  useEffect(() => {
    // Refresh counts when user visits these pages
    if (
      location.pathname.includes('/appointment') ||
      location.pathname.includes('/messages') ||
      location.pathname.includes('/partners')
    ) {
      // Small delay to allow any actions to complete
      const timer = setTimeout(fetchPendingCounts, 500);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, fetchPendingCounts]);

  /**
   * Menu items aligned with platform scope:
   * Each item can have a permission property that controls visibility
   * If no permission is specified, the item is visible to all authenticated users
   */
  const menuItems: AdminMenuItem[] = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: 'bi-grid-1x2-fill',
      path: '/admin',
      permission: 'dashboard.view',
    },
    
    // === 1. PUBLIC INFORMATION MANAGEMENT ===
    {
      id: 'public-info',
      label: 'Informations Publiques',
      icon: 'bi-info-circle',
      children: [
        { id: 'departments', label: 'Départements', icon: 'bi-hospital', path: '/admin/departments', permission: 'doctors.view' },
        { id: 'services', label: 'Services', icon: 'bi-clipboard2-pulse', path: '/admin/services', permission: 'services.view' },
        { id: 'doctors', label: 'Équipe Médicale', icon: 'bi-person-badge', path: '/admin/doctors', permission: 'doctors.view' },
        { id: 'testimonials', label: 'Témoignages', icon: 'bi-chat-quote', path: '/admin/testimonials', permission: 'testimonials.view' },
        { id: 'gallery', label: 'Galerie', icon: 'bi-images', path: '/admin/gallery', permission: 'gallery.view' },
      ],
    },
    
    // === 2. PATIENT ENGAGEMENT (LEAD GENERATION) ===
    {
      id: 'engagement',
      label: 'Demandes & Contacts',
      icon: 'bi-envelope-open',
      children: [
        { 
          id: 'appointment-requests', 
          label: 'Demandes de RDV', 
          icon: 'bi-calendar-check', 
          path: '/admin/appointment-requests', 
          permission: 'appointments.view', 
          badge: pendingCounts.appointments > 0 ? { count: pendingCounts.appointments, color: 'bg-red-500' } : undefined 
        },
        { 
          id: 'contact-messages', 
          label: 'Messages', 
          icon: 'bi-chat-dots', 
          path: '/admin/messages', 
          permission: 'messages.view', 
          badge: pendingCounts.messages > 0 ? { count: pendingCounts.messages, color: 'bg-blue-500' } : undefined 
        },
      ],
    },
    
    // === 3. NEWS & ANNOUNCEMENTS ===
    {
      id: 'content',
      label: 'Actualités',
      icon: 'bi-newspaper',
      children: [
        { id: 'news', label: 'Articles', icon: 'bi-file-earmark-text', path: '/admin/news', permission: 'news.view' },
        { id: 'announcements', label: 'Annonces', icon: 'bi-megaphone', path: '/admin/announcements', permission: 'announcements.view' },
      ],
    },
    
    // === 4. PARTNER SPACE ===
    {
      id: 'partners',
      label: 'Partenaires',
      icon: 'bi-building',
      children: [
        { id: 'partners-list', label: 'Nos Partenaires', icon: 'bi-list-ul', path: '/admin/partners', permission: 'partners.view' },
        { 
          id: 'partner-requests', 
          label: 'Demandes', 
          icon: 'bi-inbox', 
          path: '/admin/partners/requests', 
          permission: 'partners.view', 
          badge: pendingCounts.partnerRequests > 0 ? { count: pendingCounts.partnerRequests, color: 'bg-yellow-500' } : undefined 
        },
      ],
    },
    
    // === 5. EXTERNAL COMMUNICATION ===
    {
      id: 'communication',
      label: 'Communication',
      icon: 'bi-broadcast',
      children: [
        { id: 'newsletter', label: 'Newsletter', icon: 'bi-envelope-at', path: '/admin/newsletter', permission: 'newsletter.view' },
        { id: 'faq', label: 'FAQ', icon: 'bi-question-circle', path: '/admin/faq', permission: 'faq.view' },
      ],
    },
    
    // === 6. SYSTEM ===
    {
      id: 'system',
      label: 'Système',
      icon: 'bi-sliders',
      children: [
        { id: 'users', label: 'Utilisateurs', icon: 'bi-people', path: '/admin/users', permission: 'users.view' },
        { id: 'logs', label: 'Journal d\'activité', icon: 'bi-clock-history', path: '/admin/logs', permission: 'system.view' },
        { id: 'settings', label: 'Paramètres', icon: 'bi-gear', path: '/admin/settings', permission: 'settings.view' },
      ],
    },
  ];

  /**
   * Filter menu items based on user permissions
   * Super admin sees everything
   * Regular users only see items they have permission for
   */
  const filteredMenuItems = useMemo(() => {
    const filterItem = (item: AdminMenuItem): AdminMenuItem | null => {
      // Super admin sees everything
      if (isSuperAdmin) return item;

      // If item has children, filter them first
      if (item.children && item.children.length > 0) {
        const filteredChildren = item.children
          .map(filterItem)
          .filter((child): child is AdminMenuItem => child !== null);
        
        // If no children remain after filtering, hide the parent
        if (filteredChildren.length === 0) return null;
        
        return { ...item, children: filteredChildren };
      }

      // Check permission for leaf items
      if (item.permission && !hasPermission(item.permission as Permission)) {
        return null;
      }

      return item;
    };

    return menuItems
      .map(filterItem)
      .filter((item): item is AdminMenuItem => item !== null);
  }, [hasPermission, isSuperAdmin]);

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
    filteredMenuItems.forEach(item => {
      if (item.children && isChildActive(item.children)) {
        setExpandedMenus(prev => new Set([...prev, item.id]));
      }
    });
  }, [location.pathname, filteredMenuItems]);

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
        className={`fixed top-0 left-0 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-50 transition-transform duration-300 w-72 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-72'}`}
        role="navigation"
        aria-label="Menu principal de l'administration"
      >
        {/* Logo */}
        <div className={`h-16 flex items-center border-b border-gray-200 dark:border-gray-800 ${sidebarCollapsed ? 'justify-center px-2' : 'px-6'}`}>
          <Link to="/admin" className="flex items-center gap-2">
            {sidebarCollapsed ? (
              <span className="text-2xl font-bold text-secondary">DT</span>
            ) : (
              <>
                {settings?.logo ? (
                  <img src={settings.logo} alt={settings.clinicNameFr || 'Polyclinique'} className="h-10 w-auto object-contain" />
                ) : (
                  <span className="text-xl font-bold text-primary dark:text-white">
                    Dukire<span className="text-secondary">Tubane</span>
                  </span>
                )}
                <span className="text-xs bg-secondary/10 text-secondary px-2 py-0.5 rounded-full font-medium">
                  Admin
                </span>
              </>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1 h-[calc(100%-4rem)] overflow-y-auto custom-scrollbar">
          {filteredMenuItems.map(item => renderMenuItem(item))}
        </nav>
      </aside>
    </>
  );
};

export default AdminSidebar;
