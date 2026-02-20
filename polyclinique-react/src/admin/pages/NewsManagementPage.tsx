import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast, useConfirm } from '../../components/common';
import { DataTable, Badge, Button, Modal, DetailModal, RichTextEditor, TagInput } from '../components/ui';
import { CloudinaryImageUpload } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { NewsArticle, NewsCategory, NewsStatus, NewsPriority, AdminNewsStats, CreateNewsArticleDto } from '../../types/news';
import { adminNewsService } from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';
import { DetailSection } from '../components/ui/DetailModal';
import { stripHtml, truncateText } from '../../utils/textUtils';

/**
 * News Management Page
 * Full CRUD for managing news articles with publish workflow
 */

// Category labels in French
const categoryLabels: Record<NewsCategory, string> = {
  announcement: 'Annonce',
  event: 'Événement',
  health_tips: 'Conseils Santé',
  partnership: 'Partenariat',
  achievement: 'Réalisation',
  service: 'Service',
  community: 'Communauté',
  press: 'Presse',
};

// Priority labels
const priorityLabels: Record<NewsPriority, string> = {
  high: 'Haute',
  medium: 'Moyenne',
  low: 'Basse',
};

const NewsManagementPage = () => {
  // Data state
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [stats, setStats] = useState<AdminNewsStats | null>(null);
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsArticle | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  
  // Filter state
  const [statusFilter, setStatusFilter] = useState<NewsStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<NewsCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20, total: 0, totalPages: 0 });
  
  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // Form state
  const [formData, setFormData] = useState<Partial<CreateNewsArticleDto>>({
    titleFr: '',
    titleEn: '',
    contentFr: '',
    contentEn: '',
    category: 'announcement',
    priority: 'medium',
    featuredImage: '',
    author: { name: '', role: '' },
    readTimeMinutes: 5,
    featured: false,
    tags: [],
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Fetch news
  const fetchNews = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminNewsService.getAll({
        page: pagination.page,
        pageSize: pagination.pageSize,
        search: searchQuery || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        sortBy: 'createdAt',
        sortOrder: 'DESC',
      });
      setNews(response.items || []);
      setPagination(prev => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (error) {
      handleError(error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, searchQuery, statusFilter, categoryFilter, handleError]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const statsData = await adminNewsService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Fetch news when filters change
  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  // Reset page when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [statusFilter, categoryFilter, searchQuery]);

  // Table columns
  const columns: TableColumn<NewsArticle>[] = useMemo(() => [
    {
      key: 'titleFr',
      label: 'Article',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          {row.featuredImage ? (
            <img src={row.featuredImage} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
          ) : (
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
              <i className="bi bi-newspaper text-gray-400"></i>
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-gray-900 dark:text-white truncate">{row.titleFr}</p>
              {row.featured && (
                <i className="bi bi-star-fill text-yellow-500 text-xs flex-shrink-0"></i>
              )}
            </div>
            <p className="text-xs text-gray-500 truncate">{truncateText(row.contentFr, 80)}</p>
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
        <Badge variant="secondary">{categoryLabels[value as NewsCategory] || String(value)}</Badge>
      ),
    },
    {
      key: 'author',
      label: 'Auteur',
      hideOnMobile: true,
      hideOnTablet: true,
      render: (_, row) => (
        <span className="text-sm">{row.author?.name || 'Non défini'}</span>
      ),
    },
    {
      key: 'viewCount',
      label: 'Vues',
      sortable: true,
      hideOnMobile: true,
      hideOnTablet: true,
      render: (value) => (
        <span className="flex items-center gap-1 text-gray-500">
          <i className="bi bi-eye text-xs"></i>
          {((value as number) || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (value) => {
        const statusConfig: Record<NewsStatus, { variant: 'success' | 'warning' | 'default'; label: string }> = {
          published: { variant: 'success', label: 'Publié' },
          draft: { variant: 'warning', label: 'Brouillon' },
          archived: { variant: 'default', label: 'Archivé' },
        };
        const config = statusConfig[value as NewsStatus] || { variant: 'default', label: value };
        return <Badge variant={config.variant} dot>{config.label}</Badge>;
      },
    },
    {
      key: 'publishedAt',
      label: 'Date',
      sortable: true,
      hideOnMobile: true,
      render: (_, row) => (
        <span className="text-sm text-gray-500">
          {row.publishedAt 
            ? new Date(row.publishedAt).toLocaleDateString('fr-FR')
            : 'Non publié'
          }
        </span>
      ),
    },
  ], []);

  // Form validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.titleFr?.trim()) {
      errors.titleFr = 'Le titre (FR) est requis';
    }
    if (!formData.contentFr?.trim()) {
      errors.contentFr = 'Le contenu (FR) est requis';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Modal handlers
  const openCreateModal = () => {
    setEditingNews(null);
    setFormData({
      titleFr: '',
      titleEn: '',
      contentFr: '',
      contentEn: '',
      category: 'announcement',
      priority: 'medium',
      featuredImage: '',
      author: { name: '', role: '' },
      readTimeMinutes: 5,
      featured: false,
      tags: [],
    });
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (article: NewsArticle) => {
    setEditingNews(article);
    setFormData({
      titleFr: article.titleFr,
      titleEn: article.titleEn,
      contentFr: article.contentFr,
      contentEn: article.contentEn,
      category: article.category,
      priority: article.priority,
      featuredImage: article.featuredImage,
      author: article.author || { name: '', role: '' },
      readTimeMinutes: article.readTimeMinutes,
      featured: article.featured,
      tags: article.tags || [],
    });
    setFormErrors({});
    setShowModal(true);
  };

  const openDetailModal = (article: NewsArticle) => {
    setSelectedNews(article);
    setShowDetailModal(true);
  };

  // CRUD handlers
  const handleSave = async (status: NewsStatus = 'draft') => {
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs du formulaire');
      return;
    }

    setSaving(true);
    try {
      const dataToSave: CreateNewsArticleDto = {
        titleFr: formData.titleFr || '',
        titleEn: formData.titleEn,
        contentFr: formData.contentFr || '',
        contentEn: formData.contentEn,
        category: formData.category || 'announcement',
        priority: formData.priority || 'medium',
        status: status,
        featuredImage: formData.featuredImage,
        author: formData.author,
        readTimeMinutes: formData.readTimeMinutes || 5,
        featured: formData.featured,
        tags: formData.tags || [],
      };

      if (editingNews) {
        await adminNewsService.update(editingNews.id, dataToSave);
        toast.success(status === 'published' ? 'Article publié avec succès' : 'Article mis à jour');
      } else {
        await adminNewsService.create(dataToSave);
        toast.success(status === 'published' ? 'Article créé et publié' : 'Brouillon créé');
      }

      setShowModal(false);
      fetchNews();
      fetchStats();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Supprimer l\'article',
      message: 'Êtes-vous sûr de vouloir supprimer cet article? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });
    
    if (confirmed) {
      try {
        await adminNewsService.delete(id);
        toast.success('Article supprimé avec succès');
        fetchNews();
        fetchStats();
      } catch (error) {
        handleError(error);
      }
    }
  };

  const handleToggleFeatured = async (article: NewsArticle) => {
    setActionLoading(article.id);
    try {
      await adminNewsService.toggleFeatured(article.id);
      toast.success(article.featured ? 'Retiré de la une' : 'Mis à la une');
      fetchNews();
      fetchStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  const handlePublish = async (article: NewsArticle) => {
    setActionLoading(article.id);
    try {
      await adminNewsService.publish(article.id);
      toast.success('Article publié');
      fetchNews();
      fetchStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnpublish = async (article: NewsArticle) => {
    setActionLoading(article.id);
    try {
      await adminNewsService.unpublish(article.id);
      toast.success('Article dépublié');
      fetchNews();
      fetchStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleArchive = async (article: NewsArticle) => {
    setActionLoading(article.id);
    try {
      await adminNewsService.archive(article.id);
      toast.success('Article archivé');
      fetchNews();
      fetchStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  // Build detail sections
  const buildDetailSections = (article: NewsArticle): DetailSection[] => {
    const sections: DetailSection[] = [
      {
        title: 'Informations Générales',
        icon: 'bi-info-circle',
        fields: [
          { label: 'Titre (FR)', value: article.titleFr, fullWidth: true },
          { label: 'Title (EN)', value: article.titleEn, fullWidth: true },
          { label: 'Catégorie', value: categoryLabels[article.category] || article.category },
          { label: 'Priorité', value: priorityLabels[article.priority] || article.priority },
          { label: 'Temps de lecture', value: `${article.readTimeMinutes} min` },
          { label: 'Vues', value: String(article.viewCount || 0) },
        ],
      },
      {
        title: 'Statut',
        icon: 'bi-toggle-on',
        fields: [
          {
            label: 'Statut',
            value: (
              <Badge 
                variant={article.status === 'published' ? 'success' : article.status === 'draft' ? 'warning' : 'default'} 
                dot
              >
                {article.status === 'published' ? 'Publié' : article.status === 'draft' ? 'Brouillon' : 'Archivé'}
              </Badge>
            ),
            type: 'custom',
          },
          {
            label: 'À la une',
            value: (
              <Badge variant={article.featured ? 'info' : 'secondary'}>
                {article.featured ? 'Oui' : 'Non'}
              </Badge>
            ),
            type: 'custom',
          },
          { label: 'Date de publication', value: article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('fr-FR', { dateStyle: 'long' }) : 'Non publié' },
        ],
      },
    ];

    // Add author section
    if (article.author) {
      sections.push({
        title: 'Auteur',
        icon: 'bi-person',
        fields: [
          { label: 'Nom', value: article.author.name },
          { label: 'Rôle', value: article.author.role },
        ],
      });
    }

    // Add content section - render as HTML
    sections.push({
      title: 'Contenu',
      icon: 'bi-text-paragraph',
      fields: [
        { label: 'Contenu (FR)', value: article.contentFr, fullWidth: true, type: 'html' },
        { label: 'Content (EN)', value: article.contentEn, fullWidth: true, type: 'html' },
      ],
    });

    // Add tags section
    if (article.tags && article.tags.length > 0) {
      sections.push({
        title: 'Tags',
        icon: 'bi-tags',
        fields: [
          {
            label: 'Tags',
            value: (
              <div className="flex flex-wrap gap-2">
                {article.tags.map((tag, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            ),
            fullWidth: true,
            type: 'custom',
          },
        ],
      });
    }

    // Add metadata
    sections.push({
      title: 'Métadonnées',
      icon: 'bi-clock',
      fields: [
        { label: 'ID', value: article.id },
        { label: 'Slug', value: article.slug },
        { label: 'Créé le', value: article.createdAt ? new Date(article.createdAt).toLocaleDateString('fr-FR', { dateStyle: 'long' }) : '-' },
        { label: 'Modifié le', value: article.updatedAt ? new Date(article.updatedAt).toLocaleDateString('fr-FR', { dateStyle: 'long' }) : '-' },
      ],
    });

    return sections;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Actualités</h1>
          <p className="text-gray-500 mt-1">Gérez les articles et publications</p>
        </div>
        <Button icon="bi-plus-lg" variant="secondary" onClick={openCreateModal}>
          Nouvel Article
        </Button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <i className="bi bi-newspaper text-gray-600 dark:text-gray-400"></i>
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
                <i className="bi bi-check-circle text-green-600 dark:text-green-400"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.published}</p>
                <p className="text-xs text-gray-500">Publiés</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-pencil text-yellow-600 dark:text-yellow-400"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.drafts}</p>
                <p className="text-xs text-gray-500">Brouillons</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-archive text-red-600 dark:text-red-400"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.archived}</p>
                <p className="text-xs text-gray-500">Archivés</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-star text-purple-600 dark:text-purple-400"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.featured}</p>
                <p className="text-xs text-gray-500">À la une</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-eye text-blue-600 dark:text-blue-400"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalViews.toLocaleString()}</p>
                <p className="text-xs text-gray-500">Vues</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm space-y-4">
        <div className="relative">
          <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par titre..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
          />
        </div>

        <div className="flex flex-wrap gap-4">
          {/* Status Filter */}
          <div className="flex gap-2 flex-wrap items-center">
            <span className="text-sm text-gray-500">Statut:</span>
            {(['all', 'published', 'draft', 'archived'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === status ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {status === 'all' ? 'Tous' : status === 'published' ? 'Publiés' : status === 'draft' ? 'Brouillons' : 'Archivés'}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 flex-wrap items-center">
            <span className="text-sm text-gray-500">Catégorie:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as NewsCategory | 'all')}
              className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
            >
              <option value="all">Toutes</option>
              {Object.entries(categoryLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={news}
        columns={columns}
        keyField="id"
        loading={loading}
        emptyMessage="Aucun article trouvé"
        onRowClick={openDetailModal}
        pagination={{
          currentPage: pagination.page,
          totalPages: pagination.totalPages,
          totalItems: pagination.total,
          itemsPerPage: pagination.pageSize,
        }}
        onPageChange={(page: number) => setPagination(prev => ({ ...prev, page }))}
        actions={(row) => (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); openDetailModal(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              title="Voir les détails"
            >
              <i className="bi bi-eye text-gray-500"></i>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleToggleFeatured(row); }}
              className={`p-2 rounded-lg transition-colors hidden sm:block ${row.featured ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'}`}
              title={row.featured ? 'Retirer de la une' : 'Mettre à la une'}
              disabled={actionLoading === row.id}
            >
              {actionLoading === row.id ? (
                <i className="bi bi-hourglass-split animate-spin"></i>
              ) : (
                <i className={`bi ${row.featured ? 'bi-star-fill' : 'bi-star'}`}></i>
              )}
            </button>
            {row.status === 'draft' && (
              <button
                onClick={(e) => { e.stopPropagation(); handlePublish(row); }}
                className="p-2 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg hidden sm:block"
                title="Publier"
                disabled={actionLoading === row.id}
              >
                <i className="bi bi-send text-green-500"></i>
              </button>
            )}
            {row.status === 'published' && (
              <button
                onClick={(e) => { e.stopPropagation(); handleUnpublish(row); }}
                className="p-2 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-lg hidden sm:block"
                title="Dépublier"
                disabled={actionLoading === row.id}
              >
                <i className="bi bi-arrow-counterclockwise text-yellow-500"></i>
              </button>
            )}
            {row.status !== 'archived' && (
              <button
                onClick={(e) => { e.stopPropagation(); handleArchive(row); }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg hidden sm:block"
                title="Archiver"
                disabled={actionLoading === row.id}
              >
                <i className="bi bi-archive text-gray-500"></i>
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); openEditModal(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              title="Modifier"
            >
              <i className="bi bi-pencil text-gray-500"></i>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}
              className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
              title="Supprimer"
            >
              <i className="bi bi-trash text-red-500"></i>
            </button>
          </div>
        )}
      />

      {/* Detail Modal */}
      {selectedNews && (
        <DetailModal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title={selectedNews.titleFr}
          subtitle={`${categoryLabels[selectedNews.category]} • ${selectedNews.author?.name || 'Auteur inconnu'}`}
          image={selectedNews.featuredImage}
          badge={{
            label: selectedNews.status === 'published' ? 'Publié' : selectedNews.status === 'draft' ? 'Brouillon' : 'Archivé',
            variant: selectedNews.status === 'published' ? 'success' : selectedNews.status === 'draft' ? 'warning' : 'secondary',
          }}
          sections={buildDetailSections(selectedNews)}
          actions={
            <>
              <Button variant="outline" onClick={() => setShowDetailModal(false)}>
                Fermer
              </Button>
              <Button
                variant="secondary"
                icon="bi-pencil"
                onClick={() => {
                  setShowDetailModal(false);
                  openEditModal(selectedNews);
                }}
              >
                Modifier
              </Button>
            </>
          }
        />
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingNews ? 'Modifier l\'article' : 'Nouvel Article'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={saving}>
              Annuler
            </Button>
            <Button variant="outline" icon="bi-save" onClick={() => handleSave('draft')} loading={saving} disabled={saving}>
              Enregistrer brouillon
            </Button>
            <Button variant="secondary" icon="bi-send" onClick={() => handleSave('published')} loading={saving} disabled={saving}>
              Publier
            </Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Title */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Titre (Français) *
              </label>
              <input
                type="text"
                value={formData.titleFr || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData(prev => ({ ...prev, titleFr: value }));
                }}
                placeholder="Entrez le titre de l'article"
                className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 ${formErrors.titleFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
              />
              {formErrors.titleFr && <p className="text-red-500 text-xs mt-1">{formErrors.titleFr}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Title (English)
              </label>
              <input
                type="text"
                value={formData.titleEn || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData(prev => ({ ...prev, titleEn: value }));
                }}
                placeholder="Enter article title"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Category, Priority, Read Time */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Catégorie
              </label>
              <select 
                value={formData.category || 'announcement'}
                onChange={(e) => {
                  const value = e.target.value as NewsCategory;
                  setFormData(prev => ({ ...prev, category: value }));
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Priorité
              </label>
              <select 
                value={formData.priority || 'medium'}
                onChange={(e) => {
                  const value = e.target.value as NewsPriority;
                  setFormData(prev => ({ ...prev, priority: value }));
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {Object.entries(priorityLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Temps de lecture (min)
              </label>
              <input
                type="number"
                min="1"
                value={formData.readTimeMinutes || 5}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 5;
                  setFormData(prev => ({ ...prev, readTimeMinutes: value }));
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Author */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom de l'auteur
              </label>
              <input
                type="text"
                value={formData.author?.name || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData(prev => ({ ...prev, author: { ...prev.author, name: value } }));
                }}
                placeholder="Dr. Jean Habimana"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rôle de l'auteur
              </label>
              <input
                type="text"
                value={formData.author?.role || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData(prev => ({ ...prev, author: { ...prev.author, role: value } }));
                }}
                placeholder="Médecin Chef"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Content - Rich Text Editor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contenu (Français) *
            </label>
            <RichTextEditor
              value={formData.contentFr || ''}
              onChange={(html) => setFormData(prev => ({ ...prev, contentFr: html }))}
              placeholder="Rédigez le contenu de l'article..."
              minHeight="250px"
              error={formErrors.contentFr}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Content (English)
            </label>
            <RichTextEditor
              value={formData.contentEn || ''}
              onChange={(html) => setFormData(prev => ({ ...prev, contentEn: html }))}
              placeholder="Write the article content..."
              minHeight="200px"
            />
          </div>

          {/* Tags - Tag Input with Enter key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tags
            </label>
            <TagInput
              value={formData.tags || []}
              onChange={(tags) => setFormData(prev => ({ ...prev, tags }))}
              placeholder="Tapez un tag et appuyez sur Entrée..."
              maxTags={15}
            />
          </div>

          {/* Featured Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Image de couverture
            </label>
            <CloudinaryImageUpload
              value={formData.featuredImage}
              onChange={(url) => setFormData(prev => ({ ...prev, featuredImage: url || '' }))}
              folder="news"
              placeholder="Glissez-déposez une image ou cliquez pour sélectionner"
            />
          </div>

          {/* Featured checkbox */}
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured || false}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormData(prev => ({ ...prev, featured: checked }));
                }}
                className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Mettre à la une</span>
            </label>
          </div>
        </div>
      </Modal>

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default NewsManagementPage;
