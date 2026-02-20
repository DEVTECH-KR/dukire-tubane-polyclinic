import { useState, useMemo, useEffect } from 'react';
import { TableColumn, SortConfig, PaginationInfo } from '../../../types/admin';

interface DataTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyField: keyof T;
  title?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  pagination?: PaginationInfo;
  onPageChange?: (page: number) => void;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  emptyMessage?: string;
  actions?: (row: T) => React.ReactNode;
  bulkActions?: React.ReactNode;
  selectedRows?: T[];
  onSelectionChange?: (selected: T[]) => void;
  filters?: React.ReactNode;
}

// Breakpoints matching Tailwind: sm=640, lg=1024
const SM_BREAKPOINT = 640;
const LG_BREAKPOINT = 1024;

function DataTable<T extends object>({
  data,
  columns,
  keyField,
  title,
  searchable = true,
  searchPlaceholder = 'Rechercher...',
  pagination,
  onPageChange,
  onRowClick,
  loading = false,
  emptyMessage = 'Aucune donnée disponible',
  actions,
  bulkActions,
  selectedRows = [],
  onSelectionChange,
  filters,
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  // Track window width for responsive column filtering
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Filter columns based on screen size — removes them from the DOM entirely
  const visibleColumns = useMemo(() => {
    return columns.filter((col) => {
      if (col.hideOnMobile && windowWidth < SM_BREAKPOINT) return false;
      if (col.hideOnTablet && windowWidth < LG_BREAKPOINT) return false;
      return true;
    });
  }, [columns, windowWidth]);

  // Filter data based on search - searches ALL properties, not just visible columns
  const filteredData = useMemo(() => {
    if (!searchQuery) return data;
    
    const query = searchQuery.toLowerCase();
    
    return data.filter(row => {
      return Object.values(row).some(value => {
        if (value === null || value === undefined) return false;
        if (typeof value === 'object') {
          return JSON.stringify(value).toLowerCase().includes(query);
        }
        return String(value).toLowerCase().includes(query);
      });
    });
  }, [data, searchQuery]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;
    
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortConfig.key as keyof T];
      const bVal = b[sortConfig.key as keyof T];
      
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      
      const comparison = String(aVal).localeCompare(String(bVal));
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [filteredData, sortConfig]);

  const handleSort = (key: string) => {
    setSortConfig(prev => {
      if (prev?.key === key) {
        return prev.direction === 'asc' 
          ? { key, direction: 'desc' }
          : null;
      }
      return { key, direction: 'asc' };
    });
  };

  const isSelected = (row: T) => {
    return selectedRows.some(r => r[keyField] === row[keyField]);
  };

  const toggleSelection = (row: T) => {
    if (!onSelectionChange) return;
    
    if (isSelected(row)) {
      onSelectionChange(selectedRows.filter(r => r[keyField] !== row[keyField]));
    } else {
      onSelectionChange([...selectedRows, row]);
    }
  };

  const toggleSelectAll = () => {
    if (!onSelectionChange) return;
    
    if (selectedRows.length === sortedData.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange([...sortedData]);
    }
  };

  const totalColSpan = visibleColumns.length + (onSelectionChange ? 1 : 0) + (actions ? 1 : 0);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden w-full max-w-full">
      {/* Header */}
      {(title || searchable || filters || bulkActions) && (
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            {title && (
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
            )}
            
            <div className="flex-1 flex flex-col sm:flex-row gap-3">
              {searchable && (
                <div className="relative flex-1 max-w-md">
                  <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                  <input
                    type="text"
                    placeholder={searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-secondary/50 text-sm"
                  />
                </div>
              )}
              
              {filters}
            </div>
            
            {selectedRows.length > 0 && bulkActions && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">{selectedRows.length} sélectionné(s)</span>
                {bulkActions}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto max-w-full">
        <table className="w-full table-auto">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {onSelectionChange && (
                <th className="px-3 sm:px-4 py-3 w-12">
                  <input
                    type="checkbox"
                    checked={sortedData.length > 0 && selectedRows.length === sortedData.length}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                    aria-label="Sélectionner tout"
                  />
                </th>
              )}
              {visibleColumns.map((col) => (
                <th
                  key={String(col.key)}
                  className={`px-3 sm:px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap ${
                    col.sortable ? 'cursor-pointer hover:text-gray-900 dark:hover:text-white' : ''
                  }`}
                  style={{ width: col.width }}
                  onClick={() => col.sortable && handleSort(String(col.key))}
                  aria-sort={sortConfig?.key === col.key ? (sortConfig.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && (
                      <span className="text-gray-400" aria-hidden="true">
                        {sortConfig?.key === col.key ? (
                          <i className={`bi bi-chevron-${sortConfig.direction === 'asc' ? 'up' : 'down'}`}></i>
                        ) : (
                          <i className="bi bi-chevron-expand"></i>
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {actions && <th className="px-3 sm:px-4 py-3 w-16 sm:w-24"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {loading ? (
              <tr>
                <td colSpan={totalColSpan} className="px-4 py-12 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary mx-auto"></div>
                  <p className="mt-2 text-sm text-gray-500">Chargement...</p>
                </td>
              </tr>
            ) : sortedData.length === 0 ? (
              <tr>
                <td colSpan={totalColSpan} className="px-4 py-12 text-center text-gray-500">
                  <i className="bi bi-inbox text-4xl mb-2 block"></i>
                  <p>{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              sortedData.map((row) => (
                <tr
                  key={String(row[keyField])}
                  className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                    onRowClick ? 'cursor-pointer' : ''
                  } ${isSelected(row) ? 'bg-secondary/5' : ''}`}
                  onClick={() => onRowClick?.(row)}
                >
                  {onSelectionChange && (
                    <td className="px-3 sm:px-4 py-2 sm:py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected(row)}
                        onChange={() => toggleSelection(row)}
                        className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                      />
                    </td>
                  )}
                  {visibleColumns.map((col) => (
                    <td 
                      key={String(col.key)} 
                      className="px-3 sm:px-4 py-2 sm:py-3 text-sm text-gray-700 dark:text-gray-300"
                    >
                      {col.render 
                        ? col.render(row[col.key as keyof T], row)
                        : String(row[col.key as keyof T] ?? '-')
                      }
                    </td>
                  ))}
                  {actions && (
                    <td className="px-3 sm:px-4 py-2 sm:py-3" onClick={(e) => e.stopPropagation()}>
                      {actions(row)}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-gray-500 text-center sm:text-left">
            <span className="hidden sm:inline">Affichage de </span>
            {(pagination.currentPage - 1) * pagination.itemsPerPage + 1}-
            {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}
            <span className="hidden sm:inline"> sur</span>
            <span className="sm:hidden">/</span> {pagination.totalItems}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange?.(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <i className="bi bi-chevron-left"></i>
            </button>
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              let pageNum;
              if (pagination.totalPages <= 5) {
                pageNum = i + 1;
              } else if (pagination.currentPage <= 3) {
                pageNum = i + 1;
              } else if (pagination.currentPage >= pagination.totalPages - 2) {
                pageNum = pagination.totalPages - 4 + i;
              } else {
                pageNum = pagination.currentPage - 2 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => onPageChange?.(pageNum)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    pagination.currentPage === pageNum
                      ? 'bg-secondary text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => onPageChange?.(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
