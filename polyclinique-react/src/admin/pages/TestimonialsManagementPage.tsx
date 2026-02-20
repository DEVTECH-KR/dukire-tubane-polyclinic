import { useState, useEffect, useCallback, useMemo } from 'react';
import { DataTable, Badge, Button, Modal, DetailModal, DetailSection, CloudinaryImageUpload } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { Testimonial, Department, CreateTestimonialDto, AdminTestimonialStats } from '../../types';
import { adminDepartmentService, adminTestimonialService } from '../../services/admin';
import { useToast, useConfirm } from '../../components/common';
import { useApiError } from '../../hooks/useApiError';

/**
 * Testimonials Management Page
 * Full CRUD for managing patient testimonials displayed on the website
 */

/**
 * Get default form data
 */
const getDefaultFormData = (): CreateTestimonialDto => ({
  name: '',
  role: 'Patient',
  roleFr: 'Patient',
  image: '',
  content: '',
  contentFr: '',
  rating: 5,
  date: new Date().toISOString().split('T')[0],
  department: '',
  isActive: true,
  isFeatured: false,
  order: 0,
});

const TestimonialsManagementPage = () => {
  // Data state
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);

  // Detail view state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] = useState<Testimonial | null>(null);

  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [featuredFilter, setFeaturedFilter] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination state
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20, total: 0 });

  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // Form state
  const [formData, setFormData] = useState<CreateTestimonialDto>(getDefaultFormData());
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Stats
  const [stats, setStats] = useState<AdminTestimonialStats>({
    total: 0,
    active: 0,
    inactive: 0,
    featured: 0,
    averageRating: 0,
    byRating: {},
  });

  /**
   * Fetch departments for dropdown
   */
  const fetchDepartments = useCallback(async () => {
    try {
      const depts = await adminDepartmentService.getActiveForDropdown();
      setDepartments(depts);
    } catch (error) {
      console.error('Failed to load departments:', error);
      setDepartments([]);
    }
  }, []);

  /**
   * Fetch testimonials with current filters
   */
  const fetchTestimonials = useCallback(async () => {
    setLoading(true);
    try {
      const filterParams: {
        page: number;
        pageSize: number;
        isActive?: boolean;
        isFeatured?: boolean;
        rating?: number;
        search?: string;
        sortBy?: string;
        sortOrder?: 'ASC' | 'DESC';
      } = {
        page: pagination.page,
        pageSize: pagination.pageSize,
        sortBy: 'order',
        sortOrder: 'ASC',
      };

      // Add status filter
      if (statusFilter === 'active') {
        filterParams.isActive = true;
      } else if (statusFilter === 'inactive') {
        filterParams.isActive = false;
      }

      // Add featured filter
      if (featuredFilter === 'featured') {
        filterParams.isFeatured = true;
      } else if (featuredFilter === 'not_featured') {
        filterParams.isFeatured = false;
      }

      // Add rating filter
      if (ratingFilter !== 'all') {
        filterParams.rating = parseInt(ratingFilter, 10);
      }

      // Add search filter
      if (searchQuery.trim()) {
        filterParams.search = searchQuery.trim();
      }

      const response = await adminTestimonialService.getAll(filterParams);
      setTestimonials(response.items || []);
      setPagination(prev => ({ ...prev, total: response.total || 0 }));

      // Fetch stats
      try {
        const statsData = await adminTestimonialService.getStats();
        setStats(statsData);
      } catch {
        // Calculate from response if stats endpoint fails
        const allItems = response.items || [];
        setStats({
          total: response.total || 0,
          active: allItems.filter(t => t.isActive !== false).length,
          inactive: allItems.filter(t => t.isActive === false).length,
          featured: allItems.filter(t => t.isFeatured === true).length,
          averageRating: allItems.length > 0
            ? allItems.reduce((acc, t) => acc + t.rating, 0) / allItems.length
            : 0,
          byRating: {},
        });
      }
    } catch (error) {
      handleError(error);
      setTestimonials([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, statusFilter, featuredFilter, ratingFilter, searchQuery, handleError]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  useEffect(() => {
    fetchTestimonials();
  }, [fetchTestimonials]);

  /**
   * Validate form
   */
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Le nom du patient est requis';
    }
    if (!formData.contentFr.trim()) {
      errors.contentFr = 'Le témoignage en français est requis';
    }
    if (!formData.content.trim()) {
      errors.content = 'Le témoignage en anglais est requis';
    }
    if (!formData.rating || formData.rating < 1 || formData.rating > 5) {
      errors.rating = 'La note doit être entre 1 et 5';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Render star rating
   */
  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <i
          key={star}
          className={`bi ${star <= rating ? 'bi-star-fill text-yellow-400' : 'bi-star text-gray-300'}`}
        ></i>
      ))}
    </div>
  );

  /**
   * Handle view testimonial details
   */
  const handleViewDetails = (testimonial: Testimonial) => {
    setSelectedTestimonial(testimonial);
    setShowDetailModal(true);
  };

  /**
   * Close detail modal
   */
  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedTestimonial(null);
  };

  /**
   * Build detail sections for the selected testimonial
   */
  const detailSections: DetailSection[] = useMemo(() => {
    if (!selectedTestimonial) return [];

    const dept = departments.find(d => d.id === selectedTestimonial.department);

    return [
      {
        title: 'Informations du patient',
        icon: 'bi-person',
        fields: [
          { label: 'Nom', value: selectedTestimonial.name },
          { label: 'Rôle (Français)', value: selectedTestimonial.roleFr },
          { label: 'Rôle (Anglais)', value: selectedTestimonial.role },
          { label: 'Service', value: dept?.nameFr || 'Non spécifié', type: 'badge' as const },
        ],
      },
      {
        title: 'Témoignage',
        icon: 'bi-chat-quote',
        fields: [
          { label: 'Note', value: renderStars(selectedTestimonial.rating), type: 'custom' as const },
          { 
            label: 'Date', 
            value: selectedTestimonial.date 
              ? new Date(selectedTestimonial.date).toLocaleDateString('fr-FR')
              : 'Non spécifiée'
          },
          { label: 'Témoignage (Français)', value: selectedTestimonial.contentFr, fullWidth: true },
          { label: 'Témoignage (Anglais)', value: selectedTestimonial.content, fullWidth: true },
        ],
      },
      {
        title: 'Configuration',
        icon: 'bi-gear',
        fields: [
          { 
            label: 'Statut', 
            value: selectedTestimonial.isActive !== false ? (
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
          { 
            label: 'Mis en avant', 
            value: selectedTestimonial.isFeatured ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                <i className="bi bi-star-fill mr-1"></i> Oui
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                Non
              </span>
            ),
            type: 'custom' as const
          },
          { label: 'Ordre d\'affichage', value: selectedTestimonial.order ?? 0 },
        ],
      },
      {
        title: 'Métadonnées',
        icon: 'bi-clock-history',
        fields: [
          { 
            label: 'Date de création', 
            value: selectedTestimonial.createdAt 
              ? new Date(selectedTestimonial.createdAt).toLocaleDateString('fr-FR', {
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
            value: selectedTestimonial.updatedAt 
              ? new Date(selectedTestimonial.updatedAt).toLocaleDateString('fr-FR', {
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
  }, [selectedTestimonial, departments]);

  /**
   * Handle edit testimonial
   */
  const handleEdit = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial);
    setFormData({
      name: testimonial.name || '',
      role: testimonial.role || 'Patient',
      roleFr: testimonial.roleFr || 'Patient',
      image: testimonial.image || '',
      content: testimonial.content || '',
      contentFr: testimonial.contentFr || '',
      rating: testimonial.rating || 5,
      date: testimonial.date || '',
      department: testimonial.department || '',
      isActive: testimonial.isActive !== false,
      isFeatured: testimonial.isFeatured || false,
      order: testimonial.order ?? 0,
    });
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle create new testimonial
   */
  const handleCreate = () => {
    setEditingTestimonial(null);
    const defaultData = getDefaultFormData();
    defaultData.order = testimonials.length;
    setFormData(defaultData);
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle close modal
   */
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTestimonial(null);
    setFormData(getDefaultFormData());
    setFormErrors({});
  };

  /**
   * Handle toggle active status
   */
  const handleToggleActive = async (testimonial: Testimonial) => {
    const action = testimonial.isActive !== false ? 'désactiver' : 'activer';
    const confirmed = await confirm({
      title: `${testimonial.isActive !== false ? 'Désactiver' : 'Activer'} le témoignage`,
      message: `Êtes-vous sûr de vouloir ${action} ce témoignage?`,
      confirmLabel: testimonial.isActive !== false ? 'Désactiver' : 'Activer',
      cancelLabel: 'Annuler',
      variant: 'info',
    });

    if (confirmed) {
      setActionLoading(`toggle-active-${testimonial.id}`);
      try {
        await adminTestimonialService.toggleActive(testimonial.id);
        toast.success(`Témoignage ${testimonial.isActive !== false ? 'désactivé' : 'activé'} avec succès`);
        fetchTestimonials();
      } catch (error) {
        handleError(error);
      } finally {
        setActionLoading(null);
      }
    }
  };

  /**
   * Handle toggle featured status
   */
  const handleToggleFeatured = async (testimonial: Testimonial) => {
    setActionLoading(`toggle-featured-${testimonial.id}`);
    try {
      await adminTestimonialService.toggleFeatured(testimonial.id);
      toast.success(
        testimonial.isFeatured
          ? 'Témoignage retiré des favoris'
          : 'Témoignage ajouté aux favoris'
      );
      fetchTestimonials();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  /**
   * Handle delete testimonial
   */
  const handleDelete = async (testimonial: Testimonial) => {
    const confirmed = await confirm({
      title: 'Supprimer le témoignage',
      message: `Êtes-vous sûr de vouloir supprimer le témoignage de "${testimonial.name}"? Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      variant: 'danger',
    });

    if (confirmed) {
      setActionLoading(`delete-${testimonial.id}`);
      try {
        await adminTestimonialService.delete(testimonial.id);
        toast.success('Témoignage supprimé avec succès');
        fetchTestimonials();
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
      if (editingTestimonial) {
        await adminTestimonialService.update(editingTestimonial.id, formData);
        toast.success('Témoignage mis à jour avec succès');
      } else {
        await adminTestimonialService.create(formData);
        toast.success('Témoignage créé avec succès');
      }

      handleCloseModal();
      fetchTestimonials();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  /**
   * Table columns
   */
  const columns: TableColumn<Testimonial>[] = [
    {
      key: 'name',
      label: 'Patient',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
            {row.image ? (
              <img src={row.image} alt={row.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-secondary/10 flex items-center justify-center text-secondary font-bold">
                {row.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-gray-900 dark:text-white truncate">{row.name}</p>
            <p className="text-xs text-gray-500 truncate">{row.roleFr}</p>
            <p className="text-xs text-gray-400 sm:hidden truncate">"{(row.contentFr || '').slice(0, 40)}..."</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contentFr',
      label: 'Témoignage',
      hideOnMobile: true,
      render: (_, row) => (
        <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md truncate">
          "{row.contentFr}"
        </p>
      ),
    },
    {
      key: 'rating',
      label: 'Note',
      sortable: true,
      hideOnMobile: true,
      render: (_, row) => renderStars(row.rating),
    },
    {
      key: 'department',
      label: 'Service',
      sortable: true,
      hideOnMobile: true,
      render: (value) => {
        const dept = departments.find(d => d.id === value);
        return dept ? <Badge variant="secondary">{dept.nameFr}</Badge> : <span className="text-gray-400">-</span>;
      },
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <Badge variant={row.isActive !== false ? 'success' : 'warning'}>
            {row.isActive !== false ? 'Actif' : 'Inactif'}
          </Badge>
          {row.isFeatured && (
            <Badge variant="info">
              <i className="bi bi-star-fill mr-1"></i>
              Favori
            </Badge>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Témoignages</h1>
          <p className="text-gray-500 mt-1">Gérez les témoignages patients affichés sur le site</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            icon="bi-arrow-clockwise"
            onClick={fetchTestimonials}
            disabled={loading}
          >
            Actualiser
          </Button>
          <Button variant="secondary" icon="bi-plus-lg" onClick={handleCreate}>
            Nouveau Témoignage
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-chat-quote text-blue-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              <p className="text-xs text-gray-500">Total</p>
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
              <p className="text-xs text-gray-500">Actifs</p>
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
              <p className="text-xs text-gray-500">Favoris</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-star text-yellow-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.averageRating.toFixed(1)}
              </p>
              <p className="text-xs text-gray-500">Note moyenne</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-emoji-smile text-emerald-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.byRating[5] || 0}
              </p>
              <p className="text-xs text-gray-500">5 étoiles</p>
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
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPagination(prev => ({ ...prev, page: 1 }));
                }}
                placeholder="Rechercher un témoignage..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Statut
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm w-full sm:w-auto"
            >
              <option value="all">Tous</option>
              <option value="active">Actifs</option>
              <option value="inactive">Inactifs</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Favoris
            </label>
            <select
              value={featuredFilter}
              onChange={(e) => {
                setFeaturedFilter(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm w-full sm:w-auto"
            >
              <option value="all">Tous</option>
              <option value="featured">Favoris</option>
              <option value="not_featured">Non favoris</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Note
            </label>
            <select
              value={ratingFilter}
              onChange={(e) => {
                setRatingFilter(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm w-full sm:w-auto"
            >
              <option value="all">Toutes</option>
              <option value="5">5 étoiles</option>
              <option value="4">4 étoiles</option>
              <option value="3">3 étoiles</option>
              <option value="2">2 étoiles</option>
              <option value="1">1 étoile</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={testimonials}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un témoignage..."
        emptyMessage="Aucun témoignage trouvé"
        onRowClick={handleViewDetails}
        actions={(row) => (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); handleViewDetails(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              title="Voir les détails"
            >
              <i className="bi bi-eye text-gray-500"></i>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleEdit(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              title="Modifier"
            >
              <i className="bi bi-pencil text-gray-500"></i>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleToggleFeatured(row); }}
              className={`p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg hidden sm:block ${
                row.isFeatured ? 'text-purple-600' : 'text-gray-400'
              }`}
              title={row.isFeatured ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              disabled={actionLoading === `toggle-featured-${row.id}`}
            >
              {actionLoading === `toggle-featured-${row.id}` ? (
                <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin inline-block"></span>
              ) : (
                <i className={`bi ${row.isFeatured ? 'bi-star-fill' : 'bi-star'}`}></i>
              )}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleToggleActive(row); }}
              className={`p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg hidden sm:block ${
                row.isActive !== false ? 'text-yellow-600' : 'text-green-600'
              }`}
              title={row.isActive !== false ? 'Désactiver' : 'Activer'}
              disabled={actionLoading === `toggle-active-${row.id}`}
            >
              {actionLoading === `toggle-active-${row.id}` ? (
                <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin inline-block"></span>
              ) : (
                <i className={`bi ${row.isActive !== false ? 'bi-toggle-off' : 'bi-toggle-on'}`}></i>
              )}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(row); }}
              className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
              title="Supprimer"
              disabled={actionLoading === `delete-${row.id}`}
            >
              {actionLoading === `delete-${row.id}` ? (
                <span className="w-4 h-4 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin inline-block"></span>
              ) : (
                <i className="bi bi-trash text-red-500"></i>
              )}
            </button>
          </div>
        )}
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingTestimonial ? 'Modifier le Témoignage' : 'Nouveau Témoignage'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Info */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nom du patient <span className="text-red-500">*</span>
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
                placeholder="Marie Nshimirimana"
              />
              {formErrors.name && (
                <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Photo
              </label>
              <CloudinaryImageUpload
                value={formData.image || ''}
                onChange={(url) => setFormData({ ...formData, image: url })}
                folder="testimonials"
                placeholder="Photo du patient"
              />
            </div>
          </div>

          {/* Role */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Rôle (Français)
              </label>
              <input
                type="text"
                value={formData.roleFr}
                onChange={(e) => setFormData({ ...formData, roleFr: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                placeholder="Patient, Mère, etc."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Rôle (Anglais)
              </label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                placeholder="Patient, Mother, etc."
              />
            </div>
          </div>

          {/* Testimonial Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Témoignage (Français) <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={formData.contentFr}
              onChange={(e) => {
                setFormData({ ...formData, contentFr: e.target.value });
                if (formErrors.contentFr) setFormErrors({ ...formErrors, contentFr: '' });
              }}
              className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                formErrors.contentFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="Ce que le patient a dit..."
            />
            {formErrors.contentFr && (
              <p className="text-red-500 text-xs mt-1">{formErrors.contentFr}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Témoignage (Anglais) <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={formData.content}
              onChange={(e) => {
                setFormData({ ...formData, content: e.target.value });
                if (formErrors.content) setFormErrors({ ...formErrors, content: '' });
              }}
              className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                formErrors.content ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="What the patient said..."
            />
            {formErrors.content && (
              <p className="text-red-500 text-xs mt-1">{formErrors.content}</p>
            )}
          </div>

          {/* Rating, Department, Date */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Note <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className={`text-2xl transition-colors ${
                      star <= (formData.rating || 0) ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-200'
                    }`}
                  >
                    <i className="bi bi-star-fill"></i>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Service
              </label>
              <select
                value={formData.department || ''}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              >
                <option value="">Non spécifié</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.nameFr}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={formData.date || ''}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              />
            </div>
          </div>

          {/* Order, Active, Featured */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
                <span className="text-sm text-gray-700 dark:text-gray-300">Actif</span>
              </label>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured || false}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Mis en avant (favori)</span>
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
                  {editingTestimonial ? 'Mettre à jour' : 'Créer'}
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
        title={selectedTestimonial?.name || ''}
        subtitle={selectedTestimonial?.roleFr || ''}
        icon="bi-chat-quote"
        image={selectedTestimonial?.image}
        sections={detailSections}
        badge={
          selectedTestimonial
            ? {
                label: selectedTestimonial.isActive !== false ? 'Actif' : 'Inactif',
                variant: selectedTestimonial.isActive !== false ? 'success' : 'warning',
              }
            : undefined
        }
        actions={
          selectedTestimonial && (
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
                  handleEdit(selectedTestimonial);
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

export default TestimonialsManagementPage;
