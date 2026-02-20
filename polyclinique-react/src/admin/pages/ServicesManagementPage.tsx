import { useState, useEffect, useCallback, useMemo } from 'react';
import { DataTable, Badge, Button, Modal, DetailModal, DetailSection, CloudinaryImageUpload } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { Service, ServiceCategory, CreateServiceDto } from '../../types/service';
import { useToast, useConfirm } from '../../components/common';
import { adminServiceService } from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';

/**
 * Services Management Page
 * Full CRUD for managing medical services displayed on the website
 */

const categoryLabels: Record<ServiceCategory, string> = {
  'primary-care': 'Soins Primaires',
  'specialty': 'Spécialités',
  'diagnostics': 'Diagnostics',
  'emergency': 'Urgences',
  'maternal': 'Maternité',
  'prevention': 'Prévention',
  'support': 'Support',
};

const categoryOptions: { value: ServiceCategory; label: string }[] = [
  { value: 'primary-care', label: 'Soins Primaires' },
  { value: 'specialty', label: 'Spécialités' },
  { value: 'diagnostics', label: 'Diagnostics' },
  { value: 'emergency', label: 'Urgences' },
  { value: 'maternal', label: 'Maternité' },
  { value: 'prevention', label: 'Prévention' },
  { value: 'support', label: 'Support' },
];

const iconOptions = [
  'bi-heart-pulse', 'bi-hospital', 'bi-activity', 'bi-bandaid', 'bi-clipboard2-pulse',
  'bi-droplet', 'bi-balloon-heart', 'bi-eye', 'bi-ear', 'bi-lungs',
  'bi-thermometer', 'bi-virus', 'bi-prescription2', 'bi-capsule', 'bi-radioactive',
  'bi-person-heart', 'bi-shield-plus', 'bi-heart', 'bi-plus-circle', 'bi-clipboard-check',
];

/**
 * Get default form data
 */
const getDefaultFormData = (): CreateServiceDto => ({
  name: '',
  nameFr: '',
  description: '',
  descriptionFr: '',
  icon: 'bi-heart-pulse',
  category: 'primary-care',
  features: [],
  featuresFr: [],
  image: '',
  isAvailable24h: false,
  isFeatured: false,
  isActive: true,
  order: 0,
});

const ServicesManagementPage = () => {
  // Data state
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  // Detail view state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  // Filter state
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Pagination state
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20, total: 0 });

  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // Form state
  const [formData, setFormData] = useState<CreateServiceDto>(getDefaultFormData());
  const [featuresInput, setFeaturesInput] = useState('');
  const [featuresFrInput, setFeaturesFrInput] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Stats
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, featured: 0, available24h: 0 });

  /**
   * Fetch services with current filters
   */
  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const filterParams: {
        page: number;
        pageSize: number;
        category?: string;
        isActive?: boolean;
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

      // Add status filter - convert string to boolean
      if (statusFilter === 'active') {
        filterParams.isActive = true;
      } else if (statusFilter === 'inactive') {
        filterParams.isActive = false;
      }

      const response = await adminServiceService.getAll(filterParams);
      setServices(response.items || []);
      setPagination(prev => ({ ...prev, total: response.total || 0 }));

      // Calculate stats from response
      const allServices = response.items || [];
      setStats({
        total: response.total || 0,
        active: allServices.filter(s => s.isActive !== false).length,
        inactive: allServices.filter(s => s.isActive === false).length,
        featured: allServices.filter(s => s.isFeatured).length,
        available24h: allServices.filter(s => s.isAvailable24h).length,
      });
    } catch (error) {
      handleError(error);
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, categoryFilter, statusFilter, handleError]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  /**
   * Validate form
   */
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.nameFr.trim()) {
      errors.nameFr = 'Le nom en français est requis';
    }
    if (!formData.name.trim()) {
      errors.name = 'Le nom en anglais est requis';
    }
    if (!formData.descriptionFr.trim()) {
      errors.descriptionFr = 'La description en français est requise';
    }
    if (!formData.description.trim()) {
      errors.description = 'La description en anglais est requise';
    }
    if (!formData.category) {
      errors.category = 'La catégorie est requise';
    }
    if (!formData.icon) {
      errors.icon = "L'icône est requise";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle view service details
   */
  const handleViewDetails = (service: Service) => {
    setSelectedService(service);
    setShowDetailModal(true);
  };

  /**
   * Close detail modal
   */
  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedService(null);
  };

  /**
   * Build detail sections for the selected service
   */
  const detailSections: DetailSection[] = useMemo(() => {
    if (!selectedService) return [];

    return [
      {
        title: 'Informations générales',
        icon: 'bi-info-circle',
        fields: [
          { label: 'Nom (Français)', value: selectedService.nameFr },
          { label: 'Nom (Anglais)', value: selectedService.name },
          { label: 'Catégorie', value: categoryLabels[selectedService.category] || selectedService.category, type: 'badge' as const },
          { label: 'Ordre d\'affichage', value: selectedService.order ?? 0 },
        ],
      },
      {
        title: 'Description',
        icon: 'bi-file-text',
        fields: [
          { label: 'Description (Français)', value: selectedService.descriptionFr, fullWidth: true },
          { label: 'Description (Anglais)', value: selectedService.description, fullWidth: true },
        ],
      },
      {
        title: 'Caractéristiques',
        icon: 'bi-list-check',
        fields: [
          { 
            label: 'Caractéristiques (Français)', 
            value: selectedService.featuresFr, 
            type: 'list' as const,
            fullWidth: true 
          },
          { 
            label: 'Features (Anglais)', 
            value: selectedService.features, 
            type: 'list' as const,
            fullWidth: true 
          },
        ],
      },
      {
        title: 'Configuration',
        icon: 'bi-gear',
        fields: [
          { 
            label: 'Disponible 24h/24', 
            value: selectedService.isAvailable24h ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                <i className="bi bi-check-circle mr-1"></i>
                Oui
              </span>
            ) : (
              <span className="text-gray-500">Non</span>
            ),
            type: 'custom' as const
          },
          { 
            label: 'Mis en avant', 
            value: selectedService.isFeatured ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                <i className="bi bi-star-fill mr-1"></i>
                Oui
              </span>
            ) : (
              <span className="text-gray-500">Non</span>
            ),
            type: 'custom' as const
          },
          { 
            label: 'Statut', 
            value: selectedService.isActive !== false ? (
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
          { label: 'Icône', value: selectedService.icon, type: 'badge' as const },
        ],
      },
      {
        title: 'Métadonnées',
        icon: 'bi-clock-history',
        fields: [
          { 
            label: 'Date de création', 
            value: selectedService.createdAt 
              ? new Date(selectedService.createdAt).toLocaleDateString('fr-FR', {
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
            value: selectedService.updatedAt 
              ? new Date(selectedService.updatedAt).toLocaleDateString('fr-FR', {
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
  }, [selectedService]);

  /**
   * Table columns configuration
   */
  const columns: TableColumn<Service>[] = [
    {
      key: 'nameFr',
      label: 'Service',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center text-secondary">
            <i className={`bi ${row.icon || 'bi-heart-pulse'}`}></i>
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{row.nameFr}</p>
            <p className="text-xs text-gray-500">{row.name}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Catégorie',
      sortable: true,
      hideOnMobile: true,
      render: (value) => (
        <Badge variant="secondary">{categoryLabels[value as ServiceCategory] || String(value)}</Badge>
      ),
    },
    {
      key: 'isAvailable24h',
      label: '24h/24',
      hideOnMobile: true,
      render: (_, row) => (
        <span className={`text-lg ${row.isAvailable24h ? 'text-green-500' : 'text-gray-300'}`}>
          <i className={`bi ${row.isAvailable24h ? 'bi-check-circle-fill' : 'bi-circle'}`}></i>
        </span>
      ),
    },
    {
      key: 'isFeatured',
      label: 'Vedette',
      hideOnMobile: true,
      render: (_, row) => (
        <span className={`text-lg ${row.isFeatured ? 'text-yellow-500' : 'text-gray-300'}`}>
          <i className={`bi ${row.isFeatured ? 'bi-star-fill' : 'bi-star'}`}></i>
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (_, row) => (
        <Badge variant={row.isActive !== false ? 'success' : 'warning'}>
          {row.isActive !== false ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleViewDetails(row);
            }}
            className="p-2 text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Voir les détails"
          >
            <i className="bi bi-eye"></i>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(row);
            }}
            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
            title="Modifier"
            disabled={actionLoading !== null}
          >
            <i className="bi bi-pencil"></i>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleToggleActive(row);
            }}
            className={`p-2 rounded-lg transition-colors ${
              row.isActive !== false
                ? 'text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
            }`}
            title={row.isActive !== false ? 'Désactiver' : 'Activer'}
            disabled={actionLoading !== null}
          >
            {actionLoading === `toggle-${row.id}` ? (
              <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin inline-block"></span>
            ) : (
              <i className={`bi ${row.isActive !== false ? 'bi-toggle-off' : 'bi-toggle-on'}`}></i>
            )}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(row);
            }}
            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Supprimer"
            disabled={actionLoading !== null}
          >
            {actionLoading === `delete-${row.id}` ? (
              <span className="w-4 h-4 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin inline-block"></span>
            ) : (
              <i className="bi bi-trash"></i>
            )}
          </button>
        </div>
      ),
    },
  ];

  /**
   * Handle edit service
   */
  const handleEdit = (service: Service) => {
    setEditingService(service);
    setFormData({
      name: service.name || '',
      nameFr: service.nameFr || '',
      category: service.category || 'primary-care',
      description: service.description || '',
      descriptionFr: service.descriptionFr || '',
      icon: service.icon || 'bi-heart-pulse',
      image: service.image || '',
      features: service.features || [],
      featuresFr: service.featuresFr || [],
      isAvailable24h: service.isAvailable24h || false,
      isFeatured: service.isFeatured || false,
      isActive: service.isActive !== false,
      order: service.order ?? 0,
    });
    setFeaturesInput((service.features || []).join('\n'));
    setFeaturesFrInput((service.featuresFr || []).join('\n'));
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle create new service
   */
  const handleCreate = () => {
    setEditingService(null);
    const defaultData = getDefaultFormData();
    defaultData.order = services.length;
    setFormData(defaultData);
    setFeaturesInput('');
    setFeaturesFrInput('');
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle close modal
   */
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingService(null);
    setFormData(getDefaultFormData());
    setFeaturesInput('');
    setFeaturesFrInput('');
    setFormErrors({});
  };

  /**
   * Handle toggle active status
   */
  const handleToggleActive = async (service: Service) => {
    const action = service.isActive !== false ? 'désactiver' : 'activer';
    const confirmed = await confirm({
      title: `${service.isActive !== false ? 'Désactiver' : 'Activer'} le service`,
      message: `Êtes-vous sûr de vouloir ${action} le service "${service.nameFr}"?`,
      confirmLabel: service.isActive !== false ? 'Désactiver' : 'Activer',
      cancelLabel: 'Annuler',
      variant: 'info',
    });

    if (confirmed) {
      setActionLoading(`toggle-${service.id}`);
      try {
        await adminServiceService.toggleActive(service.id);
        toast.success(`Service ${service.isActive !== false ? 'désactivé' : 'activé'} avec succès`);
        fetchServices();
      } catch (error) {
        handleError(error);
      } finally {
        setActionLoading(null);
      }
    }
  };

  /**
   * Handle delete service
   */
  const handleDelete = async (service: Service) => {
    const confirmed = await confirm({
      title: 'Supprimer le service',
      message: `Êtes-vous sûr de vouloir supprimer le service "${service.nameFr}"? Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      variant: 'danger',
    });

    if (confirmed) {
      setActionLoading(`delete-${service.id}`);
      try {
        await adminServiceService.delete(service.id);
        toast.success('Service supprimé avec succès');
        fetchServices();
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
      // Parse features from textarea (one per line)
      const features = featuresInput.split('\n').map(f => f.trim()).filter(Boolean);
      const featuresFr = featuresFrInput.split('\n').map(f => f.trim()).filter(Boolean);

      const data: CreateServiceDto = {
        ...formData,
        features,
        featuresFr,
      };

      if (editingService) {
        await adminServiceService.update(editingService.id, data);
        toast.success('Service mis à jour avec succès');
      } else {
        await adminServiceService.create(data);
        toast.success('Service créé avec succès');
      }

      handleCloseModal();
      fetchServices();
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
   * Handle reset filters
   */
  const handleResetFilters = () => {
    setCategoryFilter('all');
    setStatusFilter('all');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gestion des Services</h1>
          <p className="text-gray-500 mt-1">Gérez les services médicaux affichés sur le site</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            icon="bi-arrow-clockwise"
            onClick={fetchServices}
            disabled={loading}
          >
            Actualiser
          </Button>
          <Button variant="secondary" icon="bi-plus-lg" onClick={handleCreate}>
            Nouveau Service
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-grid text-blue-600"></i>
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
              <p className="text-sm text-gray-500">Actifs</p>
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
              <p className="text-sm text-gray-500">Inactifs</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-star-fill text-purple-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.featured}</p>
              <p className="text-sm text-gray-500">Vedettes</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-clock text-orange-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.available24h}</p>
              <p className="text-sm text-gray-500">24h/24</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Catégorie
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => handleCategoryFilterChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm w-full sm:w-auto"
            >
              <option value="all">Toutes les catégories</option>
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
              <option value="active">Actifs</option>
              <option value="inactive">Inactifs</option>
            </select>
          </div>
          {(categoryFilter !== 'all' || statusFilter !== 'all') && (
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

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={services}
        keyField="id"
        loading={loading}
        searchable
        searchPlaceholder="Rechercher un service..."
        emptyMessage="Aucun service trouvé"
        pagination={{
          currentPage: pagination.page,
          totalPages: Math.ceil(pagination.total / pagination.pageSize) || 1,
          totalItems: pagination.total,
          itemsPerPage: pagination.pageSize,
        }}
        onPageChange={(page: number) => setPagination(prev => ({ ...prev, page }))}
        onRowClick={handleViewDetails}
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingService ? 'Modifier le Service' : 'Nouveau Service'}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nom (Français) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.nameFr}
                onChange={(e) => {
                  setFormData({ ...formData, nameFr: e.target.value });
                  if (formErrors.nameFr) setFormErrors({ ...formErrors, nameFr: '' });
                }}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.nameFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Ex: Consultation Générale"
              />
              {formErrors.nameFr && (
                <p className="text-red-500 text-xs mt-1">{formErrors.nameFr}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nom (Anglais) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (formErrors.name) setFormErrors({ ...formErrors, name: '' });
                }}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Ex: General Consultation"
              />
              {formErrors.name && (
                <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>
              )}
            </div>
          </div>

          {/* Category & Icon */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Catégorie <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ServiceCategory })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              >
                {categoryOptions.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Icône <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2 flex-wrap p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 max-h-32 overflow-y-auto">
                {iconOptions.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                      formData.icon === icon
                        ? 'bg-secondary text-white'
                        : 'bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500'
                    }`}
                  >
                    <i className={`bi ${icon}`}></i>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Descriptions */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (Français) <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={formData.descriptionFr}
                onChange={(e) => {
                  setFormData({ ...formData, descriptionFr: e.target.value });
                  if (formErrors.descriptionFr) setFormErrors({ ...formErrors, descriptionFr: '' });
                }}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.descriptionFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Description du service en français..."
              />
              {formErrors.descriptionFr && (
                <p className="text-red-500 text-xs mt-1">{formErrors.descriptionFr}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (Anglais) <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                  if (formErrors.description) setFormErrors({ ...formErrors, description: '' });
                }}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Service description in English..."
              />
              {formErrors.description && (
                <p className="text-red-500 text-xs mt-1">{formErrors.description}</p>
              )}
            </div>
          </div>

          {/* Features */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Caractéristiques (Français)
              </label>
              <textarea
                rows={3}
                value={featuresFrInput}
                onChange={(e) => setFeaturesFrInput(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                placeholder="Une caractéristique par ligne..."
              />
              <p className="text-xs text-gray-500 mt-1">Une caractéristique par ligne</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Features (Anglais)
              </label>
              <textarea
                rows={3}
                value={featuresInput}
                onChange={(e) => setFeaturesInput(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                placeholder="One feature per line..."
              />
              <p className="text-xs text-gray-500 mt-1">One feature per line</p>
            </div>
          </div>

          {/* Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Image
            </label>
            <CloudinaryImageUpload
              value={formData.image ?? ''}
              onChange={(url) => setFormData({ ...formData, image: url ?? undefined })}
              folder="services"
              placeholder="Télécharger une image pour ce service"
            />
          </div>

          {/* Order and Options */}
          <div className="grid sm:grid-cols-2 gap-4">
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
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isAvailable24h || false}
                  onChange={(e) => setFormData({ ...formData, isAvailable24h: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Disponible 24h/24</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured || false}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Mettre en avant</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive !== false}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Actif</span>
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
                  {editingService ? 'Mettre à jour' : 'Créer'}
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
        title={selectedService?.nameFr || ''}
        subtitle={selectedService?.name || ''}
        icon={selectedService?.icon || 'bi-heart-pulse'}
        image={selectedService?.image}
        sections={detailSections}
        badge={
          selectedService
            ? {
                label: selectedService.isActive !== false ? 'Actif' : 'Inactif',
                variant: selectedService.isActive !== false ? 'success' : 'warning',
              }
            : undefined
        }
        actions={
          selectedService && (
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
                  handleEdit(selectedService);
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

export default ServicesManagementPage;
