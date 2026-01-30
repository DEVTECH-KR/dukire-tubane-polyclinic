import { useState, useEffect } from 'react';
import { DataTable, Badge, Button, Modal } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { Partner, PartnershipApplication, PartnerCategory, PartnershipTier } from '../../types/partner';
import { useToast } from '../../components/common';

// Mock data - aligned with Partner type
const mockPartners: Partner[] = [
  { id: '1', name: 'Ministère de la Santé', slug: 'ministere-sante', logo: '', website: 'https://health.gov.bi', descriptionFr: 'Partenariat officiel avec le ministère', category: 'government', tier: 'platinum', status: 'active', partnerSince: '2018-01-01', featured: true, isActive: true },
  { id: '2', name: 'OMS Burundi', slug: 'oms-burundi', logo: '', website: 'https://who.int', descriptionFr: 'Organisation Mondiale de la Santé', category: 'ngo', tier: 'gold', status: 'active', partnerSince: '2019-01-01', featured: true, isActive: true },
  { id: '3', name: 'MediPharm Burundi', slug: 'medipharm', logo: '', website: 'https://medipharm.bi', descriptionFr: 'Fournisseur pharmaceutique principal', category: 'pharmaceutical', tier: 'silver', status: 'active', partnerSince: '2020-01-01', featured: false, isActive: true },
  { id: '4', name: 'Assurance SONARWA', slug: 'sonarwa', logo: '', website: 'https://sonarwa.bi', descriptionFr: 'Partenaire assurance santé', category: 'insurance', tier: 'gold', status: 'active', partnerSince: '2019-01-01', featured: true, isActive: true },
  { id: '5', name: 'Université du Burundi', slug: 'universite-burundi', logo: '', website: 'https://ub.edu.bi', descriptionFr: 'Partenariat académique et stages', category: 'academic', tier: 'bronze', status: 'active', partnerSince: '2021-01-01', featured: false, isActive: true },
];

const mockRequests: PartnershipApplication[] = [
  { id: '1', organizationName: 'HealthTech Solutions', organizationType: 'corporate', website: 'https://healthtech.bi', country: 'Burundi', address: 'Bujumbura', contactPerson: 'Jean Bizimana', position: 'Directeur', email: 'jean@healthtech.bi', phone: '+257 79 111 222', proposedPartnership: 'Partenariat technologique pour numérisation des dossiers médicaux', objectives: 'Modernisation du système de gestion', expectedBenefits: 'Amélioration de l\'efficacité', previousCollaborations: 'Aucune', status: 'submitted', submittedAt: '2026-01-28T10:00:00Z' },
  { id: '2', organizationName: 'Clinique Saint-Louis', organizationType: 'healthcare', website: 'https://stlouis.bi', country: 'Burundi', address: 'Gitega', contactPerson: 'Marie Ndayisaba', position: 'Directrice', email: 'marie@stlouis.bi', phone: '+257 79 333 444', proposedPartnership: 'Référencement de patients et collaboration médicale', objectives: 'Améliorer l\'accès aux soins spécialisés', expectedBenefits: 'Meilleure couverture régionale', previousCollaborations: 'Oui, avec d\'autres cliniques', status: 'submitted', submittedAt: '2026-01-25T14:00:00Z' },
];

const categoryLabels: Record<string, string> = {
  government: 'Gouvernement',
  ngo: 'ONG',
  pharmaceutical: 'Pharmaceutique',
  insurance: 'Assurance',
  academic: 'Académique',
  healthcare: 'Santé',
  corporate: 'Entreprise',
  equipment: 'Équipements',
  other: 'Autre',
};

const tierLabels: Record<string, { label: string; color: string }> = {
  platinum: { label: '💎 Platine', color: 'secondary' },
  gold: { label: '🥇 Or', color: 'warning' },
  silver: { label: '🥈 Argent', color: 'default' },
  bronze: { label: '🥉 Bronze', color: 'info' },
};

const PartnersManagementPage = () => {
  const [activeTab, setActiveTab] = useState<'partners' | 'requests'>('partners');
  const [partners, setPartners] = useState<Partner[]>([]);
  const [requests, setRequests] = useState<PartnershipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Partner modal
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [partnerForm, setPartnerForm] = useState<Partial<Partner>>({
    name: '',
    slug: '',
    logo: '',
    website: '',
    descriptionFr: '',
    category: 'corporate',
    tier: 'silver',
    status: 'active',
    partnerSince: new Date().toISOString().split('T')[0],
    featured: false,
    isActive: true,
  });

  // Request modal
  const [selectedRequest, setSelectedRequest] = useState<PartnershipApplication | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setPartners(mockPartners);
      setRequests(mockRequests);
      setLoading(false);
    };
    fetchData();
  }, []);

  const getTierBadge = (tier: string) => {
    const config = tierLabels[tier] || { label: tier, color: 'default' };
    return <Badge variant={config.color as 'warning' | 'default' | 'info' | 'secondary'}>{config.label}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'danger' | 'info'; label: string }> = {
      submitted: { variant: 'warning', label: 'Soumis' },
      under_review: { variant: 'info', label: 'En révision' },
      approved: { variant: 'success', label: 'Approuvé' },
      rejected: { variant: 'danger', label: 'Rejeté' },
    };
    const { variant, label } = config[status] || { variant: 'warning', label: status };
    return <Badge variant={variant} dot>{label}</Badge>;
  };

  // Open create modal
  const openCreateModal = () => {
    setEditingPartner(null);
    setPartnerForm({
      name: '',
      slug: '',
      logo: '',
      website: '',
      descriptionFr: '',
      category: 'corporate',
      tier: 'silver',
      status: 'active',
      partnerSince: new Date().toISOString().split('T')[0],
      featured: false,
      isActive: true,
    });
    setShowPartnerModal(true);
  };

  // Open edit modal
  const openEditModal = (partner: Partner) => {
    setEditingPartner(partner);
    setPartnerForm(partner);
    setShowPartnerModal(true);
  };

  const toast = useToast();

  // Save partner
  const handleSavePartner = () => {
    if (!partnerForm.name?.trim()) {
      toast.warning('Veuillez entrer le nom du partenaire');
      return;
    }

    const slug = partnerForm.slug || partnerForm.name?.toLowerCase().replace(/\s+/g, '-') || '';

    if (editingPartner) {
      setPartners(prev => prev.map(p =>
        p.id === editingPartner.id ? { ...p, ...partnerForm, slug } as Partner : p
      ));
      toast.success('Partenaire modifié avec succès');
    } else {
      const newPartner: Partner = {
        ...partnerForm,
        id: Date.now().toString(),
        slug,
        status: 'active',
      } as Partner;
      setPartners(prev => [...prev, newPartner]);
      toast.success('Partenaire ajouté avec succès');
    }
    setShowPartnerModal(false);
  };

  // Delete partner
  const handleDeletePartner = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce partenaire?')) {
      setPartners(prev => prev.filter(p => p.id !== id));
    }
  };

  const partnerColumns: TableColumn<Partner>[] = [
    {
      key: 'name',
      label: 'Partenaire',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
            {row.logo ? (
              <img src={row.logo} alt="" className="w-8 h-8 object-contain" />
            ) : (
              <i className="bi bi-building text-gray-400"></i>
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
      render: (_, row) => getTierBadge(row.tier),
    },
    {
      key: 'partnerSince',
      label: 'Depuis',
      sortable: true,
      render: (value) => <span className="text-gray-500">{new Date(value as string).getFullYear()}</span>,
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
  ];

  const requestColumns: TableColumn<PartnershipApplication>[] = [
    {
      key: 'organizationName',
      label: 'Organisation',
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{row.organizationName}</p>
          <p className="text-xs text-gray-500">{categoryLabels[row.organizationType] || row.organizationType}</p>
        </div>
      ),
    },
    {
      key: 'contactPerson',
      label: 'Contact',
      render: (_, row) => (
        <div>
          <p className="font-medium">{row.contactPerson}</p>
          <p className="text-xs text-gray-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'submittedAt',
      label: 'Date',
      sortable: true,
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
      render: (_, row) => getStatusBadge(row.status || 'submitted'),
    },
  ];

  const handleApprove = (id: string) => {
    setRequests(prev => prev.map(r => 
      r.id === id ? { ...r, status: 'approved' as const } : r
    ));
    setSelectedRequest(null);
  };

  const handleReject = (id: string) => {
    setRequests(prev => prev.map(r => 
      r.id === id ? { ...r, status: 'rejected' as const } : r
    ));
    setSelectedRequest(null);
  };

  const pendingCount = requests.filter(r => r.status === 'submitted' || r.status === 'under_review').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Partenaires</h1>
          <p className="text-gray-500 mt-1">Gérez les partenariats et les demandes</p>
        </div>
        <Button icon="bi-plus-lg" variant="secondary" onClick={openCreateModal}>
          Ajouter un Partenaire
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('partners')}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            activeTab === 'partners' 
              ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Partenaires ({partners.length})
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

      {/* Content */}
      {activeTab === 'partners' ? (
        <DataTable
          data={partners}
          columns={partnerColumns}
          keyField="id"
          loading={loading}
          searchPlaceholder="Rechercher un partenaire..."
          emptyMessage="Aucun partenaire"
          onRowClick={openEditModal}
          actions={(row) => (
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => { e.stopPropagation(); openEditModal(row); }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                title="Modifier"
              >
                <i className="bi bi-pencil text-gray-500"></i>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleDeletePartner(row.id); }}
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
          onRowClick={(row) => setSelectedRequest(row)}
          actions={(row) => (
            <div className="flex items-center gap-1">
              {(row.status === 'submitted' || row.status === 'under_review') && row.id && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleApprove(row.id!); }}
                    className="p-2 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                    title="Approuver"
                  >
                    <i className="bi bi-check-lg text-green-500"></i>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleReject(row.id!); }}
                    className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Rejeter"
                  >
                    <i className="bi bi-x-lg text-red-500"></i>
                  </button>
                </>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); setSelectedRequest(row); }}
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
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowPartnerModal(false)}>
              Annuler
            </Button>
            <Button variant="secondary" onClick={handleSavePartner}>
              {editingPartner ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {/* Name & Website */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom du partenaire *
              </label>
              <input
                type="text"
                value={partnerForm.name || ''}
                onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Nom de l'organisation"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Site web
              </label>
              <input
                type="url"
                value={partnerForm.website || ''}
                onChange={(e) => setPartnerForm({ ...partnerForm, website: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="https://..."
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              rows={3}
              value={partnerForm.descriptionFr || ''}
              onChange={(e) => setPartnerForm({ ...partnerForm, descriptionFr: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              placeholder="Description du partenariat..."
            />
          </div>

          {/* Category & Tier */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Catégorie
              </label>
              <select
                value={partnerForm.category || 'corporate'}
                onChange={(e) => setPartnerForm({ ...partnerForm, category: e.target.value as PartnerCategory })}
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
                value={partnerForm.tier || 'silver'}
                onChange={(e) => setPartnerForm({ ...partnerForm, tier: e.target.value as PartnershipTier })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {Object.entries(tierLabels).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Since & Logo */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Partenaire depuis
              </label>
              <input
                type="date"
                value={partnerForm.partnerSince || ''}
                onChange={(e) => setPartnerForm({ ...partnerForm, partnerSince: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Logo (URL)
              </label>
              <input
                type="text"
                value={partnerForm.logo || ''}
                onChange={(e) => setPartnerForm({ ...partnerForm, logo: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="URL du logo"
              />
            </div>
          </div>

          {/* Options */}
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={partnerForm.featured || false}
                onChange={(e) => setPartnerForm({ ...partnerForm, featured: e.target.checked })}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Mettre en avant</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={partnerForm.isActive !== false}
                onChange={(e) => setPartnerForm({ ...partnerForm, isActive: e.target.checked })}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Actif</span>
            </label>
          </div>
        </div>
      </Modal>

      {/* Request Detail Modal */}
      <Modal
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        title="Demande de Partenariat"
        size="lg"
        footer={
          selectedRequest?.status === 'submitted' || selectedRequest?.status === 'under_review' ? (
            <>
              <Button variant="outline" onClick={() => setSelectedRequest(null)}>
                Fermer
              </Button>
              <Button variant="danger" onClick={() => selectedRequest?.id && handleReject(selectedRequest.id)}>
                Rejeter
              </Button>
              <Button variant="success" onClick={() => selectedRequest?.id && handleApprove(selectedRequest.id)}>
                Approuver
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setSelectedRequest(null)}>
              Fermer
            </Button>
          )
        }
      >
        {selectedRequest && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {selectedRequest.organizationName}
                </h3>
                <p className="text-gray-500">{categoryLabels[selectedRequest.organizationType]}</p>
              </div>
              {getStatusBadge(selectedRequest.status || 'submitted')}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Information Organisation</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-500">Site web:</span> <a href={selectedRequest.website} target="_blank" rel="noopener" className="text-secondary hover:underline">{selectedRequest.website}</a></p>
                  <p><span className="text-gray-500">Pays:</span> {selectedRequest.country}</p>
                  <p><span className="text-gray-500">Adresse:</span> {selectedRequest.address}</p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Personne de Contact</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-500">Nom:</span> {selectedRequest.contactPerson}</p>
                  <p><span className="text-gray-500">Position:</span> {selectedRequest.position}</p>
                  <p><span className="text-gray-500">Email:</span> {selectedRequest.email}</p>
                  <p><span className="text-gray-500">Téléphone:</span> {selectedRequest.phone}</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Partenariat Proposé</h4>
              <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                {selectedRequest.proposedPartnership}
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Objectifs</h4>
              <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                {selectedRequest.objectives}
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Bénéfices Attendus</h4>
              <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                {selectedRequest.expectedBenefits}
              </p>
            </div>

            {selectedRequest.submittedAt && (
              <div className="text-xs text-gray-400">
                Soumis le {new Date(selectedRequest.submittedAt).toLocaleDateString('fr-FR', { dateStyle: 'full' })}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PartnersManagementPage;
