import { useState, useEffect, useCallback, useRef } from 'react';
import { Badge, Button, Modal } from '../components/ui';
import { useToast } from '../../components/common/Toast';
import {
  auditService,
  AuditLog,
  AuditStats,
  AuditAction,
  AuditLogFilters,
  AuditUser,
  actionTypeConfig,
  getResourceLabel,
  formatDetails,
  resourceLabels,
} from '../../services/admin/auditService';
import { ApiError } from '../../services/api';

/**
 * Activity Logs Page
 * Professional audit trail with filtering, pagination, and export
 * 
 * Features:
 * - Real-time API data
 * - Advanced filtering (date, action, user, resource, search)
 * - Pagination
 * - Statistics dashboard
 * - Multi-format export (CSV, Excel, PDF)
 * - Responsive timeline view
 */

const ActivityLogsPage = () => {
  // State
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [users, setUsers] = useState<AuditUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Filters
  const [filters, setFilters] = useState<AuditLogFilters>({
    action: undefined,
    resource: undefined,
    userId: undefined,
    search: '',
    startDate: undefined,
    endDate: undefined,
  });
  const [dateRange, setDateRange] = useState<string>('30days');
  const [searchInput, setSearchInput] = useState('');

  // Use ref for toast to avoid dependency issues
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  // Track if initial load is done
  const initialLoadDone = useRef(false);

  // Calculate date range - memoized without dependencies that change
  const getDateRangeValue = useCallback((range: string) => {
    const now = new Date();
    let startDate: string | undefined;
    
    switch (range) {
      case 'today':
        startDate = new Date(now.setHours(0, 0, 0, 0)).toISOString();
        break;
      case '7days':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        break;
      case '30days':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        break;
      case '90days':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
        break;
      default:
        startDate = undefined;
    }

    return { startDate, endDate: undefined };
  }, []);

  // Fetch logs - no toast in dependencies
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { startDate, endDate } = getDateRangeValue(dateRange);
      const response = await auditService.getAll({
        page,
        pageSize,
        ...filters,
        startDate,
        endDate,
      });
      
      setLogs(response.items);
      setTotalPages(response.totalPages);
      setTotal(response.total);
    } catch (err) {
      const apiError = err as ApiError;
      const errorMessage = apiError.message || 'Erreur lors du chargement des logs';
      setError(errorMessage);
      // Only show toast on initial load failure, not on every retry
      if (!initialLoadDone.current) {
        toastRef.current.error(errorMessage);
      }
    } finally {
      setLoading(false);
      initialLoadDone.current = true;
    }
  }, [page, pageSize, filters, dateRange, getDateRangeValue]);

  // Fetch stats - separate from logs
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const days = dateRange === 'today' ? 1 : dateRange === '7days' ? 7 : dateRange === '90days' ? 90 : 30;
      const response = await auditService.getStats(days);
      setStats(response);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }, [dateRange]);

  // Fetch users for filter - only once
  const fetchUsers = useCallback(async () => {
    try {
      const response = await auditService.getUsers();
      setUsers(response);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  }, []);

  // Initial load - fetch users only once
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Load logs when dependencies change
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Load stats when date range changes
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Handle search with debounce - don't reset page here to avoid double fetch
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => {
        const newSearch = searchInput || undefined;
        if (prev.search === newSearch) return prev;
        return { ...prev, search: newSearch };
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset page when filters change (except search which is handled above)
  const handleFilterChange = (key: keyof AuditLogFilters, value: string | undefined) => {
    setFilters(prev => {
      const newValue = value || undefined;
      if (prev[key] === newValue) return prev;
      return { ...prev, [key]: newValue };
    });
    setPage(1);
  };

  // Handle date range change
  const handleDateRangeChange = (value: string) => {
    if (value === dateRange) return;
    setDateRange(value);
    setPage(1);
  };

  // View log details
  const handleViewDetails = (log: AuditLog) => {
    setSelectedLog(log);
    setShowDetailModal(true);
  };

  // Export functions
  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    setExporting(true);
    try {
      const { startDate, endDate } = getDateRangeValue(dateRange);
      const allLogs = await auditService.exportCSV({
        ...filters,
        startDate,
        endDate,
      });

      if (allLogs.length === 0) {
        toastRef.current.warning('Aucune donnée à exporter');
        return;
      }

      if (format === 'csv') {
        exportToCSV(allLogs);
      } else if (format === 'excel') {
        exportToExcel(allLogs);
      } else {
        exportToPDF(allLogs);
      }

      toastRef.current.success(`Export ${format.toUpperCase()} réussi`);
      setShowExportModal(false);
    } catch (err) {
      const apiError = err as ApiError;
      toastRef.current.error(apiError.message || 'Erreur lors de l\'export');
    } finally {
      setExporting(false);
    }
  };

  const exportToCSV = (data: AuditLog[]) => {
    const headers = ['Date', 'Utilisateur', 'Email', 'Action', 'Ressource', 'Détails', 'IP', 'User Agent'];
    const rows = data.map(log => [
      formatTimestamp(log.timestamp),
      log.userName,
      log.userEmail,
      actionTypeConfig[log.action]?.label || log.action,
      getResourceLabel(log.resource),
      formatDetails(log.details),
      log.ipAddress || '',
      log.userAgent || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    downloadFile(csvContent, 'journal-activite.csv', 'text/csv;charset=utf-8;');
  };

  const exportToExcel = (data: AuditLog[]) => {
    const headers = ['Date', 'Utilisateur', 'Email', 'Action', 'Ressource', 'Détails', 'IP', 'User Agent'];
    const rows = data.map(log => [
      formatTimestamp(log.timestamp),
      log.userName,
      log.userEmail,
      actionTypeConfig[log.action]?.label || log.action,
      getResourceLabel(log.resource),
      formatDetails(log.details),
      log.ipAddress || '',
      log.userAgent || '',
    ]);

    let html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8"></head>
      <body>
      <table border="1">
        <thead>
          <tr style="background-color: #0d9488; color: white; font-weight: bold;">
            ${headers.map(h => `<th>${h}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map((row, i) => `
            <tr style="background-color: ${i % 2 === 0 ? '#f9fafb' : 'white'}">
              ${row.map(cell => `<td>${escapeHtml(String(cell))}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
      </body>
      </html>
    `;

    downloadFile(html, 'journal-activite.xls', 'application/vnd.ms-excel');
  };

  const exportToPDF = (data: AuditLog[]) => {
    const headers = ['Date', 'Utilisateur', 'Action', 'Ressource', 'Détails'];
    const rows = data.map(log => [
      formatTimestamp(log.timestamp),
      log.userName,
      actionTypeConfig[log.action]?.label || log.action,
      getResourceLabel(log.resource),
      formatDetails(log.details).substring(0, 50),
    ]);

    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Journal d'Activité - Polyclinique Dukire Tubane</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #0d9488; text-align: center; }
          .info { text-align: center; color: #666; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th { background-color: #0d9488; color: white; padding: 8px; text-align: left; }
          td { padding: 6px 8px; border-bottom: 1px solid #ddd; }
          tr:nth-child(even) { background-color: #f9fafb; }
          .footer { margin-top: 20px; text-align: center; color: #999; font-size: 10px; }
        </style>
      </head>
      <body>
        <h1>Journal d'Activité</h1>
        <p class="info">Polyclinique Dukire Tubane - Exporté le ${new Date().toLocaleDateString('fr-FR')}</p>
        <table>
          <thead>
            <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(String(cell))}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
        <p class="footer">Total: ${data.length} entrées</p>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const escapeHtml = (text: string): string => {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  // Format timestamp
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

  // Format relative time
  const formatRelativeTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays < 7) return `Il y a ${diffDays}j`;
    return formatTimestamp(timestamp);
  };

  // Get action count from stats
  const getActionCount = (action: AuditAction): number => {
    if (!stats) return 0;
    const found = stats.byAction.find(a => a.action === action);
    return found?.count || 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <i className="bi bi-clock-history text-secondary"></i>
            Journal d'Activité
          </h1>
          <p className="text-gray-500 mt-1">Audit trail complet des actions utilisateurs</p>
        </div>
        <Button
          variant="outline"
          icon="bi-download"
          onClick={() => setShowExportModal(true)}
          disabled={logs.length === 0}
        >
          Exporter
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              <i className="bi bi-activity text-gray-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {statsLoading ? '...' : stats?.total || 0}
              </p>
              <p className="text-xs text-gray-500">Total</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <i className="bi bi-plus-circle text-green-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {statsLoading ? '...' : getActionCount('create')}
              </p>
              <p className="text-xs text-gray-500">Créations</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <i className="bi bi-pencil text-blue-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {statsLoading ? '...' : getActionCount('update')}
              </p>
              <p className="text-xs text-gray-500">Modifications</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <i className="bi bi-trash text-red-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                {statsLoading ? '...' : getActionCount('delete')}
              </p>
              <p className="text-xs text-gray-500">Suppressions</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <i className="bi bi-box-arrow-in-right text-emerald-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600">
                {statsLoading ? '...' : getActionCount('login')}
              </p>
              <p className="text-xs text-gray-500">Connexions</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <i className="bi bi-shield-check text-purple-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-600">
                {statsLoading ? '...' : getActionCount('two_factor_enable') + getActionCount('two_factor_disable')}
              </p>
              <p className="text-xs text-gray-500">2FA</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-gray-500 mb-1">Rechercher</label>
            <div className="relative">
              <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Rechercher par utilisateur, email, ressource..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
              />
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Période</label>
            <select
              value={dateRange}
              onChange={(e) => handleDateRangeChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
            >
              <option value="today">Aujourd'hui</option>
              <option value="7days">7 derniers jours</option>
              <option value="30days">30 derniers jours</option>
              <option value="90days">90 derniers jours</option>
              <option value="all">Tout</option>
            </select>
          </div>

          {/* Action Type */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Type d'action</label>
            <select
              value={filters.action || ''}
              onChange={(e) => handleFilterChange('action', e.target.value as AuditAction)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
            >
              <option value="">Toutes</option>
              {Object.entries(actionTypeConfig).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* Resource */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Ressource</label>
            <select
              value={filters.resource || ''}
              onChange={(e) => handleFilterChange('resource', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
            >
              <option value="">Toutes</option>
              {Object.entries(resourceLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Second row - User filter */}
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="w-full sm:w-64">
            <label className="block text-xs font-medium text-gray-500 mb-1">Utilisateur</label>
            <select
              value={filters.userId || ''}
              onChange={(e) => handleFilterChange('userId', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
            >
              <option value="">Tous les utilisateurs</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
              ))}
            </select>
          </div>

          {/* Clear filters */}
          {(filters.action || filters.resource || filters.userId || filters.search) && (
            <Button
              variant="ghost"
              size="sm"
              icon="bi-x-circle"
              onClick={() => {
                setFilters({});
                setSearchInput('');
                setPage(1);
              }}
            >
              Effacer les filtres
            </Button>
          )}

          {/* Results count */}
          <div className="ml-auto text-sm text-gray-500">
            {total} résultat{total !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Logs Timeline */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <i className="bi bi-list-ul"></i>
            Historique des activités
          </h2>
          {loading && (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-secondary"></div>
          )}
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {error && !loading ? (
            <div className="px-6 py-12 text-center">
              <i className="bi bi-exclamation-triangle text-4xl text-red-500 mb-2 block"></i>
              <p className="text-red-600 font-medium">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => fetchLogs()}
              >
                <i className="bi bi-arrow-clockwise mr-2"></i>
                Réessayer
              </Button>
            </div>
          ) : loading && logs.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary mx-auto mb-4"></div>
              <p className="text-gray-500">Chargement...</p>
            </div>
          ) : logs.length > 0 ? (
            logs.map((log) => {
              const config = actionTypeConfig[log.action] || {
                icon: 'bi-circle',
                color: 'text-gray-500',
                bgColor: 'bg-gray-100',
                label: log.action,
              };
              
              return (
                <div
                  key={log.id}
                  className="px-4 sm:px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                  onClick={() => handleViewDetails(log)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-full ${config.bgColor} flex items-center justify-center flex-shrink-0 ${config.color}`}>
                      <i className={`bi ${config.icon}`}></i>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {config.label}
                        </span>
                        <Badge variant="secondary" size="sm">
                          {getResourceLabel(log.resource)}
                        </Badge>
                        {log.resourceId && (
                          <span className="text-xs text-gray-400">#{log.resourceId.substring(0, 8)}</span>
                        )}
                      </div>
                      {log.details && (
                        <p className="text-sm text-gray-500 mt-0.5 truncate">
                          {formatDetails(log.details)}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <i className="bi bi-person"></i>
                          {log.userName}
                        </span>
                        {log.ipAddress && (
                          <span className="hidden sm:flex items-center gap-1">
                            <i className="bi bi-pc-display"></i>
                            {log.ipAddress}
                          </span>
                        )}
                        {log.userAgent && (
                          <span className="hidden lg:flex items-center gap-1 truncate max-w-[200px]">
                            <i className="bi bi-browser-chrome"></i>
                            {log.userAgent}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Timestamp */}
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm text-gray-500">
                        {formatRelativeTime(log.timestamp)}
                      </div>
                      <div className="text-xs text-gray-400 hidden sm:block">
                        {formatTimestamp(log.timestamp)}
                      </div>
                    </div>

                    {/* View icon */}
                    <i className="bi bi-chevron-right text-gray-400 hidden sm:block"></i>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-6 py-12 text-center text-gray-500">
              <i className="bi bi-clock-history text-4xl mb-2 block"></i>
              <p className="font-medium">Aucune activité trouvée</p>
              <p className="text-sm mt-1">Essayez de modifier vos filtres</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {page} sur {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
              >
                <i className="bi bi-chevron-left"></i>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || loading}
              >
                <i className="bi bi-chevron-right"></i>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Export Modal */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title="Exporter le journal"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Choisissez le format d'export pour les {total} entrées correspondant à vos filtres.
          </p>
          
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleExport('csv')}
              disabled={exporting}
              className="flex flex-col items-center gap-2 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              <i className="bi bi-filetype-csv text-2xl text-green-600"></i>
              <span className="text-sm font-medium">CSV</span>
            </button>
            <button
              onClick={() => handleExport('excel')}
              disabled={exporting}
              className="flex flex-col items-center gap-2 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              <i className="bi bi-file-earmark-excel text-2xl text-emerald-600"></i>
              <span className="text-sm font-medium">Excel</span>
            </button>
            <button
              onClick={() => handleExport('pdf')}
              disabled={exporting}
              className="flex flex-col items-center gap-2 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              <i className="bi bi-file-earmark-pdf text-2xl text-red-600"></i>
              <span className="text-sm font-medium">PDF</span>
            </button>
          </div>

          {exporting && (
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-secondary"></div>
              Export en cours...
            </div>
          )}
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Détails de l'activité"
        size="md"
      >
        {selectedLog && (
          <div className="space-y-6">
            {/* Action Header */}
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full ${actionTypeConfig[selectedLog.action]?.bgColor || 'bg-gray-100'} flex items-center justify-center ${actionTypeConfig[selectedLog.action]?.color || 'text-gray-500'}`}>
                <i className={`bi ${actionTypeConfig[selectedLog.action]?.icon || 'bi-circle'} text-xl`}></i>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {actionTypeConfig[selectedLog.action]?.label || selectedLog.action}
                </h3>
                <p className="text-sm text-gray-500">{formatTimestamp(selectedLog.timestamp)}</p>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase">Utilisateur</label>
                <p className="mt-1 text-gray-900 dark:text-white">{selectedLog.userName}</p>
                <p className="text-sm text-gray-500">{selectedLog.userEmail}</p>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase">Ressource</label>
                <p className="mt-1 text-gray-900 dark:text-white">{getResourceLabel(selectedLog.resource)}</p>
                {selectedLog.resourceId && (
                  <p className="text-sm text-gray-500">ID: {selectedLog.resourceId}</p>
                )}
              </div>
              {selectedLog.ipAddress && (
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">Adresse IP</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedLog.ipAddress}</p>
                </div>
              )}
              {selectedLog.userAgent && (
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">Navigateur</label>
                  <p className="mt-1 text-gray-900 dark:text-white text-sm truncate">{selectedLog.userAgent}</p>
                </div>
              )}
            </div>

            {/* Details JSON */}
            {selectedLog.details && Object.keys(selectedLog.details).length > 0 && (
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase">Détails supplémentaires</label>
                <div className="mt-2 bg-gray-50 dark:bg-gray-800 rounded-lg p-4 overflow-auto max-h-48">
                  <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setShowDetailModal(false)}>
                Fermer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ActivityLogsPage;
