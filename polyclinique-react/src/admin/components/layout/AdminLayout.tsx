import { Outlet } from 'react-router-dom';
import { useAdmin } from '../../context';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import NotificationToastListener from '../NotificationToastListener';

const AdminLayout = () => {
  const { sidebarCollapsed, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 overflow-x-hidden w-full max-w-full">
      {/* Real-time notification toast listener */}
      <NotificationToastListener />
      
      {/* Sidebar */}
      <AdminSidebar />

      {/* Header — outside transition wrapper so fixed positioning works relative to viewport */}
      <AdminHeader />

      {/* Main Content — transition only margin-left, not all properties */}
      <div
        className={`overflow-hidden max-w-full min-w-0 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72'}`}
        style={{ transition: 'margin-left 300ms ease' }}
      >
        {/* Page Content */}
        <main className="pt-16 min-h-screen overflow-hidden">
          <div className="p-3 sm:p-4 lg:p-6 max-w-full overflow-hidden">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
