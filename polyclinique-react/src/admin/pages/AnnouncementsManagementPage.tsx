import { useState, useEffect, useCallback } from 'react';
import { useToast, useConfirm } from '../../components/common';
import { Badge, Button, Modal, DetailModal, RichTextEditor } from '../components/ui';
import { Announcement, AnnouncementType, AdminAnnouncementStats, CreateAnnouncementDto } from '../../types/news';
import { adminAnnouncementService } from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';
import { DetailSection } from '../components/ui/DetailModal';
import { truncateText } from '../../utils/textUtils';

/**
 * Announcements Management Page
 * Full CRUD for managing banner announcements displayed on the website
 */

const typeConfig: Record<AnnouncementType, { label: string; color: string; bgColor: string }> = {
  info: { label: 'Information', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  success: { label: 'Succès', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900/30' },
  warning: { label: 'Avertissement', color: 'text-yellow-600', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
  urgent: { label: 'Urgent', color: 'text-red-600', bgColor: 'bg-red-100 dark:bg-red-900/30' },
};

const iconOptions = [
  'bi-info-circle', 'bi-megaphone', 'bi-bell', 'bi-hospital', 'bi-heart-pulse',
  'bi-calendar-event', 'bi-gift', 'bi-shield-check', 'bi-balloon-heart', 'bi-star',
  'bi-exclamation-triangle', 'bi-check-circle', 'bi-clock', 'bi-telephone',
];

const AnnouncementsManagementPage = () => {
  // Data state
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [stats, setStats] = useState<AdminAnnouncementStats | null>(null);
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  
  // Filter state
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [typeFilter, setTypeFilter] = useState<AnnouncementType | 'all'>('all');
  
  // Pagination
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20, total: 0, totalPages: 0 });
  
  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // Form state
  const [formData, setFormData] = useState<Partial<CreateAnnouncementDto>>({
    titleFr: '',
    titleEn: '',
    contentFr: '',
    contentEn: '',
    type: 'info',
    icon: 'bi-info-circle',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    active: true,
    dismissible: true,
    link: undefined,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Fetch announcements
  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminAnnouncementService.getAll({
        page: pagination.page,
        pageSize: pagination.pageSize,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        active: statusFilter !== 'all' ? statusFilter === 'active' : undefined,
        sortBy: 'createdAt',
        sortOrder: 'DESC',
      });
      setAnnouncements(response.items || []);
      setPagination(prev => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (error) {
      handleError(error);
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, statusFilter, typeFilter, handleError]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const statsData = await adminAnnouncementService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Fetch announcements when filters change
  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  // Reset page when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [statusFilter, typeFilter]);

  // Check if announcement is currently active
  const isCurrentlyActive = (announcement: Announcement) => {
    if (!announcement.active) return false;
    const now = new Date();
    const start = announcement.startDate ? new Date(announcement.startDate) : null;
    const end = announcement.endDate ? new Date(announcement.endDate) : null;
    
    if (start && end) {
      return now >= start && now <= end;
    }
    if (start) {
      return now >= start;
    }
    if (end) {
      return now <= end;
    }
    return true;
  };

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
    setEditingAnnouncement(null);
    setFormData({
      titleFr: '',
      titleEn: '',
      contentFr: '',
      contentEn: '',
      type: 'info',
      icon: 'bi-info-circle',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      active: true,
      dismissible: true,
      link: undefined,
    });
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      titleFr: announcement.titleFr,
      titleEn: announcement.titleEn,
      contentFr: announcement.contentFr,
      contentEn: announcement.contentEn,
      type: announcement.type,
      icon: announcement.icon,
      startDate: announcement.startDate?.split('T')[0],
      endDate: announcement.endDate?.split('T')[0],
      active: announcement.active,
      dismissible: announcement.dismissible,
      link: announcement.link,
    });
    setFormErrors({});
    setShowModal(true);
  };

  const openDetailModal = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setShowDetailModal(true);
  };

  // CRUD handlers
  const handleSave = async () => {
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs du formulaire');
      return;
    }

    setSaving(true);
    try {
      const dataToSave: CreateAnnouncementDto = {
        titleFr: formData.titleFr || '',
        titleEn: formData.titleEn,
        contentFr: formData.contentFr || '',
        contentEn: formData.contentEn,
        type: formData.type || 'info',
        icon: formData.icon,
        startDate: formData.startDate,
        endDate: formData.endDate,
        active: formData.active,
        dismissible: formData.dismissible,
        link: formData.link?.url ? formData.link : undefined,
      };

      if (editingAnnouncement) {
        await adminAnnouncementService.update(editingAnnouncement.id, dataToSave);
        toast.success('Annonce mise à jour avec succès');
      } else {
        await adminAnnouncementService.create(dataToSave);
        toast.success('Annonce créée avec succès');
      }

      setShowModal(false);
      fetchAnnouncements();
      fetchStats();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Supprimer l\'annonce',
      message: 'Êtes-vous sûr de vouloir supprimer cette annonce? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });
    
    if (confirmed) {
      try {
        await adminAnnouncementService.delete(id);
        toast.success('Annonce supprimée avec succès');
        fetchAnnouncements();
        fetchStats();
      } catch (error) {
        handleError(error);
      }
    }
  };

  const handleToggleActive = async (announcement: Announcement) => {
    setActionLoading(announcement.id);
    try {
      await adminAnnouncementService.toggleActive(announcement.id);
      toast.success(announcement.active ? 'Annonce désactivée' : 'Annonce activée');
      fetchAnnouncements();
      fetchStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  // Build detail sections
  const buildDetailSections = (announcement: Announcement): DetailSection[] => {
    const config = typeConfig[announcement.type];
    
    const sections: DetailSection[] = [
      {
        title: 'Contenu',
        icon: 'bi-text-paragraph',
        fields: [
          { label: 'Titre (FR)', value: announcement.titleFr, fullWidth: true },
          { label: 'Title (EN)', value: announcement.titleEn, fullWidth: true },
          { label: 'Contenu (FR)', value: announcement.contentFr, fullWidth: true, type: 'html' },
          { label: 'Content (EN)', value: announcement.contentEn, fullWidth: true, type: 'html' },
        ],
      },
      {
        title: 'Configuration',
        icon: 'bi-gear',
        fields: [
          {
            label: 'Type',
            value: (
              <Badge variant={announcement.type === 'urgent' ? 'danger' : announcement.type === 'warning' ? 'warning' : announcement.type === 'success' ? 'success' : 'info'}>
                {config.label}
              </Badge>
            ),
            type: 'custom',
          },
          {
            label: 'Statut',
            value: (
              <Badge variant={announcement.active ? 'success' : 'secondary'} dot>
                {announcement.active ? 'Active' : 'Inactive'}
              </Badge>
            ),
            type: 'custom',
          },
          {
            label: 'Masquable',
            value: announcement.dismissible ? 'Oui' : 'Non',
          },
          {
            label: 'Icône',
            value: (
              <span className="flex items-center gap-2">
                <i className={`bi ${announcement.icon} text-lg`}></i>
                {announcement.icon}
              </span>
            ),
            type: 'custom',
          },
        ],
      },
      {
        title: 'Période d\'affichage',
        icon: 'bi-calendar',
        fields: [
          { label: 'Date de début', value: announcement.startDate ? new Date(announcement.startDate).toLocaleDateString('fr-FR', { dateStyle: 'long' }) : 'Non définie' },
          { label: 'Date de fin', value: announcement.endDate ? new Date(announcement.endDate).toLocaleDateString('fr-FR', { dateStyle: 'long' }) : 'Non définie' },
        ],
      },
    ];

    // Add link section if exists
    if (announcement.link) {
      sections.push({
        title: 'Lien',
        icon: 'bi-link-45deg',
        fields: [
          { label: 'URL', value: announcement.link.url },
          { label: 'Texte', value: announcement.link.text },
        ],
      });
    }

    // Add metadata
    sections.push({
      title: 'Métadonnées',
      icon: 'bi-clock',
      fields: [
        { label: 'ID', value: announcement.id },
        { label: 'Créé le', value: announcement.createdAt ? new Date(announcement.createdAt).toLocaleDateString('fr-FR', { dateStyle: 'long' }) : '-' },
        { label: 'Modifié le', value: announcement.updatedAt ? new Date(announcement.updatedAt).toLocaleDateString('fr-FR', { dateStyle: 'long' }) : '-' },
      ],
    });

    return sections;
  };

  // Get active announcements for display
  const activeAnnouncements = announcements.filter(a => isCurrentlyActive(a));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Annonces</h1>
          <p className="text-gray-500 mt-1">Gérez les annonces affichées dans la bannière du site</p>
        </div>
        <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal}>
          Nouvelle Annonce
        </Button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <i className="bi bi-megaphone text-gray-600 dark:text-gray-400"></i>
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
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.active}</p>
                <p className="text-xs text-gray-500">Actives</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <i className="bi bi-pause-circle text-gray-600 dark:text-gray-400"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inactive}</p>
                <p className="text-xs text-gray-500">Inactives</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-broadcast text-blue-600 dark:text-blue-400"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeAnnouncements.length}</p>
                <p className="text-xs text-gray-500">En ligne</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <div className="flex gap-3">
          <i className="bi bi-info-circle text-blue-500 text-xl"></i>
          <div>
            <p className="text-sm text-blue-800 dark:text-blue-300">
              <strong>Note:</strong> Les annonces actives sont affichées dans la bannière en haut du site web.
              Une seule annonce peut être affichée à la fois (la plus récente active).
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
        <div className="flex flex-wrap gap-4">
          {/* Status Filter */}
          <div className="flex gap-2 flex-wrap items-center">
            <span className="text-sm text-gray-500">Statut:</span>
            {(['all', 'active', 'inactive'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === status ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {status === 'all' ? 'Tous' : status === 'active' ? 'Actives' : 'Inactives'}
              </button>
            ))}
          </div>

          {/* Type Filter */}
          <div className="flex gap-2 flex-wrap items-center">
            <span className="text-sm text-gray-500">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as AnnouncementType | 'all')}
              className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
            >
              <option value="all">Tous</option>
              {Object.entries(typeConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Active Now */}
      {activeAnnouncements.length > 0 && (
        <div className="bg-gradient-to-r from-secondary/10 to-primary/10 rounded-xl p-4 border border-secondary/20">
          <div className="flex items-center gap-2 mb-3">
            <i className="bi bi-broadcast text-secondary"></i>
            <span className="font-medium text-gray-900 dark:text-white">Actuellement affiché sur le site:</span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-lg overflow-hidden">
            <div className={`w-10 h-10 flex-shrink-0 rounded-lg flex items-center justify-center ${typeConfig[activeAnnouncements[0].type].bgColor}`}>
              <i className={`bi ${activeAnnouncements[0].icon} ${typeConfig[activeAnnouncements[0].type].color}`}></i>
            </div>
            <div className="flex-1 min-w-0 overflow-hidden">
              <p className="font-medium text-gray-900 dark:text-white truncate">{activeAnnouncements[0].titleFr}</p>
              <p className="text-sm text-gray-500 truncate">{truncateText(activeAnnouncements[0].contentFr, 100)}</p>
            </div>
            <Badge variant="success" dot>En ligne</Badge>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
        </div>
      ) : (
        <>
          {/* Announcements List */}
          <div className="space-y-4">
            {announcements.map((announcement) => {
              const config = typeConfig[announcement.type];
              const isCurrent = isCurrentlyActive(announcement);

              return (
                <div
                  key={announcement.id}
                  className={`bg-white dark:bg-gray-900 rounded-xl border p-4 transition-all cursor-pointer hover:shadow-md ${
                    isCurrent
                      ? 'border-green-300 dark:border-green-800'
                      : announcement.active
                        ? 'border-gray-200 dark:border-gray-800'
                        : 'border-gray-200 dark:border-gray-800 opacity-60'
                  }`}
                  onClick={() => openDetailModal(announcement)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${config.bgColor}`}>
                      <i className={`bi ${announcement.icon || 'bi-megaphone'} text-xl ${config.color}`}></i>
                    </div>

                    <div className="flex-1 min-w-0 overflow-hidden">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Badge variant="secondary" size="sm">{config.label}</Badge>
                        {isCurrent ? (
                          <Badge variant="success" size="sm" dot>En ligne</Badge>
                        ) : announcement.active ? (
                          <Badge variant="warning" size="sm">Programmée</Badge>
                        ) : (
                          <Badge variant="default" size="sm">Inactive</Badge>
                        )}
                        {announcement.dismissible && (
                          <span className="text-xs text-gray-400">
                            <i className="bi bi-x-circle mr-1"></i>Masquable
                          </span>
                        )}
                      </div>

                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">{announcement.titleFr}</h3>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{truncateText(announcement.contentFr, 150)}</p>

                      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                        {(announcement.startDate || announcement.endDate) && (
                          <span>
                            <i className="bi bi-calendar mr-1"></i>
                            {announcement.startDate && `Du ${new Date(announcement.startDate).toLocaleDateString('fr-FR')}`}
                            {announcement.endDate && ` au ${new Date(announcement.endDate).toLocaleDateString('fr-FR')}`}
                          </span>
                        )}
                        {announcement.link && (
                          <span>
                            <i className="bi bi-link-45deg mr-1"></i>
                            {announcement.link.text}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleToggleActive(announcement)}
                        className={`p-2 rounded-lg transition-colors ${
                          announcement.active
                            ? 'hover:bg-yellow-50 dark:hover:bg-yellow-900/20 text-yellow-600'
                            : 'hover:bg-green-50 dark:hover:bg-green-900/20 text-green-600'
                        }`}
                        title={announcement.active ? 'Désactiver' : 'Activer'}
                        disabled={actionLoading === announcement.id}
                      >
                        {actionLoading === announcement.id ? (
                          <i className="bi bi-hourglass-split animate-spin"></i>
                        ) : (
                          <i className={`bi ${announcement.active ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                        )}
                      </button>
                      <button
                        onClick={() => openEditModal(announcement)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                        title="Modifier"
                      >
                        <i className="bi bi-pencil text-gray-500"></i>
                      </button>
                      <button
                        onClick={() => handleDelete(announcement.id)}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                        title="Supprimer"
                      >
                        <i className="bi bi-trash text-red-500"></i>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {announcements.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
              <i className="bi bi-megaphone text-4xl text-gray-300 mb-3"></i>
              <p className="text-gray-500">Aucune annonce trouvée</p>
              <Button variant="outline" icon="bi-plus-lg" onClick={openCreateModal} className="mt-4">
                Créer une annonce
              </Button>
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              >
                Précédent
              </Button>
              <span className="px-4 py-2 text-sm text-gray-600">
                Page {pagination.page} sur {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === pagination.totalPages}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              >
                Suivant
              </Button>
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      {selectedAnnouncement && (
        <DetailModal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title={selectedAnnouncement.titleFr}
          subtitle={typeConfig[selectedAnnouncement.type].label}
          badge={{
            label: selectedAnnouncement.active ? 'Active' : 'Inactive',
            variant: selectedAnnouncement.active ? 'success' : 'secondary',
          }}
          sections={buildDetailSections(selectedAnnouncement)}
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
                  openEditModal(selectedAnnouncement);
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
        title={editingAnnouncement ? 'Modifier l\'Annonce' : 'Nouvelle Annonce'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={saving}>
              Annuler
            </Button>
            <Button variant="secondary" onClick={handleSave} loading={saving} disabled={saving}>
              {editingAnnouncement ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Titles */}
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
                className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 ${formErrors.titleFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                placeholder="Services d'urgence 24/7"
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
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Contents - Rich Text Editor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contenu (Français) *
            </label>
            <RichTextEditor
              value={formData.contentFr || ''}
              onChange={(html) => setFormData(prev => ({ ...prev, contentFr: html }))}
              placeholder="Rédigez le contenu de l'annonce..."
              minHeight="150px"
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
              placeholder="Write the announcement content..."
              minHeight="150px"
            />
          </div>

          {/* Type & Icon */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Type
              </label>
              <select
                value={formData.type || 'info'}
                onChange={(e) => {
                  const value = e.target.value as AnnouncementType;
                  setFormData(prev => ({ ...prev, type: value }));
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {Object.entries(typeConfig).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Icône
              </label>
              <div className="flex gap-2 flex-wrap p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 max-h-24 overflow-y-auto">
                {iconOptions.map((iconOption) => (
                  <button
                    key={iconOption}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, icon: iconOption }))}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                      formData.icon === iconOption
                        ? 'bg-secondary text-white'
                        : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <i className={`bi ${iconOption}`}></i>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date de début
              </label>
              <input
                type="date"
                value={formData.startDate || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData(prev => ({ ...prev, startDate: value }));
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date de fin
              </label>
              <input
                type="date"
                value={formData.endDate || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData(prev => ({ ...prev, endDate: value }));
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Link */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-4">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Lien (optionnel)</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">URL</label>
                <input
                  type="text"
                  value={formData.link?.url || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData(prev => ({ ...prev, link: { ...prev.link, url: value } }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                  placeholder="/contact"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Texte du lien</label>
                <input
                  type="text"
                  value={formData.link?.text || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData(prev => ({ ...prev, link: { ...prev.link, text: value } }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                  placeholder="En savoir plus"
                />
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.active !== false}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormData(prev => ({ ...prev, active: checked }));
                }}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.dismissible !== false}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormData(prev => ({ ...prev, dismissible: checked }));
                }}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Masquable par l'utilisateur</span>
            </label>
          </div>
        </div>
      </Modal>

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default AnnouncementsManagementPage;
