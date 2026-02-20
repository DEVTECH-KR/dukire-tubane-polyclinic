import { useState, useEffect, useCallback, useMemo } from 'react';
import { Badge, Button, Modal, DetailModal, DetailSection, CloudinaryImageUpload } from '../components/ui';
import { GalleryItem, GalleryCategory, CreateGalleryItemDto } from '../../types/gallery';
import { useToast, useConfirm } from '../../components/common';
import { adminGalleryService } from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';

/**
 * Gallery Management Page
 * Full CRUD for managing gallery images displayed on the website
 */

const categoryLabels: Record<GalleryCategory, string> = {
  'facilities': 'Installations',
  'staff': 'Personnel',
  'equipment': 'Équipements',
  'events': 'Événements',
  'patients': 'Patients',
};

const categoryOptions: { value: GalleryCategory; label: string }[] = [
  { value: 'facilities', label: 'Installations' },
  { value: 'staff', label: 'Personnel' },
  { value: 'equipment', label: 'Équipements' },
  { value: 'events', label: 'Événements' },
  { value: 'patients', label: 'Patients' },
];

/**
 * Get default form data
 */
const getDefaultFormData = (): CreateGalleryItemDto => ({
  title: '',
  titleFr: '',
  description: '',
  descriptionFr: '',
  image: '',
  thumbnail: '',
  category: 'facilities',
  order: 0,
  isActive: true,
});

const GalleryManagementPage = () => {
  // Data state
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);

  // Detail view state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  // Filter state
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // View mode
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Pagination state
  const [pagination, setPagination] = useState({ page: 1, pageSize: 50, total: 0 });

  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // Form state
  const [formData, setFormData] = useState<CreateGalleryItemDto>(getDefaultFormData());
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Stats
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, byCategory: {} as Record<string, number> });

  /**
   * Fetch gallery items with current filters
   */
  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const filterParams: {
        page: number;
        pageSize: number;
        category?: string;
        isActive?: boolean;
        search?: string;
        sortBy?: string;
        sortOrder?: 'ASC' | 'DESC';
      } = {
        page: pagination.page,
        pageSize: pagination.pageSize,
        sortBy: 'order',
        sortOrder: 'ASC',
      };

      // Add category filter if not 'all'
      if (categoryFilter !== 'all') {
        filterParams.category = categoryFilter;
      }

      // Add status filter
      if (statusFilter === 'active') {
        filterParams.isActive = true;
      } else if (statusFilter === 'inactive') {
        filterParams.isActive = false;
      }

      // Add search filter
      if (searchQuery.trim()) {
        filterParams.search = searchQuery.trim();
      }

      const response = await adminGalleryService.getAll(filterParams);
      setItems(response.items || []);
      setPagination(prev => ({ ...prev, total: response.total || 0 }));

      // Fetch stats
      try {
        const statsData = await adminGalleryService.getStats();
        setStats(statsData);
      } catch {
        // Calculate from response if stats endpoint fails
        const allItems = response.items || [];
        const byCategory: Record<string, number> = {};
        allItems.forEach(item => {
          byCategory[item.category] = (byCategory[item.category] || 0) + 1;
        });
        setStats({
          total: response.total || 0,
          active: allItems.filter(i => i.isActive !== false).length,
          inactive: allItems.filter(i => i.isActive === false).length,
          byCategory,
        });
      }
    } catch (error) {
      handleError(error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, categoryFilter, statusFilter, searchQuery, handleError]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  /**
   * Validate form
   */
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.titleFr.trim()) {
      errors.titleFr = 'Le titre en français est requis';
    }
    if (!formData.title.trim()) {
      errors.title = 'Le titre en anglais est requis';
    }
    if (!formData.image) {
      errors.image = "L'image est requise";
    }
    if (!formData.category) {
      errors.category = 'La catégorie est requise';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle view item details
   */
  const handleViewDetails = (item: GalleryItem) => {
    setSelectedItem(item);
    setShowDetailModal(true);
  };

  /**
   * Close detail modal
   */
  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedItem(null);
  };

  /**
   * Build detail sections for the selected item
   */
  const detailSections: DetailSection[] = useMemo(() => {
    if (!selectedItem) return [];

    return [
      {
        title: 'Informations générales',
        icon: 'bi-info-circle',
        fields: [
          { label: 'Titre (Français)', value: selectedItem.titleFr },
          { label: 'Titre (Anglais)', value: selectedItem.title },
          { label: 'Catégorie', value: categoryLabels[selectedItem.category] || selectedItem.category, type: 'badge' as const },
          { label: 'Ordre d\'affichage', value: selectedItem.order ?? 0 },
        ],
      },
      {
        title: 'Description',
        icon: 'bi-file-text',
        fields: [
          { label: 'Description (Français)', value: selectedItem.descriptionFr || 'Non renseignée', fullWidth: true },
          { label: 'Description (Anglais)', value: selectedItem.description || 'Not provided', fullWidth: true },
        ],
      },
      {
        title: 'Configuration',
        icon: 'bi-gear',
        fields: [
          { 
            label: 'Statut', 
            value: selectedItem.isActive !== false ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                Actif
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                Inactif
              </span>
            ),
            type: 'custom' as const
          },
        ],
      },
      {
        title: 'Métadonnées',
        icon: 'bi-clock-history',
        fields: [
          { 
            label: 'Date de création', 
            value: selectedItem.createdAt 
              ? new Date(selectedItem.createdAt).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : null
          },
          { 
            label: 'Dernière modification', 
            value: selectedItem.updatedAt 
              ? new Date(selectedItem.updatedAt).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : null
          },
        ],
      },
    ];
  }, [selectedItem]);

  /**
   * Handle edit item
   */
  const handleEdit = (item: GalleryItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      titleFr: item.titleFr || '',
      description: item.description || '',
      descriptionFr: item.descriptionFr || '',
      image: item.image || '',
      thumbnail: item.thumbnail || '',
      category: item.category || 'facilities',
      order: item.order ?? 0,
      isActive: item.isActive !== false,
    });
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle create new item
   */
  const handleCreate = () => {
    setEditingItem(null);
    const defaultData = getDefaultFormData();
    defaultData.order = items.length;
    setFormData(defaultData);
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle close modal
   */
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData(getDefaultFormData());
    setFormErrors({});
  };

  /**
   * Handle toggle active status
   */
  const handleToggleActive = async (item: GalleryItem) => {
    const action = item.isActive !== false ? 'désactiver' : 'activer';
    const confirmed = await confirm({
      title: `${item.isActive !== false ? 'Désactiver' : 'Activer'} l'image`,
      message: `Êtes-vous sûr de vouloir ${action} cette image?`,
      confirmLabel: item.isActive !== false ? 'Désactiver' : 'Activer',
      cancelLabel: 'Annuler',
      variant: 'info',
    });

    if (confirmed) {
      setActionLoading(`toggle-${item.id}`);
      try {
        await adminGalleryService.toggleActive(item.id);
        toast.success(`Image ${item.isActive !== false ? 'désactivée' : 'activée'} avec succès`);
        fetchItems();
      } catch (error) {
        handleError(error);
      } finally {
        setActionLoading(null);
      }
    }
  };

  /**
   * Handle delete item
   */
  const handleDelete = async (item: GalleryItem) => {
    const confirmed = await confirm({
      title: 'Supprimer l\'image',
      message: `Êtes-vous sûr de vouloir supprimer l'image "${item.titleFr}"? Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      variant: 'danger',
    });

    if (confirmed) {
      setActionLoading(`delete-${item.id}`);
      try {
        await adminGalleryService.delete(item.id);
        toast.success('Image supprimée avec succès');
        fetchItems();
      } catch (error) {
        handleError(error);
      } finally {
        setActionLoading(null);
      }
    }
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        await adminGalleryService.update(editingItem.id, formData);
        toast.success('Image mise à jour avec succès');
      } else {
        await adminGalleryService.create(formData);
        toast.success('Image ajoutée avec succès');
      }

      handleCloseModal();
      fetchItems();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  /**
   * Handle category filter change
   */
  const handleCategoryFilterChange = (value: string) => {
    setCategoryFilter(value);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  /**
   * Handle status filter change
   */
  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  /**
   * Handle search
   */
  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  /**
   * Handle reset filters
   */
  const handleResetFilters = () => {
    setCategoryFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // Sort items by order
  const sortedItems = [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Galerie Photos</h1>
          <p className="text-gray-500 mt-1">Gérez les images affichées dans la galerie du site</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}
              title="Vue grille"
            >
              <i className="bi bi-grid-3x3-gap"></i>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}
              title="Vue liste"
            >
              <i className="bi bi-list"></i>
            </button>
          </div>
          <Button
            variant="outline"
            icon="bi-arrow-clockwise"
            onClick={fetchItems}
            disabled={loading}
          >
            Actualiser
          </Button>
          <Button variant="secondary" icon="bi-plus-lg" onClick={handleCreate}>
            Ajouter une image
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-images text-blue-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-check-circle text-green-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.active}</p>
              <p className="text-sm text-gray-500">Actives</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-pause-circle text-yellow-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inactive}</p>
              <p className="text-sm text-gray-500">Inactives</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-tags text-purple-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {Object.keys(stats.byCategory).length}
              </p>
              <p className="text-sm text-gray-500">Catégories</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 w-full sm:w-auto">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Rechercher
            </label>
            <div className="relative">
              <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Rechercher une image..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Catégorie
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => handleCategoryFilterChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm w-full sm:w-auto"
            >
              <option value="all">Toutes</option>
              {categoryOptions.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Statut
            </label>
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm w-full sm:w-auto"
            >
              <option value="all">Tous</option>
              <option value="active">Actives</option>
              <option value="inactive">Inactives</option>
            </select>
          </div>
          {(categoryFilter !== 'all' || statusFilter !== 'all' || searchQuery) && (
            <button
              onClick={handleResetFilters}
              className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <i className="bi bi-x-circle mr-1"></i>
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
        </div>
      ) : (
        <>
          {/* Gallery Grid View */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {sortedItems.map((item) => (
                <div
                  key={item.id}
                  className={`group relative bg-white dark:bg-gray-800 rounded-xl overflow-hidden border shadow-sm hover:shadow-lg transition-all cursor-pointer ${
                    item.isActive !== false
                      ? 'border-gray-100 dark:border-gray-700'
                      : 'border-gray-200 dark:border-gray-600 opacity-60'
                  }`}
                  onClick={() => handleViewDetails(item)}
                >
                  <div className="aspect-square bg-gray-200 dark:bg-gray-700">
                    {item.image ? (
                      <img src={item.image} alt={item.titleFr} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <i className="bi bi-image text-4xl"></i>
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-medium text-sm text-gray-900 dark:text-white truncate">{item.titleFr}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" size="sm">{categoryLabels[item.category]}</Badge>
                      {item.isActive === false && (
                        <Badge variant="warning" size="sm">Inactif</Badge>
                      )}
                    </div>
                  </div>
                  {/* Hover Actions */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleViewDetails(item); }}
                      className="p-2 bg-white rounded-full text-gray-700 hover:bg-gray-100"
                      title="Voir les détails"
                    >
                      <i className="bi bi-eye"></i>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleEdit(item); }}
                      className="p-2 bg-white rounded-full text-gray-700 hover:bg-gray-100"
                      title="Modifier"
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleToggleActive(item); }}
                      className={`p-2 bg-white rounded-full hover:bg-gray-100 ${
                        item.isActive !== false ? 'text-yellow-600' : 'text-green-600'
                      }`}
                      title={item.isActive !== false ? 'Désactiver' : 'Activer'}
                      disabled={actionLoading === `toggle-${item.id}`}
                    >
                      {actionLoading === `toggle-${item.id}` ? (
                        <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin inline-block"></span>
                      ) : (
                        <i className={`bi ${item.isActive !== false ? 'bi-toggle-off' : 'bi-toggle-on'}`}></i>
                      )}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(item); }}
                      className="p-2 bg-white rounded-full text-red-500 hover:bg-red-50"
                      title="Supprimer"
                      disabled={actionLoading === `delete-${item.id}`}
                    >
                      {actionLoading === `delete-${item.id}` ? (
                        <span className="w-4 h-4 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin inline-block"></span>
                      ) : (
                        <i className="bi bi-trash"></i>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* List View */
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Image</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Titre</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Catégorie</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ordre</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {sortedItems.map((item) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer ${
                        item.isActive === false ? 'opacity-60' : ''
                      }`}
                      onClick={() => handleViewDetails(item)}
                    >
                      <td className="px-6 py-4">
                        <div className="w-16 h-16 rounded-lg bg-gray-200 dark:bg-gray-700 overflow-hidden">
                          {item.image ? (
                            <img src={item.image} alt={item.titleFr} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <i className="bi bi-image"></i>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900 dark:text-white">{item.titleFr}</p>
                        <p className="text-xs text-gray-500">{item.title}</p>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="secondary">{categoryLabels[item.category]}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={item.isActive !== false ? 'success' : 'warning'}>
                          {item.isActive !== false ? 'Actif' : 'Inactif'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-500">{item.order ?? '-'}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleViewDetails(item); }}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                            title="Voir les détails"
                          >
                            <i className="bi bi-eye text-gray-500"></i>
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleEdit(item); }}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                            title="Modifier"
                          >
                            <i className="bi bi-pencil text-gray-500"></i>
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleToggleActive(item); }}
                            className={`p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg ${
                              item.isActive !== false ? 'text-yellow-600' : 'text-green-600'
                            }`}
                            title={item.isActive !== false ? 'Désactiver' : 'Activer'}
                            disabled={actionLoading === `toggle-${item.id}`}
                          >
                            {actionLoading === `toggle-${item.id}` ? (
                              <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin inline-block"></span>
                            ) : (
                              <i className={`bi ${item.isActive !== false ? 'bi-toggle-off' : 'bi-toggle-on'}`}></i>
                            )}
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(item); }}
                            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                            title="Supprimer"
                            disabled={actionLoading === `delete-${item.id}`}
                          >
                            {actionLoading === `delete-${item.id}` ? (
                              <span className="w-4 h-4 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin inline-block"></span>
                            ) : (
                              <i className="bi bi-trash text-red-500"></i>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Empty State */}
          {sortedItems.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
              <i className="bi bi-images text-4xl text-gray-300 mb-3"></i>
              <p className="text-gray-500 mb-4">
                {searchQuery || categoryFilter !== 'all' || statusFilter !== 'all'
                  ? 'Aucune image trouvée avec ces filtres'
                  : 'Aucune image dans la galerie'}
              </p>
              {(searchQuery || categoryFilter !== 'all' || statusFilter !== 'all') && (
                <Button variant="outline" onClick={handleResetFilters}>
                  Réinitialiser les filtres
                </Button>
              )}
            </div>
          )}

          {/* Pagination Info */}
          {sortedItems.length > 0 && (
            <div className="text-sm text-gray-500 text-center">
              Affichage de {sortedItems.length} image{sortedItems.length > 1 ? 's' : ''} sur {pagination.total}
            </div>
          )}
        </>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingItem ? 'Modifier l\'image' : 'Nouvelle image'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Image <span className="text-red-500">*</span>
            </label>
            <CloudinaryImageUpload
              value={formData.image || ''}
              onChange={(url) => {
                setFormData({ ...formData, image: url });
                if (formErrors.image) setFormErrors({ ...formErrors, image: '' });
              }}
              folder="gallery"
              placeholder="Télécharger une image pour la galerie"
            />
            {formErrors.image && (
              <p className="text-red-500 text-xs mt-1">{formErrors.image}</p>
            )}
          </div>

          {/* Titles */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Titre (Français) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.titleFr}
                onChange={(e) => {
                  setFormData({ ...formData, titleFr: e.target.value });
                  if (formErrors.titleFr) setFormErrors({ ...formErrors, titleFr: '' });
                }}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.titleFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Ex: Réception principale"
              />
              {formErrors.titleFr && (
                <p className="text-red-500 text-xs mt-1">{formErrors.titleFr}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Titre (Anglais) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                  if (formErrors.title) setFormErrors({ ...formErrors, title: '' });
                }}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Ex: Main Reception"
              />
              {formErrors.title && (
                <p className="text-red-500 text-xs mt-1">{formErrors.title}</p>
              )}
            </div>
          </div>

          {/* Descriptions */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (Français)
              </label>
              <textarea
                rows={3}
                value={formData.descriptionFr || ''}
                onChange={(e) => setFormData({ ...formData, descriptionFr: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                placeholder="Description de l'image..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (Anglais)
              </label>
              <textarea
                rows={3}
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                placeholder="Image description..."
              />
            </div>
          </div>

          {/* Category, Order, Active */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Catégorie <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as GalleryCategory })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              >
                {categoryOptions.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Ordre d'affichage
              </label>
              <input
                type="number"
                min="0"
                value={formData.order ?? 0}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive !== false}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Active (visible sur le site)</span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="secondary"
              onClick={handleCloseModal}
              disabled={saving}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                  Enregistrement...
                </>
              ) : (
                <>
                  <i className="bi bi-check-lg mr-2"></i>
                  {editingItem ? 'Mettre à jour' : 'Ajouter'}
                </>
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <DetailModal
        isOpen={showDetailModal}
        onClose={handleCloseDetailModal}
        title={selectedItem?.titleFr || ''}
        subtitle={selectedItem?.title || ''}
        icon="bi-image"
        image={selectedItem?.image}
        sections={detailSections}
        badge={
          selectedItem
            ? {
                label: selectedItem.isActive !== false ? 'Actif' : 'Inactif',
                variant: selectedItem.isActive !== false ? 'success' : 'warning',
              }
            : undefined
        }
        actions={
          selectedItem && (
            <>
              <Button
                variant="secondary"
                onClick={handleCloseDetailModal}
              >
                Fermer
              </Button>
              <Button
                onClick={() => {
                  handleCloseDetailModal();
                  handleEdit(selectedItem);
                }}
              >
                <i className="bi bi-pencil mr-2"></i>
                Modifier
              </Button>
            </>
          )
        }
      />

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default GalleryManagementPage;
