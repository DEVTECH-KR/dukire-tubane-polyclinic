import { useState, useEffect, useCallback, useMemo } from 'react';
import { Badge, Button, Modal, DetailModal, DetailSection } from '../components/ui';
import { FAQ, FAQCategory, CreateFAQDto } from '../../types/faq';
import { useToast, useConfirm } from '../../components/common';
import { adminFaqService } from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';

/**
 * FAQ Management Page
 * Full CRUD for managing frequently asked questions
 */

const categoryLabels: Record<FAQCategory, string> = {
  'general': 'Général',
  'appointments': 'Rendez-vous',
  'services': 'Services',
  'insurance': 'Assurance',
  'emergency': 'Urgences',
  'visiting': 'Visites',
};

const categoryOptions: { value: FAQCategory; label: string }[] = [
  { value: 'general', label: 'Général' },
  { value: 'appointments', label: 'Rendez-vous' },
  { value: 'services', label: 'Services' },
  { value: 'insurance', label: 'Assurance' },
  { value: 'emergency', label: 'Urgences' },
  { value: 'visiting', label: 'Visites' },
];

/**
 * Get default form data
 */
const getDefaultFormData = (): CreateFAQDto => ({
  question: '',
  questionFr: '',
  answer: '',
  answerFr: '',
  category: 'general',
  isActive: true,
  order: 0,
});

const FAQManagementPage = () => {
  // Data state
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);

  // Detail view state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);

  // Filter state
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Expand state for accordion view
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Pagination state
  const [pagination, setPagination] = useState({ page: 1, pageSize: 50, total: 0 });

  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // Form state
  const [formData, setFormData] = useState<CreateFAQDto>(getDefaultFormData());
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Stats
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, byCategory: {} as Record<string, number> });

  /**
   * Fetch FAQs with current filters
   */
  const fetchFAQs = useCallback(async () => {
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

      // Add status filter - convert string to boolean
      if (statusFilter === 'active') {
        filterParams.isActive = true;
      } else if (statusFilter === 'inactive') {
        filterParams.isActive = false;
      }

      // Add search filter
      if (searchQuery.trim()) {
        filterParams.search = searchQuery.trim();
      }

      const response = await adminFaqService.getAll(filterParams);
      setFaqs(response.items || []);
      setPagination(prev => ({ ...prev, total: response.total || 0 }));

      // Fetch stats separately
      try {
        const statsData = await adminFaqService.getStats();
        setStats(statsData);
      } catch {
        // Stats endpoint might not exist, calculate from response
        const allFaqs = response.items || [];
        const byCategory: Record<string, number> = {};
        allFaqs.forEach(faq => {
          byCategory[faq.category] = (byCategory[faq.category] || 0) + 1;
        });
        setStats({
          total: response.total || 0,
          active: allFaqs.filter(f => f.isActive !== false).length,
          inactive: allFaqs.filter(f => f.isActive === false).length,
          byCategory,
        });
      }
    } catch (error) {
      handleError(error);
      setFaqs([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, categoryFilter, statusFilter, searchQuery, handleError]);

  useEffect(() => {
    fetchFAQs();
  }, [fetchFAQs]);

  /**
   * Validate form
   */
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.questionFr.trim()) {
      errors.questionFr = 'La question en français est requise';
    }
    if (!formData.question.trim()) {
      errors.question = 'La question en anglais est requise';
    }
    if (!formData.answerFr.trim()) {
      errors.answerFr = 'La réponse en français est requise';
    }
    if (!formData.answer.trim()) {
      errors.answer = 'La réponse en anglais est requise';
    }
    if (!formData.category) {
      errors.category = 'La catégorie est requise';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle view FAQ details
   */
  const handleViewDetails = (faq: FAQ) => {
    setSelectedFAQ(faq);
    setShowDetailModal(true);
  };

  /**
   * Close detail modal
   */
  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedFAQ(null);
  };

  /**
   * Build detail sections for the selected FAQ
   */
  const detailSections: DetailSection[] = useMemo(() => {
    if (!selectedFAQ) return [];

    return [
      {
        title: 'Question',
        icon: 'bi-question-circle',
        fields: [
          { label: 'Question (Français)', value: selectedFAQ.questionFr, fullWidth: true },
          { label: 'Question (Anglais)', value: selectedFAQ.question, fullWidth: true },
        ],
      },
      {
        title: 'Réponse',
        icon: 'bi-chat-left-text',
        fields: [
          { label: 'Réponse (Français)', value: selectedFAQ.answerFr, fullWidth: true },
          { label: 'Réponse (Anglais)', value: selectedFAQ.answer, fullWidth: true },
        ],
      },
      {
        title: 'Configuration',
        icon: 'bi-gear',
        fields: [
          { label: 'Catégorie', value: categoryLabels[selectedFAQ.category] || selectedFAQ.category, type: 'badge' as const },
          { label: 'Ordre d\'affichage', value: selectedFAQ.order ?? 0 },
          { 
            label: 'Statut', 
            value: selectedFAQ.isActive !== false ? (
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
            value: selectedFAQ.createdAt 
              ? new Date(selectedFAQ.createdAt).toLocaleDateString('fr-FR', {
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
            value: selectedFAQ.updatedAt 
              ? new Date(selectedFAQ.updatedAt).toLocaleDateString('fr-FR', {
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
  }, [selectedFAQ]);

  /**
   * Handle edit FAQ
   */
  const handleEdit = (faq: FAQ) => {
    setEditingFAQ(faq);
    setFormData({
      question: faq.question || '',
      questionFr: faq.questionFr || '',
      answer: faq.answer || '',
      answerFr: faq.answerFr || '',
      category: faq.category || 'general',
      isActive: faq.isActive !== false,
      order: faq.order ?? 0,
    });
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle create new FAQ
   */
  const handleCreate = () => {
    setEditingFAQ(null);
    const defaultData = getDefaultFormData();
    defaultData.order = faqs.length;
    setFormData(defaultData);
    setFormErrors({});
    setShowModal(true);
  };

  /**
   * Handle close modal
   */
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingFAQ(null);
    setFormData(getDefaultFormData());
    setFormErrors({});
  };

  /**
   * Handle toggle active status
   */
  const handleToggleActive = async (faq: FAQ) => {
    const action = faq.isActive !== false ? 'désactiver' : 'activer';
    const confirmed = await confirm({
      title: `${faq.isActive !== false ? 'Désactiver' : 'Activer'} la question`,
      message: `Êtes-vous sûr de vouloir ${action} cette question?`,
      confirmLabel: faq.isActive !== false ? 'Désactiver' : 'Activer',
      cancelLabel: 'Annuler',
      variant: 'info',
    });

    if (confirmed) {
      setActionLoading(`toggle-${faq.id}`);
      try {
        await adminFaqService.toggleActive(faq.id);
        toast.success(`Question ${faq.isActive !== false ? 'désactivée' : 'activée'} avec succès`);
        fetchFAQs();
      } catch (error) {
        handleError(error);
      } finally {
        setActionLoading(null);
      }
    }
  };

  /**
   * Handle delete FAQ
   */
  const handleDelete = async (faq: FAQ) => {
    const confirmed = await confirm({
      title: 'Supprimer la question',
      message: `Êtes-vous sûr de vouloir supprimer cette question? Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      variant: 'danger',
    });

    if (confirmed) {
      setActionLoading(`delete-${faq.id}`);
      try {
        await adminFaqService.delete(faq.id);
        toast.success('Question supprimée avec succès');
        fetchFAQs();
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
      if (editingFAQ) {
        await adminFaqService.update(editingFAQ.id, formData);
        toast.success('Question mise à jour avec succès');
      } else {
        await adminFaqService.create(formData);
        toast.success('Question créée avec succès');
      }

      handleCloseModal();
      fetchFAQs();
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

  // Sort FAQs by order
  const sortedFAQs = [...faqs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">FAQ</h1>
          <p className="text-gray-500 mt-1">Gérez les questions fréquemment posées</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            icon="bi-arrow-clockwise"
            onClick={fetchFAQs}
            disabled={loading}
          >
            Actualiser
          </Button>
          <Button variant="secondary" icon="bi-plus-lg" onClick={handleCreate}>
            Nouvelle Question
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-question-circle text-blue-600"></i>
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
                placeholder="Rechercher une question..."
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
          {/* FAQ List */}
          <div className="space-y-3">
            {sortedFAQs.map((faq) => (
              <div
                key={faq.id}
                className={`bg-white dark:bg-gray-800 rounded-xl border transition-all shadow-sm ${
                  faq.isActive !== false
                    ? 'border-gray-100 dark:border-gray-700'
                    : 'border-gray-200 dark:border-gray-600 opacity-60'
                }`}
              >
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-t-xl transition-colors"
                  onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant="secondary" size="sm">
                        {categoryLabels[faq.category] || faq.category}
                      </Badge>
                      <Badge variant={faq.isActive !== false ? 'success' : 'warning'} size="sm">
                        {faq.isActive !== false ? 'Actif' : 'Inactif'}
                      </Badge>
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white truncate">{faq.questionFr}</p>
                    <p className="text-sm text-gray-500 truncate">{faq.question}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                      #{faq.order ?? 0}
                    </span>
                    <i className={`bi bi-chevron-down text-gray-400 transition-transform ${expandedId === faq.id ? 'rotate-180' : ''}`}></i>
                  </div>
                </div>

                {/* Expanded Content */}
                {expandedId === faq.id && (
                  <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-700">
                    <div className="pt-4 space-y-3">
                      <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <p className="text-xs text-gray-500 uppercase mb-1 font-medium">Réponse (Français)</p>
                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{faq.answerFr}</p>
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <p className="text-xs text-gray-500 uppercase mb-1 font-medium">Answer (English)</p>
                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{faq.answer}</p>
                      </div>
                      <div className="flex items-center gap-2 pt-2 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          icon="bi-eye"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewDetails(faq);
                          }}
                        >
                          Détails
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          icon="bi-pencil"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(faq);
                          }}
                        >
                          Modifier
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          icon={faq.isActive !== false ? 'bi-toggle-off' : 'bi-toggle-on'}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleActive(faq);
                          }}
                          disabled={actionLoading === `toggle-${faq.id}`}
                        >
                          {actionLoading === `toggle-${faq.id}` ? (
                            <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin inline-block mr-1"></span>
                          ) : null}
                          {faq.isActive !== false ? 'Désactiver' : 'Activer'}
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          icon="bi-trash"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(faq);
                          }}
                          disabled={actionLoading === `delete-${faq.id}`}
                        >
                          {actionLoading === `delete-${faq.id}` ? (
                            <span className="w-4 h-4 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin inline-block mr-1"></span>
                          ) : null}
                          Supprimer
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Empty State */}
          {sortedFAQs.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
              <i className="bi bi-question-circle text-4xl text-gray-300 mb-3"></i>
              <p className="text-gray-500 mb-4">
                {searchQuery || categoryFilter !== 'all' || statusFilter !== 'all'
                  ? 'Aucune question trouvée avec ces filtres'
                  : 'Aucune question enregistrée'}
              </p>
              {(searchQuery || categoryFilter !== 'all' || statusFilter !== 'all') && (
                <Button variant="outline" onClick={handleResetFilters}>
                  Réinitialiser les filtres
                </Button>
              )}
            </div>
          )}

          {/* Pagination Info */}
          {sortedFAQs.length > 0 && (
            <div className="text-sm text-gray-500 text-center">
              Affichage de {sortedFAQs.length} question{sortedFAQs.length > 1 ? 's' : ''} sur {pagination.total}
            </div>
          )}
        </>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingFAQ ? 'Modifier la Question' : 'Nouvelle Question'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Questions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Question (Français) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.questionFr}
              onChange={(e) => {
                setFormData({ ...formData, questionFr: e.target.value });
                if (formErrors.questionFr) setFormErrors({ ...formErrors, questionFr: '' });
              }}
              className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                formErrors.questionFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="Quels sont vos horaires d'ouverture?"
            />
            {formErrors.questionFr && (
              <p className="text-red-500 text-xs mt-1">{formErrors.questionFr}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Question (Anglais) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.question}
              onChange={(e) => {
                setFormData({ ...formData, question: e.target.value });
                if (formErrors.question) setFormErrors({ ...formErrors, question: '' });
              }}
              className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                formErrors.question ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="What are your operating hours?"
            />
            {formErrors.question && (
              <p className="text-red-500 text-xs mt-1">{formErrors.question}</p>
            )}
          </div>

          {/* Answers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Réponse (Français) <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={formData.answerFr}
              onChange={(e) => {
                setFormData({ ...formData, answerFr: e.target.value });
                if (formErrors.answerFr) setFormErrors({ ...formErrors, answerFr: '' });
              }}
              className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                formErrors.answerFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="Nous sommes ouverts du lundi au vendredi..."
            />
            {formErrors.answerFr && (
              <p className="text-red-500 text-xs mt-1">{formErrors.answerFr}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Réponse (Anglais) <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={formData.answer}
              onChange={(e) => {
                setFormData({ ...formData, answer: e.target.value });
                if (formErrors.answer) setFormErrors({ ...formErrors, answer: '' });
              }}
              className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 ${
                formErrors.answer ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="We are open Monday to Friday..."
            />
            {formErrors.answer && (
              <p className="text-red-500 text-xs mt-1">{formErrors.answer}</p>
            )}
          </div>

          {/* Category, Order, Active */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Catégorie <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as FAQCategory })}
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
                  {editingFAQ ? 'Mettre à jour' : 'Créer'}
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
        title={selectedFAQ?.questionFr || ''}
        subtitle={selectedFAQ?.question || ''}
        icon="bi-question-circle"
        sections={detailSections}
        badge={
          selectedFAQ
            ? {
                label: selectedFAQ.isActive !== false ? 'Actif' : 'Inactif',
                variant: selectedFAQ.isActive !== false ? 'success' : 'warning',
              }
            : undefined
        }
        actions={
          selectedFAQ && (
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
                  handleEdit(selectedFAQ);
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

export default FAQManagementPage;
