import { useState, useEffect, useCallback, useMemo } from 'react';
import { DataTable, Badge, Button, Modal, CloudinaryImageUpload, DetailModal, DetailSection } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { Department, CreateDepartmentDto } from '../../types/department';
import { useToast, useConfirm } from '../../components/common';
import { adminDepartmentService } from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';

/**
 * Departments Management Page
 * Full CRUD for managing medical departments
 * Departments are used by Doctors, Appointments, and public-facing pages
 */

// Common department categories
const categoryOptions = [
  { value: 'medical', label: 'Médical' },
  { value: 'surgical', label: 'Chirurgical' },
  { value: 'diagnostic', label: 'Diagnostic' },
  { value: 'maternal', label: 'Maternité' },
  { value: 'emergency', label: 'Urgences' },
  { value: 'support', label: 'Support' },
  { value: 'pharmacy', label: 'Pharmacie' },
  { value: 'administrative', label: 'Administratif' },
];

// Common icons for departments
const iconOptions = [
  { value: 'bi-hospital', label: 'Hôpital' },
  { value: 'bi-heart-pulse', label: 'Cardiologie' },
  { value: 'bi-bandaid', label: 'Soins' },
  { value: 'bi-capsule', label: 'Pharmacie' },
  { value: 'bi-eyeglasses', label: 'Ophtalmologie' },
  { value: 'bi-activity', label: 'Urgences' },
  { value: 'bi-person-heart', label: 'Maternité' },
  { value: 'bi-clipboard2-pulse', label: 'Consultation' },
  { value: 'bi-droplet', label: 'Laboratoire' },
  { value: 'bi-lungs', label: 'Pneumologie' },
  { value: 'bi-virus', label: 'Infectiologie' },
  { value: 'bi-ear', label: 'ORL' },
  { value: 'bi-tooth', label: 'Dentaire' },
  { value: 'bi-person-wheelchair', label: 'Rééducation' },
  { value: 'bi-shield-plus', label: 'Hygiène' },
  { value: 'bi-truck', label: 'Logistique' },
  { value: 'bi-cash-stack', label: 'Comptabilité' },
  { value: 'bi-shield-lock', label: 'Sécurité' },
];

// Default form state
const getDefaultFormData = (): CreateDepartmentDto => ({
  name: '',
  nameFr: '',
  category: 'medical',
  categoryFr: 'Médical',
  description: '',
  descriptionFr: '',
  icon: 'bi-hospital',
  image: '',
  features: [],
  featuresFr: [],
  stats: { specialists: 0, procedures: 0 },
  isEmergency: false,
  isFeatured: false,
  order: 0,
  isActive: true,
});

const DepartmentsManagementPage = () => {
  // Data state
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null); // Track which action is loading
  
  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  
  // Detail view state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  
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
  const [formData, setFormData] = useState<CreateDepartmentDto>(getDefaultFormData());
  const [featuresInput, setFeaturesInput] = useState('');
  const [featuresFrInput, setFeaturesFrInput] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Stats
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, emergency: 0 });

  /**
   * Fetch departments with current filters
   */
  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    try {
      // Build filter params - only include isActive if not 'all'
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
      // If 'all', don't include isActive in params

      const response = await adminDepartmentService.getAll(filterParams);
      setDepartments(response.items || []);
      setPagination(prev => ({ ...prev, total: response.total || 0 }));

      // Calculate stats from response
      const allDepts = response.items || [];
      setStats({
        total: response.total || 0,
        active: allDepts.filter(d => d.isActive).length,
        inactive: allDepts.filter(d => !d.isActive).length,
        emergency: allDepts.filter(d => d.isEmergency).length,
      });
    } catch (error) {
      handleError(error);
      setDepartments([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, categoryFilter, statusFilter, handleError]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  /**
   * Handle filter changes - reset to page 1
   */
  const handleCategoryFilterChange = (value: string) => {
    setCategoryFilter(value);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  /**
   * Reset filters
   */
  const handleResetFilters = () => {
    setCategoryFilter('all');
    setStatusFilter('all');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  /**
   * Validate form data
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
   * Table columns configuration
   */
  const columns: TableColumn<Department>[] = [
    {
      key: 'nameFr',
      label: 'Département',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center text-secondary">
            <i className={`bi ${row.icon || 'bi-hospital'}`}></i>
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{row.nameFr}</p>
            <p className="text-xs text-gray-500">{row.name}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'categoryFr',
      label: 'Catégorie',
      sortable: true,
      render: (value) => (
        <Badge variant="secondary">{value as string || '-'}</Badge>
      ),
    },
    {
      key: 'isEmergency',
      label: 'Urgences',
      render: (_, row) => (
        row.isEmergency ? (
          <Badge variant="danger">
            <i className="bi bi-exclamation-triangle mr-1"></i>
            Urgences
          </Badge>
        ) : (
          <span className="text-gray-400">-</span>
        )
      ),
    },
    {
      key: 'isFeatured',
      label: 'Vedette',
      render: (_, row) => (
        row.isFeatured ? (
          <Badge variant="info">
            <i className="bi bi-star-fill mr-1"></i>
            Vedette
          </Badge>
        ) : (
          <span className="text-gray-400">-</span>
        )
      ),
    },
    {
      key: 'order',
      label: 'Ordre',
      sortable: true,
      render: (value) => (
        <span className="text-gray-600 dark:text-gray-400">{(value as number) ?? 0}</span>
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
   * Handle view department details
   */
  const handleViewDetails = (department: Department) => {
    setSelectedDepartment(department);
    setShowDetailModal(true);
  };

  /**
   * Close detail modal
   */
  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedDepartment(null);
  };

  /**
   * Build detail sections for the selected department
   */
  const detailSections: DetailSection[] = useMemo(() => {
    if (!selectedDepartment) return [];

    return [
      {
        title: 'Informations générales',
        icon: 'bi-info-circle',
        fields: [
          { label: 'Nom (Français)', value: selectedDepartment.nameFr },
          { label: 'Nom (Anglais)', value: selectedDepartment.name },
          { label: 'Catégorie', value: selectedDepartment.categoryFr || selectedDepartment.category, type: 'badge' as const },
          { label: 'Ordre d\'affichage', value: selectedDepartment.order ?? 0 },
        ],
      },
      {
        title: 'Description',
        icon: 'bi-file-text',
        fields: [
          { label: 'Description (Français)', value: selectedDepartment.descriptionFr, fullWidth: true },
          { label: 'Description (Anglais)', value: selectedDepartment.description, fullWidth: true },
        ],
      },
      {
        title: 'Caractéristiques',
        icon: 'bi-list-check',
        fields: [
          { 
            label: 'Services / Caractéristiques (Français)', 
            value: selectedDepartment.featuresFr, 
            type: 'list' as const,
            fullWidth: true 
          },
          { 
            label: 'Services / Features (Anglais)', 
            value: selectedDepartment.features, 
            type: 'list' as const,
            fullWidth: true 
          },
        ],
      },
      {
        title: 'Statistiques',
        icon: 'bi-bar-chart',
        fields: [
          { label: 'Spécialistes', value: selectedDepartment.stats?.specialists ?? 0 },
          { label: 'Procédures', value: selectedDepartment.stats?.procedures ?? 0 },
        ],
      },
      {
        title: 'Configuration',
        icon: 'bi-gear',
        fields: [
          { 
            label: 'Service d\'urgence', 
            value: selectedDepartment.isEmergency ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                <i className="bi bi-exclamation-triangle mr-1"></i>
                Oui
              </span>
            ) : (
              <span className="text-gray-500">Non</span>
            ),
            type: 'custom' as const
          },
          { 
            label: 'Vedette (page d\'accueil)', 
            value: selectedDepartment.isFeatured ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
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
            value: selectedDepartment.isActive !== false ? (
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
          { label: 'Icône', value: selectedDepartment.icon, type: 'badge' as const },
        ],
      },
      {
        title: 'Métadonnées',
        icon: 'bi-clock-history',
        fields: [
          { 
            label: 'Date de création', 
            value: selectedDepartment.createdAt 
              ? new Date(selectedDepartment.createdAt).toLocaleDateString('fr-FR', {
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
            value: selectedDepartment.updatedAt 
              ? new Date(selectedDepartment.updatedAt).toLocaleDateString('fr-FR', {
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
  }, [selectedDepartment]);

  /**
   * Handle edit department
   */
  const handleEdit = (department: Department) => {
    setEditingDepartment(department);
    setFormData({
      name: department.name || '',
      nameFr: department.nameFr || '',
      category: department.category || 'medical',
      categoryFr: department.categoryFr || 'Médical',
      description: department.description || '',
      descriptionFr: department.descriptionFr || '',
      icon: department.icon || 'bi-hospital',
      image: department.image || '',
      features: department.features || [],
      featuresFr: department.featuresFr || [],
      stats: department.stats || { specialists: 0, procedures: 0 },
      isEmergency: department.isEmergency || false,
      isFeatured: department.isFeatured || false,
      order: department.order ?? 0,
      isActive: department.isActive !== false,
    });
    setFeaturesInput((department.features || []).join('\n'));
    setFeaturesFrInput((department.featuresFr || []).join('\n'));
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle create new department
   */
  const handleCreate = () => {
    setEditingDepartment(null);
    const defaultData = getDefaultFormData();
    defaultData.order = departments.length;
    setFormData(defaultData);
    setFeaturesInput('');
    setFeaturesFrInput('');
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle toggle active status
   */
  const handleToggleActive = async (department: Department) => {
    const isCurrentlyActive = department.isActive !== false;
    const action = isCurrentlyActive ? 'désactiver' : 'activer';
    
    const confirmed = await confirm({
      title: `${isCurrentlyActive ? 'Désactiver' : 'Activer'} le département`,
      message: `Voulez-vous vraiment ${action} le département "${department.nameFr}" ?`,
      confirmLabel: isCurrentlyActive ? 'Désactiver' : 'Activer',
      cancelLabel: 'Annuler',
      variant: isCurrentlyActive ? 'warning' : 'info',
    });

    if (!confirmed) return;

    setActionLoading(`toggle-${department.id}`);
    try {
      await adminDepartmentService.toggleActive(department.id);
      toast.success(`Département ${isCurrentlyActive ? 'désactivé' : 'activé'} avec succès`);
      await fetchDepartments();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  /**
   * Handle delete department
   */
  const handleDelete = async (department: Department) => {
    const confirmed = await confirm({
      title: 'Supprimer le département',
      message: `Voulez-vous vraiment supprimer le département "${department.nameFr}" ? Cette action est irréversible et peut affecter les médecins associés.`,
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      variant: 'danger',
    });

    if (!confirmed) return;

    setActionLoading(`delete-${department.id}`);
    try {
      await adminDepartmentService.delete(department.id);
      toast.success('Département supprimé avec succès');
      await fetchDepartments();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    setSaving(true);

    // Parse features from textarea
    const features = featuresInput.split('\n').filter(f => f.trim());
    const featuresFr = featuresFrInput.split('\n').filter(f => f.trim());

    const data: CreateDepartmentDto = {
      ...formData,
      features,
      featuresFr,
      // Ensure stats is properly structured
      stats: {
        specialists: formData.stats?.specialists || 0,
        procedures: formData.stats?.procedures || 0,
      },
    };

    try {
      if (editingDepartment) {
        await adminDepartmentService.update(editingDepartment.id, data);
        toast.success('Département mis à jour avec succès');
      } else {
        await adminDepartmentService.create(data);
        toast.success('Département créé avec succès');
      }
      setShowModal(false);
      await fetchDepartments();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  /**
   * Handle category change in form
   */
  const handleFormCategoryChange = (category: string) => {
    const categoryOption = categoryOptions.find(c => c.value === category);
    setFormData({
      ...formData,
      category,
      categoryFr: categoryOption?.label || category,
    });
    // Clear category error if exists
    if (formErrors.category) {
      setFormErrors(prev => ({ ...prev, category: '' }));
    }
  };

  /**
   * Handle modal close
   */
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDepartment(null);
    setFormErrors({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Gestion des Départements
          </h1>
          <p className="text-gray-500 mt-1">
            Gérez les départements médicaux de la polyclinique
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={fetchDepartments} disabled={loading}>
            <i className={`bi bi-arrow-clockwise mr-2 ${loading ? 'animate-spin' : ''}`}></i>
            Actualiser
          </Button>
          <Button onClick={handleCreate}>
            <i className="bi bi-plus-lg mr-2"></i>
            Nouveau Département
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-building text-blue-600 dark:text-blue-400"></i>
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
              <i className="bi bi-check-circle text-green-600 dark:text-green-400"></i>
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
              <i className="bi bi-pause-circle text-yellow-600 dark:text-yellow-400"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inactive}</p>
              <p className="text-sm text-gray-500">Inactifs</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-exclamation-triangle text-red-600 dark:text-red-400"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.emergency}</p>
              <p className="text-sm text-gray-500">Urgences</p>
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
        data={departments}
        keyField="id"
        loading={loading}
        searchable
        searchPlaceholder="Rechercher un département..."
        emptyMessage="Aucun département trouvé"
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
        title={editingDepartment ? 'Modifier le Département' : 'Nouveau Département'}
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
                  if (formErrors.nameFr) setFormErrors(prev => ({ ...prev, nameFr: '' }));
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
                Name (English) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (formErrors.name) setFormErrors(prev => ({ ...prev, name: '' }));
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

          {/* Category and Icon */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Catégorie <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleFormCategoryChange(e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.category ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
              >
                {categoryOptions.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
              {formErrors.category && (
                <p className="text-red-500 text-xs mt-1">{formErrors.category}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Icône <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.icon}
                onChange={(e) => {
                  setFormData({ ...formData, icon: e.target.value });
                  if (formErrors.icon) setFormErrors(prev => ({ ...prev, icon: '' }));
                }}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.icon ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
              >
                {iconOptions.map(icon => (
                  <option key={icon.value} value={icon.value}>{icon.label}</option>
                ))}
              </select>
              {formErrors.icon && (
                <p className="text-red-500 text-xs mt-1">{formErrors.icon}</p>
              )}
            </div>
            <div className="flex items-center gap-4 pt-6">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center text-secondary text-xl">
                <i className={`bi ${formData.icon}`}></i>
              </div>
              <span className="text-sm text-gray-500">Aperçu</span>
            </div>
          </div>

          {/* Description */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (Français) <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.descriptionFr}
                onChange={(e) => {
                  setFormData({ ...formData, descriptionFr: e.target.value });
                  if (formErrors.descriptionFr) setFormErrors(prev => ({ ...prev, descriptionFr: '' }));
                }}
                rows={3}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.descriptionFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Description du département en français..."
              />
              {formErrors.descriptionFr && (
                <p className="text-red-500 text-xs mt-1">{formErrors.descriptionFr}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (English) <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                  if (formErrors.description) setFormErrors(prev => ({ ...prev, description: '' }));
                }}
                rows={3}
                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                  formErrors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Department description in English..."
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
                value={featuresFrInput}
                onChange={(e) => setFeaturesFrInput(e.target.value)}
                rows={3}
                placeholder="Une caractéristique par ligne"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              />
              <p className="text-xs text-gray-500 mt-1">Une caractéristique par ligne</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Features (English)
              </label>
              <textarea
                value={featuresInput}
                onChange={(e) => setFeaturesInput(e.target.value)}
                rows={3}
                placeholder="One feature per line"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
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
              value={formData.image}
              onChange={(url) => setFormData({ ...formData, image: url || '' })}
              folder="departments"
              placeholder="Télécharger une image pour le département"
            />
          </div>

          {/* Stats and Options */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Spécialistes
              </label>
              <input
                type="number"
                min="0"
                value={formData.stats?.specialists ?? 0}
                onChange={(e) => setFormData({
                  ...formData,
                  stats: { 
                    specialists: parseInt(e.target.value) || 0,
                    procedures: formData.stats?.procedures ?? 0,
                  }
                })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Procédures
              </label>
              <input
                type="number"
                min="0"
                value={formData.stats?.procedures ?? 0}
                onChange={(e) => setFormData({
                  ...formData,
                  stats: { 
                    specialists: formData.stats?.specialists ?? 0,
                    procedures: parseInt(e.target.value) || 0,
                  }
                })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              />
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
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isEmergency || false}
                  onChange={(e) => setFormData({ ...formData, isEmergency: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Service d'urgences</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer" title="Afficher ce département sur la page d'accueil">
                <input
                  type="checkbox"
                  checked={formData.isFeatured || false}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-amber-500 focus:ring-amber-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  <i className="bi bi-star-fill text-amber-400 mr-1"></i>
                  Vedette (page d'accueil)
                </span>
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
                  {editingDepartment ? 'Mettre à jour' : 'Créer'}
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
        title={selectedDepartment?.nameFr || ''}
        subtitle={selectedDepartment?.name || ''}
        icon={selectedDepartment?.icon || 'bi-hospital'}
        image={selectedDepartment?.image}
        sections={detailSections}
        badge={
          selectedDepartment
            ? {
                label: selectedDepartment.isActive !== false ? 'Actif' : 'Inactif',
                variant: selectedDepartment.isActive !== false ? 'success' : 'warning',
              }
            : undefined
        }
        actions={
          selectedDepartment && (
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
                  handleEdit(selectedDepartment);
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

export default DepartmentsManagementPage;
