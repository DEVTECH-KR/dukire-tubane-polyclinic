import { useState, useEffect, useCallback, useMemo } from 'react';
import { DataTable, Badge, Button, Modal, RichTextEditor } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { useToast, useConfirm } from '../../components/common';
import { 
  adminNewsletterService, 
  adminCampaignService,
  NewsletterSubscriber, 
  SubscriberStats,
  NewsletterCampaign,
  CampaignStats,
  CampaignStatus,
  CampaignRecipient,
} from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';

/**
 * Newsletter Management Page
 * Manage newsletter subscribers and campaigns
 */

// Source labels
const sourceLabels: Record<string, { label: string; icon: string }> = {
  website: { label: 'Site web', icon: '🌐' },
  manual: { label: 'Manuel', icon: '✏️' },
  import: { label: 'Import', icon: '📥' },
};

// Campaign status config
const statusConfig: Record<CampaignStatus, { label: string; variant: 'success' | 'warning' | 'info' | 'default' | 'danger' }> = {
  draft: { label: 'Brouillon', variant: 'default' },
  scheduled: { label: 'Programmée', variant: 'warning' },
  sending: { label: 'En cours', variant: 'info' },
  sent: { label: 'Envoyée', variant: 'success' },
  failed: { label: 'Échouée', variant: 'danger' },
};

// Initial campaign form data
const initialCampaignForm = {
  subject: '',
  previewText: '',
  content: '',
  scheduledAt: '',
};

const NewsletterPage = () => {
  // Tab state
  const [activeTab, setActiveTab] = useState<'subscribers' | 'campaigns'>('subscribers');

  // ==================== SUBSCRIBERS STATE ====================
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [subscriberStats, setSubscriberStats] = useState<SubscriberStats | null>(null);
  const [subscriberLoading, setSubscriberLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [formErrors, setFormErrors] = useState<{ email?: string }>({});
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [subscriberPagination, setSubscriberPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0,
  });

  // ==================== CAMPAIGNS STATE ====================
  const [campaigns, setCampaigns] = useState<NewsletterCampaign[]>([]);
  const [campaignStats, setCampaignStats] = useState<CampaignStats | null>(null);
  const [campaignLoading, setCampaignLoading] = useState(true);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<NewsletterCampaign | null>(null);
  const [campaignForm, setCampaignForm] = useState(initialCampaignForm);
  const [testEmail, setTestEmail] = useState('');
  const [campaignStatusFilter, setCampaignStatusFilter] = useState<string>('all');
  const [campaignPagination, setCampaignPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });
  
  // Send modal state
  const [availableRecipients, setAvailableRecipients] = useState<CampaignRecipient[]>([]);
  const [selectedRecipientIds, setSelectedRecipientIds] = useState<string[]>([]);
  const [sendToAll, setSendToAll] = useState(true);
  const [recipientsLoading, setRecipientsLoading] = useState(false);
  const [recipientSearch, setRecipientSearch] = useState('');

  // Export modal state
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportStatus, setExportStatus] = useState<'active' | 'unsubscribed' | undefined>(undefined);
  const [exporting, setExporting] = useState(false);

  // Shared state
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // ==================== SUBSCRIBERS FUNCTIONS ====================

  const fetchSubscribers = useCallback(async () => {
    setSubscriberLoading(true);
    try {
      const response = await adminNewsletterService.getAll({
        page: subscriberPagination.page,
        pageSize: subscriberPagination.pageSize,
        status: statusFilter !== 'all' ? statusFilter as 'active' | 'unsubscribed' : undefined,
        search: searchQuery || undefined,
      });
      setSubscribers(response.items || []);
      setSubscriberPagination(prev => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (error) {
      handleError(error);
      setSubscribers([]);
    } finally {
      setSubscriberLoading(false);
    }
  }, [subscriberPagination.page, subscriberPagination.pageSize, statusFilter, searchQuery, handleError]);

  const fetchSubscriberStats = useCallback(async () => {
    try {
      const data = await adminNewsletterService.getStats();
      setSubscriberStats(data);
    } catch (error) {
      console.error('Failed to load subscriber stats:', error);
    }
  }, []);

  const validateSubscriberForm = (): boolean => {
    const errors: { email?: string } = {};
    if (!newEmail.trim()) {
      errors.email = 'L\'email est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      errors.email = 'Email invalide';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddSubscriber = async () => {
    if (!validateSubscriberForm()) return;
    setSaving(true);
    try {
      await adminNewsletterService.add({
        email: newEmail.trim().toLowerCase(),
        name: newName.trim() || undefined,
      });
      toast.success('Abonné ajouté avec succès');
      setShowAddModal(false);
      setNewEmail('');
      setNewName('');
      setFormErrors({});
      fetchSubscribers();
      fetchSubscriberStats();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubscriber = async (subscriber: NewsletterSubscriber) => {
    const confirmed = await confirm({
      title: 'Supprimer l\'abonné',
      message: `Êtes-vous sûr de vouloir supprimer "${subscriber.email}"?`,
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });

    if (confirmed) {
      setActionLoading(subscriber.id);
      try {
        await adminNewsletterService.delete(subscriber.id);
        toast.success('Abonné supprimé');
        fetchSubscribers();
        fetchSubscriberStats();
      } catch (error) {
        handleError(error);
      } finally {
        setActionLoading(null);
      }
    }
  };

  const openExportModal = (status?: 'active' | 'unsubscribed') => {
    setExportStatus(status);
    setShowExportModal(true);
  };

  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    setExporting(true);
    try {
      let blob: Blob;
      let extension: string;
      let mimeType: string;

      switch (format) {
        case 'csv':
          blob = await adminNewsletterService.exportCSV(exportStatus);
          extension = 'csv';
          mimeType = 'text/csv';
          break;
        case 'excel':
          blob = await adminNewsletterService.exportExcel(exportStatus);
          extension = 'xls';
          mimeType = 'application/vnd.ms-excel';
          break;
        case 'pdf':
          blob = await adminNewsletterService.exportPDF(exportStatus);
          extension = 'html';
          mimeType = 'text/html';
          break;
      }

      // Re-wrap blob with the correct MIME type in case the API
      // returns a generic content-type (e.g. application/octet-stream)
      const typedBlob = new Blob([blob], { type: mimeType });
      const url = URL.createObjectURL(typedBlob);
      const a = document.createElement('a');
      a.href = url;
      const statusLabel = exportStatus === 'active' ? '-actifs' : exportStatus === 'unsubscribed' ? '-desabonnes' : '';
      a.download = `abonnes-newsletter${statusLabel}-${new Date().toISOString().split('T')[0]}.${extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Export réussi');
      setShowExportModal(false);
    } catch (error) {
      handleError(error);
    } finally {
      setExporting(false);
    }
  };

  // ==================== CAMPAIGNS FUNCTIONS ====================

  const fetchCampaigns = useCallback(async () => {
    setCampaignLoading(true);
    try {
      const response = await adminCampaignService.getAll({
        page: campaignPagination.page,
        pageSize: campaignPagination.pageSize,
        status: campaignStatusFilter !== 'all' ? campaignStatusFilter as CampaignStatus : undefined,
      });
      setCampaigns(response.items || []);
      setCampaignPagination(prev => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (error) {
      handleError(error);
      setCampaigns([]);
    } finally {
      setCampaignLoading(false);
    }
  }, [campaignPagination.page, campaignPagination.pageSize, campaignStatusFilter, handleError]);

  const fetchCampaignStats = useCallback(async () => {
    try {
      const data = await adminCampaignService.getStats();
      setCampaignStats(data);
    } catch (error) {
      console.error('Failed to load campaign stats:', error);
    }
  }, []);

  const openCampaignModal = (campaign?: NewsletterCampaign) => {
    if (campaign) {
      setSelectedCampaign(campaign);
      setCampaignForm({
        subject: campaign.subject,
        previewText: campaign.previewText || '',
        content: campaign.content,
        scheduledAt: campaign.scheduledAt ? new Date(campaign.scheduledAt).toISOString().slice(0, 16) : '',
      });
    } else {
      setSelectedCampaign(null);
      setCampaignForm(initialCampaignForm);
    }
    setShowCampaignModal(true);
  };

  const handleSaveCampaign = async () => {
    if (!campaignForm.subject.trim() || !campaignForm.content.trim()) {
      toast.error('Le sujet et le contenu sont requis');
      return;
    }

    setSaving(true);
    try {
      const data = {
        subject: campaignForm.subject.trim(),
        previewText: campaignForm.previewText.trim() || undefined,
        content: campaignForm.content,
        scheduledAt: campaignForm.scheduledAt || undefined,
      };

      if (selectedCampaign) {
        await adminCampaignService.update(selectedCampaign.id, data);
        toast.success('Campagne mise à jour');
      } else {
        await adminCampaignService.create(data);
        toast.success('Campagne créée');
      }

      setShowCampaignModal(false);
      fetchCampaigns();
      fetchCampaignStats();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCampaign = async (campaign: NewsletterCampaign) => {
    const confirmed = await confirm({
      title: 'Supprimer la campagne',
      message: `Êtes-vous sûr de vouloir supprimer "${campaign.subject}"?`,
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });

    if (confirmed) {
      setActionLoading(campaign.id);
      try {
        await adminCampaignService.delete(campaign.id);
        toast.success('Campagne supprimée');
        fetchCampaigns();
        fetchCampaignStats();
      } catch (error) {
        handleError(error);
      } finally {
        setActionLoading(null);
      }
    }
  };

  const handleDuplicateCampaign = async (campaign: NewsletterCampaign) => {
    setActionLoading(campaign.id);
    try {
      await adminCampaignService.duplicate(campaign.id);
      toast.success('Campagne dupliquée');
      fetchCampaigns();
      fetchCampaignStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  const openSendModal = async (campaign: NewsletterCampaign) => {
    setSelectedCampaign(campaign);
    setSendToAll(true);
    setSelectedRecipientIds([]);
    setRecipientSearch('');
    setShowSendModal(true);
    
    // Load available recipients
    setRecipientsLoading(true);
    try {
      const response = await adminCampaignService.getRecipients(campaign.id);
      setAvailableRecipients(response.subscribers);
    } catch (error) {
      handleError(error);
      setAvailableRecipients([]);
    } finally {
      setRecipientsLoading(false);
    }
  };

  const handleSendCampaign = async () => {
    if (!selectedCampaign) return;
    
    if (!sendToAll && selectedRecipientIds.length === 0) {
      toast.error('Veuillez sélectionner au moins un destinataire');
      return;
    }

    setSaving(true);
    try {
      await adminCampaignService.send(selectedCampaign.id, {
        sendToAll,
        subscriberIds: sendToAll ? undefined : selectedRecipientIds,
      });
      toast.success('Campagne en cours d\'envoi');
      setShowSendModal(false);
      fetchCampaigns();
      fetchCampaignStats();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const toggleRecipientSelection = (id: string) => {
    setSelectedRecipientIds(prev => 
      prev.includes(id) 
        ? prev.filter(rid => rid !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAllRecipients = () => {
    if (selectedRecipientIds.length === filteredRecipients.length) {
      setSelectedRecipientIds([]);
    } else {
      setSelectedRecipientIds(filteredRecipients.map(r => r.id));
    }
  };

  // Filter recipients by search
  const filteredRecipients = useMemo(() => {
    if (!recipientSearch.trim()) return availableRecipients;
    const search = recipientSearch.toLowerCase();
    return availableRecipients.filter(r => 
      r.email.toLowerCase().includes(search) ||
      (r.name && r.name.toLowerCase().includes(search))
    );
  }, [availableRecipients, recipientSearch]);

  const handleSendTest = async () => {
    if (!testEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testEmail)) {
      toast.error('Email invalide');
      return;
    }

    if (!selectedCampaign) return;

    setSaving(true);
    try {
      await adminCampaignService.sendTest(selectedCampaign.id, testEmail.trim());
      toast.success('Email de test envoyé');
      setShowTestModal(false);
      setTestEmail('');
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  // ==================== EFFECTS ====================

  // Load subscriber data
  useEffect(() => {
    if (activeTab === 'subscribers') {
      fetchSubscriberStats();
    }
  }, [activeTab, fetchSubscriberStats]);

  useEffect(() => {
    if (activeTab === 'subscribers') {
      fetchSubscribers();
    }
  }, [activeTab, fetchSubscribers]);

  useEffect(() => {
    setSubscriberPagination(prev => ({ ...prev, page: 1 }));
  }, [statusFilter, searchQuery]);

  // Load campaign data
  useEffect(() => {
    if (activeTab === 'campaigns') {
      fetchCampaignStats();
      fetchSubscriberStats(); // Need subscriber count for send confirmation
    }
  }, [activeTab, fetchCampaignStats, fetchSubscriberStats]);

  useEffect(() => {
    if (activeTab === 'campaigns') {
      fetchCampaigns();
    }
  }, [activeTab, fetchCampaigns]);

  useEffect(() => {
    setCampaignPagination(prev => ({ ...prev, page: 1 }));
  }, [campaignStatusFilter]);

  // ==================== TABLE COLUMNS ====================

  const subscriberColumns: TableColumn<NewsletterSubscriber>[] = useMemo(() => [
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (_, row) => (
        <div className="min-w-0">
          <p className="font-medium text-gray-900 dark:text-white truncate">{row.email}</p>
          {row.name && <p className="text-xs text-gray-500 truncate">{row.name}</p>}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (_, row) => (
        <Badge variant={row.status === 'active' ? 'success' : 'default'} dot>
          {row.status === 'active' ? 'Actif' : 'Désabonné'}
        </Badge>
      ),
    },
    {
      key: 'source',
      label: 'Source',
      hideOnMobile: true,
      render: (_, row) => {
        const source = sourceLabels[row.source] || { label: row.source, icon: '📧' };
        return <span className="text-sm text-gray-500">{source.icon} {source.label}</span>;
      },
    },
    {
      key: 'subscribedAt',
      label: 'Inscrit le',
      sortable: true,
      hideOnMobile: true,
      render: (_, row) => (
        <div className="text-sm text-gray-500">
          <p>{new Date(row.subscribedAt).toLocaleDateString('fr-FR')}</p>
          {row.unsubscribedAt && (
            <p className="text-xs text-red-500">
              Désabonné le {new Date(row.unsubscribedAt).toLocaleDateString('fr-FR')}
            </p>
          )}
        </div>
      ),
    },
  ], []);

  const campaignColumns: TableColumn<NewsletterCampaign>[] = useMemo(() => [
    {
      key: 'subject',
      label: 'Campagne',
      render: (_, row) => (
        <div className="min-w-0 max-w-xs">
          <p className="font-medium text-gray-900 dark:text-white truncate">{row.subject}</p>
          {row.previewText && (
            <p className="text-xs text-gray-500 truncate">{row.previewText}</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (_, row) => {
        const config = statusConfig[row.status];
        return <Badge variant={config.variant} dot>{config.label}</Badge>;
      },
    },
    {
      key: 'stats',
      label: 'Statistiques',
      hideOnMobile: true,
      render: (_, row) => (
        <div className="text-sm">
          {row.status === 'sent' ? (
            <div className="flex items-center gap-3">
              <span className="text-green-600" title="Envoyés">
                <i className="bi bi-check-circle mr-1"></i>{row.sentCount}
              </span>
              {row.failedCount > 0 && (
                <span className="text-red-500" title="Échoués">
                  <i className="bi bi-x-circle mr-1"></i>{row.failedCount}
                </span>
              )}
            </div>
          ) : row.status === 'sending' ? (
            <span className="text-blue-500">
              <i className="bi bi-hourglass-split mr-1"></i>
              {row.recipientsCount} destinataires
            </span>
          ) : (
            <span className="text-gray-400">—</span>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      hideOnMobile: true,
      render: (_, row) => (
        <div className="text-sm text-gray-500">
          {row.sentAt ? (
            <>
              <p>Envoyée le</p>
              <p className="font-medium">{new Date(row.sentAt).toLocaleDateString('fr-FR')}</p>
            </>
          ) : row.scheduledAt ? (
            <>
              <p>Programmée pour</p>
              <p className="font-medium">{new Date(row.scheduledAt).toLocaleDateString('fr-FR')}</p>
            </>
          ) : (
            <>
              <p>Créée le</p>
              <p className="font-medium">{new Date(row.createdAt).toLocaleDateString('fr-FR')}</p>
            </>
          )}
        </div>
      ),
    },
  ], []);

  // ==================== RENDER ====================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Newsletter</h1>
          <p className="text-gray-500 mt-1">
            Gérez vos abonnés et campagnes email
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4">
          <button
            onClick={() => setActiveTab('subscribers')}
            className={`pb-3 px-1 border-b-2 transition-colors ${
              activeTab === 'subscribers'
                ? 'border-secondary text-secondary font-medium'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <i className="bi bi-people mr-2"></i>
            Abonnés
            {subscriberStats && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 rounded-full">
                {subscriberStats.active}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('campaigns')}
            className={`pb-3 px-1 border-b-2 transition-colors ${
              activeTab === 'campaigns'
                ? 'border-secondary text-secondary font-medium'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <i className="bi bi-megaphone mr-2"></i>
            Campagnes
            {campaignStats && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 rounded-full">
                {campaignStats.total}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* ==================== SUBSCRIBERS TAB ==================== */}
      {activeTab === 'subscribers' && (
        <>
          {/* Actions */}
          <div className="flex flex-wrap gap-2 justify-end">
            <Button variant="outline" icon="bi-download" onClick={() => openExportModal('active')}>
              Exporter actifs
            </Button>
            <Button variant="outline" icon="bi-download" onClick={() => openExportModal()}>
              Exporter tout
            </Button>
            <Button variant="secondary" icon="bi-plus-lg" onClick={() => setShowAddModal(true)}>
              Ajouter un abonné
            </Button>
          </div>

          {/* Stats Cards */}
          {subscriberStats && (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <i className="bi bi-people text-blue-600"></i>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{subscriberStats.total}</p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                    <i className="bi bi-person-check text-green-600"></i>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{subscriberStats.active}</p>
                    <p className="text-xs text-gray-500">Actifs</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                    <i className="bi bi-person-dash text-gray-600"></i>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{subscriberStats.unsubscribed}</p>
                    <p className="text-xs text-gray-500">Désabonnés</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                    <i className="bi bi-graph-up-arrow text-purple-600"></i>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{subscriberStats.thisMonth}</p>
                    <p className="text-xs text-gray-500">Ce mois</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex gap-2">
              {[
                { key: 'all', label: 'Tous' },
                { key: 'active', label: 'Actifs' },
                { key: 'unsubscribed', label: 'Désabonnés' },
              ].map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => setStatusFilter(filter.key)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    statusFilter === filter.key
                      ? 'bg-secondary text-white'
                      : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <div className="flex-1 w-full sm:w-auto">
              <div className="relative">
                <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher par email ou nom..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Subscribers Table */}
          <DataTable
            data={subscribers}
            columns={subscriberColumns}
            keyField="id"
            loading={subscriberLoading}
            emptyMessage="Aucun abonné"
            pagination={{
              currentPage: subscriberPagination.page,
              totalPages: subscriberPagination.totalPages,
              totalItems: subscriberPagination.total,
              itemsPerPage: subscriberPagination.pageSize,
            }}
            onPageChange={(page) => setSubscriberPagination(prev => ({ ...prev, page }))}
            actions={(row) => (
              <div className="flex items-center gap-1">
                <a
                  href={`mailto:${row.email}`}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  title="Envoyer un email"
                >
                  <i className="bi bi-envelope text-gray-500"></i>
                </a>
                <button
                  onClick={() => handleDeleteSubscriber(row)}
                  disabled={actionLoading === row.id}
                  className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  title="Supprimer"
                >
                  {actionLoading === row.id ? (
                    <span className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin inline-block"></span>
                  ) : (
                    <i className="bi bi-trash text-red-500"></i>
                  )}
                </button>
              </div>
            )}
          />
        </>
      )}

      {/* ==================== CAMPAIGNS TAB ==================== */}
      {activeTab === 'campaigns' && (
        <>
          {/* Actions */}
          <div className="flex flex-wrap gap-2 justify-end">
            <Button variant="secondary" icon="bi-plus-lg" onClick={() => openCampaignModal()}>
              Nouvelle campagne
            </Button>
          </div>

          {/* Stats Cards */}
          {campaignStats && (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <i className="bi bi-megaphone text-blue-600"></i>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{campaignStats.total}</p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                    <i className="bi bi-file-earmark text-gray-600"></i>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{campaignStats.draft}</p>
                    <p className="text-xs text-gray-500">Brouillons</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                    <i className="bi bi-check-circle text-green-600"></i>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{campaignStats.sent}</p>
                    <p className="text-xs text-gray-500">Envoyées</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                    <i className="bi bi-send text-purple-600"></i>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{campaignStats.totalSent}</p>
                    <p className="text-xs text-gray-500">Emails envoyés</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="flex gap-2">
            {[
              { key: 'all', label: 'Toutes' },
              { key: 'draft', label: 'Brouillons' },
              { key: 'scheduled', label: 'Programmées' },
              { key: 'sent', label: 'Envoyées' },
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setCampaignStatusFilter(filter.key)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  campaignStatusFilter === filter.key
                    ? 'bg-secondary text-white'
                    : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Campaigns Table */}
          <DataTable
            data={campaigns}
            columns={campaignColumns}
            keyField="id"
            loading={campaignLoading}
            emptyMessage="Aucune campagne"
            pagination={{
              currentPage: campaignPagination.page,
              totalPages: campaignPagination.totalPages,
              totalItems: campaignPagination.total,
              itemsPerPage: campaignPagination.pageSize,
            }}
            onPageChange={(page) => setCampaignPagination(prev => ({ ...prev, page }))}
            actions={(row) => (
              <div className="flex items-center gap-1">
                {/* Edit - only for draft/scheduled */}
                {(row.status === 'draft' || row.status === 'scheduled') && (
                  <button
                    onClick={() => openCampaignModal(row)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    title="Modifier"
                  >
                    <i className="bi bi-pencil text-gray-500"></i>
                  </button>
                )}
                
                {/* Test email - only for draft/scheduled */}
                {(row.status === 'draft' || row.status === 'scheduled') && (
                  <button
                    onClick={() => {
                      setSelectedCampaign(row);
                      setShowTestModal(true);
                    }}
                    className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors hidden sm:block"
                    title="Envoyer un test"
                  >
                    <i className="bi bi-envelope-check text-blue-500"></i>
                  </button>
                )}
                
                {/* Send - only for draft/scheduled */}
                {(row.status === 'draft' || row.status === 'scheduled') && (
                  <button
                    onClick={() => openSendModal(row)}
                    className="p-2 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors hidden sm:block"
                    title="Envoyer maintenant"
                  >
                    <i className="bi bi-send text-green-500"></i>
                  </button>
                )}
                
                {/* Duplicate */}
                <button
                  onClick={() => handleDuplicateCampaign(row)}
                  disabled={actionLoading === row.id}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hidden sm:block"
                  title="Dupliquer"
                >
                  <i className="bi bi-copy text-gray-500"></i>
                </button>
                
                {/* Delete - not for sending */}
                {row.status !== 'sending' && (
                  <button
                    onClick={() => handleDeleteCampaign(row)}
                    disabled={actionLoading === row.id}
                    className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Supprimer"
                  >
                    <i className="bi bi-trash text-red-500"></i>
                  </button>
                )}
              </div>
            )}
          />
        </>
      )}

      {/* ==================== MODALS ==================== */}

      {/* Export Modal */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title={`Exporter les abonnés ${exportStatus === 'active' ? 'actifs' : exportStatus === 'unsubscribed' ? 'désabonnés' : ''}`}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Choisissez le format d'export pour la liste des abonnés
            {exportStatus === 'active' && ' actifs'}
            {exportStatus === 'unsubscribed' && ' désabonnés'}
            {!exportStatus && ' (tous)'}.
          </p>

          <div className="grid gap-3">
            {/* CSV Option */}
            <button
              onClick={() => handleExport('csv')}
              disabled={exporting}
              className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left disabled:opacity-50"
            >
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                <i className="bi bi-filetype-csv text-2xl text-green-600"></i>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">CSV</p>
                <p className="text-xs text-gray-500">Format tableur universel, compatible Excel et Google Sheets</p>
              </div>
              {exporting && <span className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></span>}
            </button>

            {/* Excel Option */}
            <button
              onClick={() => handleExport('excel')}
              disabled={exporting}
              className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left disabled:opacity-50"
            >
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                <i className="bi bi-file-earmark-excel text-2xl text-emerald-600"></i>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">Excel</p>
                <p className="text-xs text-gray-500">Format Microsoft Excel avec mise en forme</p>
              </div>
              {exporting && <span className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>}
            </button>

            {/* PDF Option */}
            <button
              onClick={() => handleExport('pdf')}
              disabled={exporting}
              className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left disabled:opacity-50"
            >
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                <i className="bi bi-file-earmark-pdf text-2xl text-red-600"></i>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">PDF</p>
                <p className="text-xs text-gray-500">Document formaté prêt à imprimer</p>
              </div>
              {exporting && <span className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></span>}
            </button>
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-sm text-blue-700 dark:text-blue-400">
            <i className="bi bi-info-circle mr-2"></i>
            Le fichier PDF s'ouvrira dans votre navigateur pour impression.
          </div>
        </div>
      </Modal>

      {/* Add Subscriber Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setNewEmail('');
          setNewName('');
          setFormErrors({});
        }}
        title="Ajouter un abonné"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>
              Annuler
            </Button>
            <Button variant="secondary" onClick={handleAddSubscriber} loading={saving}>
              Ajouter
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => {
                setNewEmail(e.target.value);
                if (formErrors.email) setFormErrors({});
              }}
              placeholder="email@example.com"
              className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 ${
                formErrors.email ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
            />
            {formErrors.email && <p className="mt-1 text-sm text-red-500">{formErrors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nom (optionnel)
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nom complet"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-sm text-blue-700 dark:text-blue-400">
            <i className="bi bi-info-circle mr-2"></i>
            Un email de bienvenue sera automatiquement envoyé à l'abonné.
          </div>
        </div>
      </Modal>

      {/* Campaign Editor Modal */}
      <Modal
        isOpen={showCampaignModal}
        onClose={() => setShowCampaignModal(false)}
        title={selectedCampaign ? 'Modifier la campagne' : 'Nouvelle campagne'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCampaignModal(false)}>
              Annuler
            </Button>
            <Button variant="secondary" onClick={handleSaveCampaign} loading={saving}>
              {selectedCampaign ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sujet <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={campaignForm.subject}
              onChange={(e) => setCampaignForm(prev => ({ ...prev, subject: e.target.value }))}
              placeholder="Sujet de l'email"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>

          {/* Preview Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Texte d'aperçu (optionnel)
            </label>
            <input
              type="text"
              value={campaignForm.previewText}
              onChange={(e) => setCampaignForm(prev => ({ ...prev, previewText: e.target.value }))}
              placeholder="Texte visible dans la boîte de réception"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
            <p className="mt-1 text-xs text-gray-500">
              Ce texte apparaît après le sujet dans la plupart des clients email.
            </p>
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contenu <span className="text-red-500">*</span>
            </label>
            <RichTextEditor
              value={campaignForm.content}
              onChange={(value) => setCampaignForm(prev => ({ ...prev, content: value }))}
              placeholder="Rédigez votre newsletter..."
              minHeight="300px"
            />
            <p className="mt-2 text-xs text-gray-500">
              <i className="bi bi-lightbulb mr-1"></i>
              Utilisez <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">{'{{name}}'}</code> pour personnaliser avec le nom de l'abonné.
            </p>
          </div>

          {/* Schedule (optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Programmer l'envoi (optionnel)
            </label>
            <input
              type="datetime-local"
              value={campaignForm.scheduledAt}
              onChange={(e) => setCampaignForm(prev => ({ ...prev, scheduledAt: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
            <p className="mt-1 text-xs text-gray-500">
              Laissez vide pour enregistrer comme brouillon.
            </p>
          </div>
        </div>
      </Modal>

      {/* Test Email Modal */}
      <Modal
        isOpen={showTestModal}
        onClose={() => {
          setShowTestModal(false);
          setTestEmail('');
        }}
        title="Envoyer un email de test"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowTestModal(false)}>
              Annuler
            </Button>
            <Button variant="secondary" onClick={handleSendTest} loading={saving}>
              Envoyer le test
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Envoyez un aperçu de la campagne "<strong>{selectedCampaign?.subject}</strong>" à une adresse email de test.
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email de test
            </label>
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="votre@email.com"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>
          <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl text-sm text-yellow-700 dark:text-yellow-400">
            <i className="bi bi-exclamation-triangle mr-2"></i>
            L'email de test aura le préfixe [TEST] dans le sujet.
          </div>
        </div>
      </Modal>

      {/* Send Campaign Modal */}
      <Modal
        isOpen={showSendModal}
        onClose={() => {
          setShowSendModal(false);
          setSelectedRecipientIds([]);
          setSendToAll(true);
          setRecipientSearch('');
        }}
        title="Envoyer la campagne"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowSendModal(false)}>
              Annuler
            </Button>
            <Button 
              variant="primary" 
              onClick={handleSendCampaign} 
              loading={saving}
              disabled={!sendToAll && selectedRecipientIds.length === 0}
            >
              <i className="bi bi-send mr-2"></i>
              Envoyer ({sendToAll ? availableRecipients.length : selectedRecipientIds.length} destinataire{(sendToAll ? availableRecipients.length : selectedRecipientIds.length) > 1 ? 's' : ''})
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {/* Campaign info */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <h4 className="font-medium text-gray-900 dark:text-white mb-1">
              {selectedCampaign?.subject}
            </h4>
            {selectedCampaign?.previewText && (
              <p className="text-sm text-gray-500">{selectedCampaign.previewText}</p>
            )}
          </div>

          {/* Send options */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Destinataires
            </label>
            
            {/* Send to all toggle */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSendToAll(true)}
                className={`flex-1 p-3 rounded-xl border-2 transition-colors ${
                  sendToAll
                    ? 'border-secondary bg-secondary/5'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    sendToAll ? 'border-secondary bg-secondary' : 'border-gray-300'
                  }`}>
                    {sendToAll && <i className="bi bi-check text-white text-xs"></i>}
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900 dark:text-white">Tous les abonnés actifs</p>
                    <p className="text-xs text-gray-500">{availableRecipients.length} destinataire{availableRecipients.length > 1 ? 's' : ''}</p>
                  </div>
                </div>
              </button>
              
              <button
                onClick={() => setSendToAll(false)}
                className={`flex-1 p-3 rounded-xl border-2 transition-colors ${
                  !sendToAll
                    ? 'border-secondary bg-secondary/5'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    !sendToAll ? 'border-secondary bg-secondary' : 'border-gray-300'
                  }`}>
                    {!sendToAll && <i className="bi bi-check text-white text-xs"></i>}
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900 dark:text-white">Sélection personnalisée</p>
                    <p className="text-xs text-gray-500">Choisir les destinataires</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Recipient selection (only when not sending to all) */}
          {!sendToAll && (
            <div className="space-y-3">
              {/* Search */}
              <div className="relative">
                <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type="text"
                  value={recipientSearch}
                  onChange={(e) => setRecipientSearch(e.target.value)}
                  placeholder="Rechercher par email ou nom..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
                />
              </div>

              {/* Select all / Deselect all */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  {selectedRecipientIds.length} sélectionné{selectedRecipientIds.length > 1 ? 's' : ''} sur {filteredRecipients.length}
                </span>
                <button
                  onClick={toggleSelectAllRecipients}
                  className="text-sm text-secondary hover:underline"
                >
                  {selectedRecipientIds.length === filteredRecipients.length ? 'Tout désélectionner' : 'Tout sélectionner'}
                </button>
              </div>

              {/* Recipients list */}
              <div className="max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-xl">
                {recipientsLoading ? (
                  <div className="p-8 text-center">
                    <span className="w-6 h-6 border-2 border-secondary border-t-transparent rounded-full animate-spin inline-block"></span>
                    <p className="mt-2 text-sm text-gray-500">Chargement des destinataires...</p>
                  </div>
                ) : filteredRecipients.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <i className="bi bi-inbox text-3xl mb-2"></i>
                    <p>Aucun destinataire trouvé</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredRecipients.map((recipient) => (
                      <label
                        key={recipient.id}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedRecipientIds.includes(recipient.id)}
                          onChange={() => toggleRecipientSelection(recipient.id)}
                          className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {recipient.email}
                          </p>
                          {recipient.name && (
                            <p className="text-xs text-gray-500 truncate">{recipient.name}</p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Warning */}
          <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl text-sm text-yellow-700 dark:text-yellow-400">
            <i className="bi bi-exclamation-triangle mr-2"></i>
            Une fois envoyée, cette action ne peut pas être annulée.
          </div>
        </div>
      </Modal>

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default NewsletterPage;
