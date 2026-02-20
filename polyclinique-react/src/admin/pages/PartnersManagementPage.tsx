import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast, useConfirm } from '../../components/common';
import { DataTable, Badge, Button, Modal, DetailModal } from '../components/ui';
import { CloudinaryImageUpload } from '../components/ui';
import { TableColumn } from '../../types/admin';
import {
  Partner,
  PartnershipApplication,
  PartnerCategory,
  PartnershipTier,
  PartnershipApplicationStatus,
  AdminPartnerStats,
  AdminPartnershipRequestStats,
  CreatePartnerDto,
  RejectionReason,
  rejectionReasonLabels,
  ActivatePartnerDto,
} from '../../types/partner';
import { adminPartnerService } from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';
import { DetailSection } from '../components/ui/DetailModal';

/**
 * Partners Management Page
 * Full CRUD for managing partners and partnership requests
 */

// Category labels in French
const categoryLabels: Record<PartnerCategory, string> = {
  healthcare: 'Santé',
  insurance: 'Assurance',
  pharmaceutical: 'Pharmaceutique',
  equipment: 'Équipements',
  ngo: 'ONG',
  academic: 'Académique',
  government: 'Gouvernement',
  corporate: 'Entreprise',
  other: 'Autre',
};

// Tier labels with icons
const tierLabels: Record<PartnershipTier, { label: string; color: 'secondary' | 'warning' | 'default' | 'info' }> = {
  platinum: { label: '💎 Platine', color: 'secondary' },
  gold: { label: '🥇 Or', color: 'warning' },
  silver: { label: '🥈 Argent', color: 'default' },
  bronze: { label: '🥉 Bronze', color: 'info' },
};

// Application status config
const applicationStatusConfig: Record<PartnershipApplicationStatus, { label: string; variant: 'warning' | 'info' | 'success' | 'danger' }> = {
  pending: { label: 'En attente', variant: 'warning' },
  under_review: { label: 'En révision', variant: 'info' },
  approved: { label: 'Approuvé', variant: 'success' },
  rejected: { label: 'Rejeté', variant: 'danger' },
};

const PartnersManagementPage = () => {
  // Tab state
  const [activeTab, setActiveTab] = useState<'partners' | 'requests'>('partners');

  // Partner data state
  const [partners, setPartners] = useState<Partner[]>([]);
  const [partnerStats, setPartnerStats] = useState<AdminPartnerStats | null>(null);

  // Request data state
  const [requests, setRequests] = useState<PartnershipApplication[]>([]);
  const [requestStats, setRequestStats] = useState<AdminPartnershipRequestStats | null>(null);

  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRequestDetailModal, setShowRequestDetailModal] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<PartnershipApplication | null>(null);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [rejectionData, setRejectionData] = useState<{
    reason: RejectionReason;
    feedback: string;
    notes: string;
  }>({
    reason: 'scope_mismatch',
    feedback: '',
    notes: '',
  });

  // Activation modal state
  const [showActivationModal, setShowActivationModal] = useState(false);
  const [activationData, setActivationData] = useState<ActivatePartnerDto>({
    logo: '',
    tier: 'bronze',
    descriptionEn: '',
    partnerSince: new Date().toISOString().split('T')[0],
    benefits: [],
    featured: false,
  });

  // Filter state for partners
  const [categoryFilter, setCategoryFilter] = useState<PartnerCategory | 'all'>('all');
  const [tierFilter, setTierFilter] = useState<PartnershipTier | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter state for requests
  const [requestStatusFilter, setRequestStatusFilter] = useState<PartnershipApplicationStatus | 'all'>('all');

  // Pagination
  const [partnerPagination, setPartnerPagination] = useState({ page: 1, pageSize: 20, total: 0, totalPages: 0 });
  const [requestPagination, setRequestPagination] = useState({ page: 1, pageSize: 20, total: 0, totalPages: 0 });

  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // Form state
  const [formData, setFormData] = useState<Partial<CreatePartnerDto>>({
    name: '',
    logo: '',
    website: '',
    category: 'corporate',
    tier: 'silver',
    descriptionFr: '',
    descriptionEn: '',
    partnerSince: new Date().toISOString().split('T')[0],
    featured: false,
    isActive: true,
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    benefits: [],
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Fetch partners
  const fetchPartners = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminPartnerService.getAll({
        page: partnerPagination.page,
        pageSize: partnerPagination.pageSize,
        search: searchQuery || undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        tier: tierFilter !== 'all' ? tierFilter : undefined,
        isActive: statusFilter !== 'all' ? statusFilter === 'active' : undefined,
      });
      setPartners(response.items || []);
      setPartnerPagination(prev => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (error) {
      handleError(error);
      setPartners([]);
    } finally {
      setLoading(false);
    }
  }, [partnerPagination.page, partnerPagination.pageSize, searchQuery, categoryFilter, tierFilter, statusFilter, handleError]);

  // Fetch partner stats
  const fetchPartnerStats = useCallback(async () => {
    try {
      const stats = await adminPartnerService.getStats();
      setPartnerStats(stats);
    } catch (error) {
      console.error('Failed to load partner stats:', error);
    }
  }, []);

  // Fetch requests
  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminPartnerService.getRequests({
        page: requestPagination.page,
        pageSize: requestPagination.pageSize,
        status: requestStatusFilter !== 'all' ? requestStatusFilter : undefined,
      });
      setRequests(response.items || []);
      setRequestPagination(prev => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (error) {
      handleError(error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [requestPagination.page, requestPagination.pageSize, requestStatusFilter, handleError]);

  // Fetch request stats
  const fetchRequestStats = useCallback(async () => {
    try {
      const stats = await adminPartnerService.getRequestStats();
      setRequestStats(stats);
    } catch (error) {
      console.error('Failed to load request stats:', error);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchPartnerStats();
    fetchRequestStats();
  }, [fetchPartnerStats, fetchRequestStats]);

  // Fetch data when tab changes
  useEffect(() => {
    if (activeTab === 'partners') {
      fetchPartners();
    } else {
      fetchRequests();
    }
  }, [activeTab, fetchPartners, fetchRequests]);

  // Reset page when filters change
  useEffect(() => {
    setPartnerPagination(prev => ({ ...prev, page: 1 }));
  }, [categoryFilter, tierFilter, statusFilter, searchQuery]);

  useEffect(() => {
    setRequestPagination(prev => ({ ...prev, page: 1 }));
  }, [requestStatusFilter]);

  // Partner table columns
  const partnerColumns: TableColumn<Partner>[] = useMemo(() => [
    {
      key: 'name',
      label: 'Partenaire',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
            {row.logo ? (
              <img src={row.logo} alt="" className="w-10 h-10 object-contain" />
            ) : (
              <i className="bi bi-building text-gray-400 text-xl"></i>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-gray-900 dark:text-white truncate">{row.name}</p>
              {row.featured && <i className="bi bi-star-fill text-yellow-500 text-xs flex-shrink-0"></i>}
            </div>
            <p className="text-xs text-gray-500">{categoryLabels[row.category] || row.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'tier',
      label: 'Niveau',
      sortable: true,
      hideOnMobile: true,
      render: (_, row) => {
        const config = tierLabels[row.tier] || { label: row.tier, color: 'default' as const };
        return <Badge variant={config.color}>{config.label}</Badge>;
      },
    },
    {
      key: 'partnerSince',
      label: 'Depuis',
      sortable: true,
      hideOnMobile: true,
      render: (value) => (
        <span className="text-sm text-gray-500">
          {value ? new Date(value as string).getFullYear() : '-'}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (_, row) => (
        <Badge variant={row.isActive ? 'success' : 'default'} dot>
          {row.isActive ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
  ], []);

  // Request table columns
  const requestColumns: TableColumn<PartnershipApplication>[] = useMemo(() => [
    {
      key: 'organizationName',
      label: 'Organisation',
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{row.organizationName}</p>
          <p className="text-xs text-gray-500">{categoryLabels[row.category] || row.category}</p>
        </div>
      ),
    },
    {
      key: 'contactPerson',
      label: 'Contact',
      hideOnMobile: true,
      render: (_, row) => (
        <div>
          <p className="font-medium">{row.contactPerson}</p>
          <p className="text-xs text-gray-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      sortable: true,
      hideOnMobile: true,
      render: (value) => (
        <span className="text-sm text-gray-500">
          {value ? new Date(value as string).toLocaleDateString('fr-FR') : '-'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (_, row) => {
        const config = applicationStatusConfig[row.status] || { label: row.status, variant: 'default' as const };
        return <Badge variant={config.variant} dot>{config.label}</Badge>;
      },
    },
  ], []);

  // Form validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      errors.name = 'Le nom est requis';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Modal handlers
  const openCreateModal = () => {
    setEditingPartner(null);
    setFormData({
      name: '',
      logo: '',
      website: '',
      category: 'corporate',
      tier: 'silver',
      descriptionFr: '',
      descriptionEn: '',
      partnerSince: new Date().toISOString().split('T')[0],
      featured: false,
      isActive: true,
      contactName: '',
      contactEmail: '',
      contactPhone: '',
      benefits: [],
    });
    setFormErrors({});
    setShowPartnerModal(true);
  };

  const openEditModal = (partner: Partner) => {
    setEditingPartner(partner);
    setFormData({
      name: partner.name,
      logo: partner.logo,
      website: partner.website,
      category: partner.category,
      tier: partner.tier,
      descriptionFr: partner.descriptionFr,
      descriptionEn: partner.descriptionEn,
      partnerSince: partner.partnerSince?.split('T')[0],
      featured: partner.featured,
      isActive: partner.isActive,
      contactName: partner.contactName,
      contactEmail: partner.contactEmail,
      contactPhone: partner.contactPhone,
      benefits: partner.benefits || [],
    });
    setFormErrors({});
    setShowPartnerModal(true);
  };

  const openDetailModal = (partner: Partner) => {
    setSelectedPartner(partner);
    setShowDetailModal(true);
  };

  const openRequestDetailModal = (request: PartnershipApplication) => {
    setSelectedRequest(request);
    setShowRequestDetailModal(true);
  };

  // CRUD handlers
  const handleSave = async () => {
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs du formulaire');
      return;
    }

    setSaving(true);
    try {
      const dataToSave: CreatePartnerDto = {
        name: formData.name || '',
        logo: formData.logo,
        website: formData.website,
        category: formData.category || 'corporate',
        tier: formData.tier || 'silver',
        descriptionFr: formData.descriptionFr,
        descriptionEn: formData.descriptionEn,
        partnerSince: formData.partnerSince,
        featured: formData.featured,
        isActive: formData.isActive,
        contactName: formData.contactName,
        contactEmail: formData.contactEmail,
        contactPhone: formData.contactPhone,
        benefits: formData.benefits,
      };

      if (editingPartner) {
        await adminPartnerService.update(editingPartner.id, dataToSave);
        toast.success('Partenaire mis à jour avec succès');
      } else {
        await adminPartnerService.create(dataToSave);
        toast.success('Partenaire créé avec succès');
      }

      setShowPartnerModal(false);
      fetchPartners();
      fetchPartnerStats();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Supprimer le partenaire',
      message: 'Êtes-vous sûr de vouloir supprimer ce partenaire? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });

    if (confirmed) {
      try {
        await adminPartnerService.delete(id);
        toast.success('Partenaire supprimé avec succès');
        fetchPartners();
        fetchPartnerStats();
      } catch (error) {
        handleError(error);
      }
    }
  };

  const handleToggleActive = async (partner: Partner) => {
    setActionLoading(partner.id);
    try {
      await adminPartnerService.toggleActive(partner.id);
      toast.success(partner.isActive ? 'Partenaire désactivé' : 'Partenaire activé');
      fetchPartners();
      fetchPartnerStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleFeatured = async (partner: Partner) => {
    setActionLoading(partner.id);
    try {
      await adminPartnerService.toggleFeatured(partner.id);
      toast.success(partner.featured ? 'Retiré de la une' : 'Mis à la une');
      fetchPartners();
      fetchPartnerStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveRequest = async (request: PartnershipApplication) => {
    const confirmed = await confirm({
      title: 'Approuver la demande',
      message: `Voulez-vous approuver la demande de partenariat de "${request.organizationName}"?`,
      confirmLabel: 'Approuver',
      variant: 'success',
    });

    if (confirmed) {
      setActionLoading(request.id);
      try {
        await adminPartnerService.approveRequest(request.id);
        toast.success('Demande approuvée');
        fetchRequests();
        fetchRequestStats();
        setShowRequestDetailModal(false);
        // Refresh sidebar counts
        window.dispatchEvent(new CustomEvent('admin:refresh-counts'));
      } catch (error) {
        handleError(error);
      } finally {
        setActionLoading(null);
      }
    }
  };

  const openRejectionModal = (request: PartnershipApplication) => {
    setSelectedRequest(request);
    setRejectionData({
      reason: 'scope_mismatch',
      feedback: '',
      notes: '',
    });
    setShowRejectionModal(true);
  };

  const handleRejectRequest = async (request: PartnershipApplication) => {
    // Open the rejection modal instead of simple confirm
    openRejectionModal(request);
  };

  const handleConfirmRejection = async () => {
    if (!selectedRequest) return;

    setActionLoading(selectedRequest.id);
    try {
      await adminPartnerService.rejectRequest(
        selectedRequest.id,
        rejectionData.notes,
        rejectionData.reason,
        rejectionData.feedback
      );
      toast.success('Demande rejetée. Un email a été envoyé au demandeur.');
      setShowRejectionModal(false);
      setShowRequestDetailModal(false);
      fetchRequests();
      fetchRequestStats();
      // Refresh sidebar counts
      window.dispatchEvent(new CustomEvent('admin:refresh-counts'));
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  // Open activation modal for approved requests
  const openActivationModal = (request: PartnershipApplication) => {
    setSelectedRequest(request);
    setActivationData({
      logo: '',
      tier: 'bronze',
      descriptionEn: '',
      partnerSince: new Date().toISOString().split('T')[0],
      benefits: [],
      featured: false,
    });
    setShowActivationModal(true);
  };

  // Handle partner activation
  const handleActivatePartner = async () => {
    if (!selectedRequest) return;

    setActionLoading(selectedRequest.id);
    try {
      const result = await adminPartnerService.activateRequest(selectedRequest.id, activationData);
      toast.success(`Partenaire "${result.partner.name}" activé avec succès!`);
      setShowActivationModal(false);
      setShowRequestDetailModal(false);
      fetchRequests();
      fetchRequestStats();
      fetchPartners();
      fetchPartnerStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  // Build detail sections for partner
  const buildPartnerDetailSections = (partner: Partner): DetailSection[] => {
    return [
      {
        title: 'Informations Générales',
        icon: 'bi-info-circle',
        fields: [
          { label: 'Nom', value: partner.name, fullWidth: true },
          { label: 'Catégorie', value: categoryLabels[partner.category] || partner.category },
          { label: 'Niveau', value: tierLabels[partner.tier]?.label || partner.tier },
          { label: 'Site web', value: partner.website, type: 'link' },
          { label: 'Partenaire depuis', value: partner.partnerSince ? new Date(partner.partnerSince).toLocaleDateString('fr-FR') : undefined },
        ],
      },
      {
        title: 'Description',
        icon: 'bi-text-paragraph',
        fields: [
          { label: 'Description (FR)', value: partner.descriptionFr, fullWidth: true },
          { label: 'Description (EN)', value: partner.descriptionEn, fullWidth: true },
        ],
      },
      {
        title: 'Contact',
        icon: 'bi-person',
        fields: [
          { label: 'Nom du contact', value: partner.contactName },
          { label: 'Email', value: partner.contactEmail, type: 'email' },
          { label: 'Téléphone', value: partner.contactPhone },
        ],
      },
      {
        title: 'Statut',
        icon: 'bi-toggle-on',
        fields: [
          { label: 'Actif', value: partner.isActive ? 'Oui' : 'Non' },
          { label: 'Mis en avant', value: partner.featured ? 'Oui' : 'Non' },
        ],
      },
    ];
  };

  // Build detail sections for request
  const buildRequestDetailSections = (request: PartnershipApplication): DetailSection[] => {
    const organizationSizeLabels: Record<string, string> = {
      '1-10': '1-10 employés',
      '11-50': '11-50 employés',
      '51-200': '51-200 employés',
      '200+': 'Plus de 200 employés',
    };

    const contactMethodLabels: Record<string, string> = {
      email: 'Email',
      phone: 'Téléphone',
      both: 'Email et téléphone',
    };

    const sections: DetailSection[] = [
      {
        title: 'Référence',
        icon: 'bi-hash',
        fields: [
          { label: 'Numéro de référence', value: request.referenceNumber },
          { label: 'Date de soumission', value: request.createdAt ? new Date(request.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : undefined },
        ],
      },
      {
        title: 'Organisation',
        icon: 'bi-building',
        fields: [
          { label: 'Nom', value: request.organizationName, fullWidth: true },
          { label: 'Catégorie', value: categoryLabels[request.category] || request.category },
          { label: 'Taille', value: request.organizationSize ? organizationSizeLabels[request.organizationSize] || request.organizationSize : undefined },
          { label: 'Site web', value: request.website, type: 'link' },
          { label: 'Adresse', value: request.address },
          { label: 'Pays', value: request.country },
        ],
      },
      {
        title: 'Contact',
        icon: 'bi-person',
        fields: [
          { label: 'Personne de contact', value: request.contactPerson },
          { label: 'Fonction', value: request.position },
          { label: 'Email', value: request.email, type: 'email' },
          { label: 'Téléphone', value: request.phone },
          { label: 'Contact préféré', value: request.preferredContactMethod ? contactMethodLabels[request.preferredContactMethod] || request.preferredContactMethod : undefined },
        ],
      },
      {
        title: 'Demande de partenariat',
        icon: 'bi-handshake',
        fields: [
          { label: 'Description', value: request.description, fullWidth: true },
          { label: 'Objectifs du partenariat', value: request.partnershipGoals, fullWidth: true },
          { label: 'Collaborations précédentes', value: request.previousCollaborations, fullWidth: true },
          { label: 'Date de début souhaitée', value: request.expectedStartDate ? new Date(request.expectedStartDate).toLocaleDateString('fr-FR') : undefined },
        ],
      },
      {
        title: 'Statut',
        icon: 'bi-flag',
        fields: [
          { label: 'Statut', value: applicationStatusConfig[request.status]?.label || request.status },
          { label: 'Date de révision', value: request.reviewedAt ? new Date(request.reviewedAt).toLocaleDateString('fr-FR') : undefined },
          { label: 'Activé', value: request.partnerId ? 'Oui' : 'Non' },
          { label: 'Date d\'activation', value: request.activatedAt ? new Date(request.activatedAt).toLocaleDateString('fr-FR') : undefined },
        ],
      },
    ];

    // Add rejection details if rejected
    if (request.status === 'rejected' && (request.rejectionReason || request.rejectionFeedback)) {
      sections.push({
        title: 'Détails du rejet',
        icon: 'bi-x-circle',
        fields: [
          { label: 'Raison', value: request.rejectionReason ? rejectionReasonLabels[request.rejectionReason as RejectionReason] || request.rejectionReason : undefined },
          { label: 'Retour', value: request.rejectionFeedback, fullWidth: true },
          { label: 'Notes internes', value: request.notes, fullWidth: true },
        ],
      });
    } else if (request.notes) {
      sections[sections.length - 1].fields.push({ label: 'Notes', value: request.notes, fullWidth: true });
    }

    return sections;
  };

  const pendingCount = requestStats?.pending || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Partenaires</h1>
          <p className="text-gray-500 mt-1">Gérez les partenariats et les demandes</p>
        </div>
        {activeTab === 'partners' && (
          <Button icon="bi-plus-lg" variant="secondary" onClick={openCreateModal}>
            Ajouter un Partenaire
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      {activeTab === 'partners' && partnerStats && (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-building text-blue-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{partnerStats.total}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-check-circle text-green-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{partnerStats.active}</p>
                <p className="text-xs text-gray-500">Actifs</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-star text-yellow-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{partnerStats.featured}</p>
                <p className="text-xs text-gray-500">En vedette</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <i className="bi bi-pause-circle text-gray-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{partnerStats.inactive}</p>
                <p className="text-xs text-gray-500">Inactifs</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'requests' && requestStats && (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-inbox text-blue-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{requestStats.total}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-clock text-yellow-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{requestStats.pending}</p>
                <p className="text-xs text-gray-500">En attente</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-check-circle text-green-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{requestStats.approved}</p>
                <p className="text-xs text-gray-500">Approuvées</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-x-circle text-red-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{requestStats.rejected}</p>
                <p className="text-xs text-gray-500">Rejetées</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl w-full sm:w-fit">
        <button
          onClick={() => setActiveTab('partners')}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            activeTab === 'partners'
              ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Partenaires ({partnerStats?.total || 0})
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors relative ${
            activeTab === 'requests'
              ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Demandes
          {pendingCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      {/* Filters */}
      {activeTab === 'partners' && (
        <div className="flex flex-wrap gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as PartnerCategory | 'all')}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
          >
            <option value="all">Toutes les catégories</option>
            {Object.entries(categoryLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as PartnershipTier | 'all')}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
          >
            <option value="all">Tous les niveaux</option>
            {Object.entries(tierLabels).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actifs</option>
            <option value="inactive">Inactifs</option>
          </select>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="flex flex-wrap gap-3">
          <select
            value={requestStatusFilter}
            onChange={(e) => setRequestStatusFilter(e.target.value as PartnershipApplicationStatus | 'all')}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
          >
            <option value="all">Tous les statuts</option>
            {Object.entries(applicationStatusConfig).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      )}

      {/* Content */}
      {activeTab === 'partners' ? (
        <DataTable
          data={partners}
          columns={partnerColumns}
          keyField="id"
          loading={loading}
          searchPlaceholder="Rechercher un partenaire..."
          emptyMessage="Aucun partenaire trouvé"
          onRowClick={openDetailModal}
          pagination={{
            currentPage: partnerPagination.page,
            totalPages: partnerPagination.totalPages,
            totalItems: partnerPagination.total,
            itemsPerPage: partnerPagination.pageSize,
          }}
          onPageChange={(page) => setPartnerPagination(prev => ({ ...prev, page }))}
          actions={(row) => (
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => { e.stopPropagation(); handleToggleFeatured(row); }}
                disabled={actionLoading === row.id}
                className={`p-2 rounded-lg transition-colors hidden sm:block ${
                  row.featured
                    ? 'text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                    : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                title={row.featured ? 'Retirer de la une' : 'Mettre à la une'}
              >
                <i className={`bi ${row.featured ? 'bi-star-fill' : 'bi-star'}`}></i>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleToggleActive(row); }}
                disabled={actionLoading === row.id}
                className={`p-2 rounded-lg transition-colors hidden sm:block ${
                  row.isActive
                    ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'
                    : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                title={row.isActive ? 'Désactiver' : 'Activer'}
              >
                <i className={`bi ${row.isActive ? 'bi-toggle-on' : 'bi-toggle-off'}`}></i>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); openEditModal(row); }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                title="Modifier"
              >
                <i className="bi bi-pencil text-gray-500"></i>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}
                className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Supprimer"
              >
                <i className="bi bi-trash text-red-500"></i>
              </button>
            </div>
          )}
        />
      ) : (
        <DataTable
          data={requests}
          columns={requestColumns}
          keyField="id"
          loading={loading}
          searchPlaceholder="Rechercher une demande..."
          emptyMessage="Aucune demande de partenariat"
          onRowClick={openRequestDetailModal}
          pagination={{
            currentPage: requestPagination.page,
            totalPages: requestPagination.totalPages,
            totalItems: requestPagination.total,
            itemsPerPage: requestPagination.pageSize,
          }}
          onPageChange={(page) => setRequestPagination(prev => ({ ...prev, page }))}
          actions={(row) => (
            <div className="flex items-center gap-1">
              {row.status === 'pending' && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleApproveRequest(row); }}
                    disabled={actionLoading === row.id}
                    className="p-2 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                    title="Approuver"
                  >
                    <i className="bi bi-check-lg text-green-500"></i>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRejectRequest(row); }}
                    disabled={actionLoading === row.id}
                    className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Rejeter"
                  >
                    <i className="bi bi-x-lg text-red-500"></i>
                  </button>
                </>
              )}
              {row.status === 'approved' && !row.partnerId && (
                <button
                  onClick={(e) => { e.stopPropagation(); openActivationModal(row); }}
                  disabled={actionLoading === row.id}
                  className="p-2 hover:bg-secondary/10 rounded-lg transition-colors"
                  title="Activer le partenaire"
                >
                  <i className="bi bi-rocket-takeoff text-secondary"></i>
                </button>
              )}
              {row.partnerId && (
                <button
                  onClick={(e) => { e.stopPropagation(); /* Navigate to partner */ }}
                  className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  title="Voir le partenaire"
                >
                  <i className="bi bi-building-check text-blue-500"></i>
                </button>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); openRequestDetailModal(row); }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                title="Voir détails"
              >
                <i className="bi bi-eye text-gray-500"></i>
              </button>
            </div>
          )}
        />
      )}

      {/* Partner Create/Edit Modal */}
      <Modal
        isOpen={showPartnerModal}
        onClose={() => setShowPartnerModal(false)}
        title={editingPartner ? 'Modifier le Partenaire' : 'Nouveau Partenaire'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowPartnerModal(false)} disabled={saving}>
              Annuler
            </Button>
            <Button variant="secondary" onClick={handleSave} loading={saving} disabled={saving}>
              {editingPartner ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Name & Website */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom du partenaire *
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData(prev => ({ ...prev, name: value }));
                }}
                className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 ${
                  formErrors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Nom de l'organisation"
              />
              {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Site web
              </label>
              <input
                type="url"
                value={formData.website || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData(prev => ({ ...prev, website: value }));
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="https://..."
              />
            </div>
          </div>

          {/* Category & Tier */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Catégorie
              </label>
              <select
                value={formData.category || 'corporate'}
                onChange={(e) => {
                  const value = e.target.value as PartnerCategory;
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
                Niveau de partenariat
              </label>
              <select
                value={formData.tier || 'silver'}
                onChange={(e) => {
                  const value = e.target.value as PartnershipTier;
                  setFormData(prev => ({ ...prev, tier: value }));
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {Object.entries(tierLabels).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description FR */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description (Français)
            </label>
            <textarea
              rows={3}
              value={formData.descriptionFr || ''}
              onChange={(e) => {
                const value = e.target.value;
                setFormData(prev => ({ ...prev, descriptionFr: value }));
              }}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              placeholder="Description du partenariat..."
            />
          </div>

          {/* Description EN */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description (English)
            </label>
            <textarea
              rows={3}
              value={formData.descriptionEn || ''}
              onChange={(e) => {
                const value = e.target.value;
                setFormData(prev => ({ ...prev, descriptionEn: value }));
              }}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              placeholder="Partnership description..."
            />
          </div>

          {/* Partner Since & Logo */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Partenaire depuis
              </label>
              <input
                type="date"
                value={formData.partnerSince || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData(prev => ({ ...prev, partnerSince: value }));
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Logo
              </label>
              <CloudinaryImageUpload
                value={formData.logo}
                onChange={(url) => setFormData(prev => ({ ...prev, logo: url || '' }))}
                folder="partners"
                placeholder="Télécharger le logo"
              />
            </div>
          </div>

          {/* Contact Info */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-4">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Informations de contact</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Nom du contact</label>
                <input
                  type="text"
                  value={formData.contactName || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData(prev => ({ ...prev, contactName: value }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                  placeholder="Jean Dupont"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.contactEmail || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData(prev => ({ ...prev, contactEmail: value }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                  placeholder="contact@partner.com"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Téléphone</label>
                <input
                  type="tel"
                  value={formData.contactPhone || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData(prev => ({ ...prev, contactPhone: value }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                  placeholder="+257 XX XXX XXX"
                />
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured || false}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormData(prev => ({ ...prev, featured: checked }));
                }}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Mettre en avant</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive !== false}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormData(prev => ({ ...prev, isActive: checked }));
                }}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Actif</span>
            </label>
          </div>
        </div>
      </Modal>

      {/* Partner Detail Modal */}
      <DetailModal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Détails du Partenaire"
        sections={selectedPartner ? buildPartnerDetailSections(selectedPartner) : []}
        headerImage={selectedPartner?.logo}
        headerTitle={selectedPartner?.name}
        headerSubtitle={selectedPartner ? categoryLabels[selectedPartner.category] : undefined}
        footer={
          selectedPartner && (
            <>
              <Button variant="outline" onClick={() => setShowDetailModal(false)}>
                Fermer
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowDetailModal(false);
                  openEditModal(selectedPartner);
                }}
              >
                Modifier
              </Button>
            </>
          )
        }
      />

      {/* Request Detail Modal */}
      <DetailModal
        isOpen={showRequestDetailModal}
        onClose={() => setShowRequestDetailModal(false)}
        title="Demande de Partenariat"
        sections={selectedRequest ? buildRequestDetailSections(selectedRequest) : []}
        headerTitle={selectedRequest?.organizationName}
        headerSubtitle={selectedRequest ? categoryLabels[selectedRequest.category] : undefined}
        footer={
          selectedRequest && (
            <>
              <Button variant="outline" onClick={() => setShowRequestDetailModal(false)}>
                Fermer
              </Button>
              {selectedRequest.status === 'pending' && (
                <>
                  <Button
                    variant="danger"
                    onClick={() => handleRejectRequest(selectedRequest)}
                    loading={actionLoading === selectedRequest.id}
                  >
                    Rejeter
                  </Button>
                  <Button
                    variant="success"
                    onClick={() => handleApproveRequest(selectedRequest)}
                    loading={actionLoading === selectedRequest.id}
                  >
                    Approuver
                  </Button>
                </>
              )}
              {selectedRequest.status === 'approved' && !selectedRequest.partnerId && (
                <Button
                  variant="secondary"
                  icon="bi-rocket-takeoff"
                  onClick={() => openActivationModal(selectedRequest)}
                  loading={actionLoading === selectedRequest.id}
                >
                  Activer le partenaire
                </Button>
              )}
              {selectedRequest.partnerId && (
                <Button
                  variant="primary"
                  icon="bi-building-check"
                  onClick={() => {
                    setShowRequestDetailModal(false);
                    setActiveTab('partners');
                  }}
                >
                  Voir le partenaire
                </Button>
              )}
            </>
          )
        }
      />

      {/* Rejection Modal */}
      <Modal
        isOpen={showRejectionModal}
        onClose={() => setShowRejectionModal(false)}
        title="Rejeter la demande de partenariat"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowRejectionModal(false)} disabled={!!actionLoading}>
              Annuler
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmRejection}
              loading={!!actionLoading}
              disabled={!!actionLoading}
            >
              Confirmer le rejet
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {/* Request Info */}
          {selectedRequest && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <i className="bi bi-building text-gray-500 text-xl"></i>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedRequest.organizationName}</p>
                  <p className="text-sm text-gray-500">{selectedRequest.contactPerson} • {selectedRequest.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Rejection Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Raison du rejet <span className="text-red-500">*</span>
            </label>
            <select
              value={rejectionData.reason}
              onChange={(e) => setRejectionData(prev => ({ ...prev, reason: e.target.value as RejectionReason }))}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            >
              {Object.entries(rejectionReasonLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Cette raison sera incluse dans l'email envoyé au demandeur.
            </p>
          </div>

          {/* Feedback for Applicant */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Retour constructif pour le demandeur
              <span className="text-gray-400 font-normal ml-1">(optionnel mais recommandé)</span>
            </label>
            <textarea
              rows={4}
              value={rejectionData.feedback}
              onChange={(e) => setRejectionData(prev => ({ ...prev, feedback: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              placeholder="Fournissez un retour constructif qui aidera le demandeur à comprendre la décision et éventuellement améliorer une future demande..."
            />
            <p className="text-xs text-gray-500 mt-1">
              Ce message sera inclus dans l'email de notification.
            </p>
          </div>

          {/* Internal Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Notes internes
              <span className="text-gray-400 font-normal ml-1">(non visibles par le demandeur)</span>
            </label>
            <textarea
              rows={2}
              value={rejectionData.notes}
              onChange={(e) => setRejectionData(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              placeholder="Notes internes pour l'équipe..."
            />
          </div>

          {/* Email Preview */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <i className="bi bi-envelope text-amber-600 text-lg mt-0.5"></i>
              <div>
                <p className="font-medium text-amber-800 dark:text-amber-200">Notification par email</p>
                <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                  Un email professionnel sera automatiquement envoyé à <strong>{selectedRequest?.email}</strong> avec 
                  la raison du rejet et votre retour constructif (si fourni).
                </p>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Activation Modal */}
      <Modal
        isOpen={showActivationModal}
        onClose={() => setShowActivationModal(false)}
        title="Activer le partenaire"
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowActivationModal(false)} disabled={!!actionLoading}>
              Annuler
            </Button>
            <Button
              variant="secondary"
              icon="bi-rocket-takeoff"
              onClick={handleActivatePartner}
              loading={!!actionLoading}
              disabled={!!actionLoading}
            >
              Activer le partenaire
            </Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Pre-filled info from application */}
          {selectedRequest && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <i className="bi bi-info-circle"></i>
                Informations pré-remplies depuis la demande
              </div>
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Organisation:</span>
                  <span className="ml-2 font-medium text-gray-900 dark:text-white">{selectedRequest.organizationName}</span>
                </div>
                <div>
                  <span className="text-gray-500">Catégorie:</span>
                  <span className="ml-2 font-medium text-gray-900 dark:text-white">{categoryLabels[selectedRequest.category]}</span>
                </div>
                <div>
                  <span className="text-gray-500">Contact:</span>
                  <span className="ml-2 font-medium text-gray-900 dark:text-white">{selectedRequest.contactPerson}</span>
                </div>
                <div>
                  <span className="text-gray-500">Email:</span>
                  <span className="ml-2 font-medium text-gray-900 dark:text-white">{selectedRequest.email}</span>
                </div>
                {selectedRequest.website && (
                  <div className="md:col-span-2">
                    <span className="text-gray-500">Site web:</span>
                    <a href={selectedRequest.website} target="_blank" rel="noopener noreferrer" className="ml-2 text-secondary hover:underline">
                      {selectedRequest.website}
                    </a>
                  </div>
                )}
              </div>
              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-gray-500 text-sm">Description (FR):</span>
                <p className="mt-1 text-sm text-gray-700 dark:text-gray-300 line-clamp-3">{selectedRequest.description}</p>
              </div>
            </div>
          )}

          {/* Admin completes these fields */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
              <i className="bi bi-pencil-square"></i>
              Complétez le profil du partenaire
            </p>

            {/* Logo Upload */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Logo du partenaire
              </label>
              <CloudinaryImageUpload
                value={activationData.logo}
                onChange={(url) => setActivationData(prev => ({ ...prev, logo: url || '' }))}
                folder="partners"
                placeholder="Télécharger le logo"
              />
            </div>

            {/* Tier & Partner Since */}
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Niveau de partenariat
                </label>
                <select
                  value={activationData.tier || 'bronze'}
                  onChange={(e) => setActivationData(prev => ({ ...prev, tier: e.target.value as PartnershipTier }))}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                >
                  {Object.entries(tierLabels).map(([key, { label }]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Partenaire depuis
                </label>
                <input
                  type="date"
                  value={activationData.partnerSince || ''}
                  onChange={(e) => setActivationData(prev => ({ ...prev, partnerSince: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                />
              </div>
            </div>

            {/* Description EN */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description (English)
                <span className="text-gray-400 font-normal ml-1">(optionnel)</span>
              </label>
              <textarea
                rows={3}
                value={activationData.descriptionEn || ''}
                onChange={(e) => setActivationData(prev => ({ ...prev, descriptionEn: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="English description of the partnership..."
              />
            </div>

            {/* Featured checkbox */}
            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activationData.featured || false}
                  onChange={(e) => setActivationData(prev => ({ ...prev, featured: e.target.checked }))}
                  className="w-4 h-4 rounded text-secondary focus:ring-secondary"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Mettre en avant sur le site</span>
              </label>
            </div>
          </div>

          {/* Info box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <i className="bi bi-lightbulb text-blue-600 text-lg mt-0.5"></i>
              <div>
                <p className="font-medium text-blue-800 dark:text-blue-200">Que se passe-t-il ensuite?</p>
                <ul className="text-sm text-blue-700 dark:text-blue-300 mt-2 space-y-1">
                  <li>• Un nouveau partenaire sera créé avec les informations ci-dessus</li>
                  <li>• Le partenaire apparaîtra sur la page publique des partenaires</li>
                  <li>• La demande sera marquée comme activée et liée au partenaire</li>
                  <li>• Vous pourrez modifier le profil du partenaire à tout moment</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default PartnersManagementPage;
