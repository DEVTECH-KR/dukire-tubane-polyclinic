import { useState, useEffect } from 'react';
import { DataTable, Badge, Button, Modal } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { Service, ServiceCategory } from '../../types';
import { useToast, useConfirm } from '../../components/common';

/**
 * Services Management Page
 * Full CRUD for managing medical services displayed on the website
 * Data structure aligned with front-office Service type
 */

// Mock data aligned with mockData.ts
const mockServices: Service[] = [
  {
    id: '1',
    name: 'General Consultation',
    nameFr: 'Consultation Générale',
    description: 'Comprehensive medical consultations for all ages with experienced physicians.',
    descriptionFr: 'Consultations médicales complètes pour tous les âges avec des médecins expérimentés.',
    icon: 'bi-heart-pulse',
    category: 'primary-care',
    features: ['Health checkups', 'Diagnosis', 'Treatment plans'],
    featuresFr: ['Bilans de santé', 'Diagnostic', 'Plans de traitement'],
    image: '/assets/img/health/consultation-3.webp',
    isAvailable24h: false,
    isFeatured: true,
  },
  {
    id: '2',
    name: 'Maternity Care',
    nameFr: 'Soins Maternels',
    description: 'Complete maternity services from prenatal care to delivery.',
    descriptionFr: 'Services de maternité complets des soins prénatals à l\'accouchement.',
    icon: 'bi-balloon-heart',
    category: 'maternal',
    features: ['Prenatal care', 'Delivery', 'Postnatal care'],
    featuresFr: ['Soins prénatals', 'Accouchement', 'Soins postnatals'],
    image: '/assets/img/health/pediatrics-4.webp',
    isAvailable24h: true,
    isFeatured: true,
  },
  {
    id: '3',
    name: 'Laboratory Services',
    nameFr: 'Analyses de Laboratoire',
    description: 'Modern laboratory facilities for all types of medical tests.',
    descriptionFr: 'Installations de laboratoire modernes pour tous types d\'analyses médicales.',
    icon: 'bi-droplet',
    category: 'diagnostics',
    features: ['Blood tests', 'Urine analysis', 'Pathology'],
    featuresFr: ['Analyses sanguines', 'Analyses d\'urine', 'Pathologie'],
    image: '/assets/img/health/lab-2.webp',
    isAvailable24h: false,
    isFeatured: false,
  },
  {
    id: '4',
    name: 'Emergency Services',
    nameFr: 'Services d\'Urgence',
    description: '24/7 emergency medical care for critical situations.',
    descriptionFr: 'Soins médicaux d\'urgence 24h/24 pour les situations critiques.',
    icon: 'bi-hospital',
    category: 'emergency',
    features: ['24/7 availability', 'Ambulance', 'Critical care'],
    featuresFr: ['Disponibilité 24h/24', 'Ambulance', 'Soins intensifs'],
    image: '/assets/img/health/emergency.webp',
    isAvailable24h: true,
    isFeatured: true,
  },
];

const categoryLabels: Record<ServiceCategory, string> = {
  'primary-care': 'Soins Primaires',
  'specialty': 'Spécialités',
  'diagnostics': 'Diagnostics',
  'emergency': 'Urgences',
  'maternal': 'Maternité',
  'prevention': 'Prévention',
  'support': 'Support',
};

const ServicesManagementPage = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Form state
  const [formData, setFormData] = useState<Partial<Service>>({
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
  });
  const [featuresInput, setFeaturesInput] = useState('');
  const [featuresFrInput, setFeaturesFrInput] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setServices(mockServices);
      setLoading(false);
    };
    fetchData();
  }, []);

  const columns: TableColumn<Service>[] = [
    {
      key: 'nameFr',
      label: 'Service',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center text-secondary">
            <i className={`bi ${row.icon}`}></i>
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
      render: (value) => (
        <Badge variant="secondary">{categoryLabels[value as ServiceCategory]}</Badge>
      ),
    },
    {
      key: 'isAvailable24h',
      label: '24h/24',
      render: (_, row) => (
        <span className={`text-lg ${row.isAvailable24h ? 'text-green-500' : 'text-gray-300'}`}>
          <i className={`bi ${row.isAvailable24h ? 'bi-check-circle-fill' : 'bi-circle'}`}></i>
        </span>
      ),
    },
    {
      key: 'isFeatured',
      label: 'Mis en avant',
      render: (_, row) => (
        <span className={`text-lg ${row.isFeatured ? 'text-yellow-500' : 'text-gray-300'}`}>
          <i className={`bi ${row.isFeatured ? 'bi-star-fill' : 'bi-star'}`}></i>
        </span>
      ),
    },
    {
      key: 'features',
      label: 'Caractéristiques',
      render: (_, row) => (
        <span className="text-sm text-gray-500">{row.featuresFr.length} éléments</span>
      ),
    },
  ];

  const filteredServices = categoryFilter === 'all'
    ? services
    : services.filter(s => s.category === categoryFilter);

  const openCreateModal = () => {
    setEditingService(null);
    setFormData({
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
    });
    setFeaturesInput('');
    setFeaturesFrInput('');
    setShowModal(true);
  };

  const openEditModal = (service: Service) => {
    setEditingService(service);
    setFormData(service);
    setFeaturesInput(service.features.join(', '));
    setFeaturesFrInput(service.featuresFr.join(', '));
    setShowModal(true);
  };

  const handleSave = () => {
    const features = featuresInput.split(',').map(f => f.trim()).filter(Boolean);
    const featuresFr = featuresFrInput.split(',').map(f => f.trim()).filter(Boolean);

    if (editingService) {
      // Update
      setServices(prev => prev.map(s =>
        s.id === editingService.id
          ? { ...s, ...formData, features, featuresFr } as Service
          : s
      ));
    } else {
      // Create
      const newService: Service = {
        ...formData,
        id: Date.now().toString(),
        features,
        featuresFr,
      } as Service;
      setServices(prev => [...prev, newService]);
    }
    setShowModal(false);
  };

  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Supprimer le service',
      message: 'Êtes-vous sûr de vouloir supprimer ce service? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });
    
    if (confirmed) {
      setServices(prev => prev.filter(s => s.id !== id));
      toast.success('Service supprimé avec succès');
    }
  };

  const iconOptions = [
    'bi-heart-pulse', 'bi-hospital', 'bi-activity', 'bi-bandaid', 'bi-clipboard2-pulse',
    'bi-droplet', 'bi-balloon-heart', 'bi-eye', 'bi-ear', 'bi-lungs',
    'bi-thermometer', 'bi-virus', 'bi-prescription2', 'bi-capsule', 'bi-radioactive',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gestion des Services</h1>
          <p className="text-gray-500 mt-1">Gérez les services médicaux affichés sur le site</p>
        </div>
        <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal}>
          Nouveau Service
        </Button>
      </div>

      {/* Category Filters */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            categoryFilter === 'all' ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
          }`}
        >
          Tous ({services.length})
        </button>
        {Object.entries(categoryLabels).map(([key, label]) => {
          const count = services.filter(s => s.category === key).length;
          if (count === 0) return null;
          return (
            <button
              key={key}
              onClick={() => setCategoryFilter(key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                categoryFilter === key ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {/* Data Table */}
      <DataTable
        data={filteredServices}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un service..."
        emptyMessage="Aucun service trouvé"
        onRowClick={openEditModal}
        actions={(row) => (
          <div className="flex items-center gap-1">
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

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingService ? 'Modifier le Service' : 'Nouveau Service'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="secondary" onClick={handleSave}>
              {editingService ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom (Français) *
              </label>
              <input
                type="text"
                value={formData.nameFr || ''}
                onChange={(e) => setFormData({ ...formData, nameFr: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Ex: Consultation Générale"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Name (English)
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Ex: General Consultation"
              />
            </div>
          </div>

          {/* Descriptions */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description (Français) *
              </label>
              <textarea
                rows={3}
                value={formData.descriptionFr || ''}
                onChange={(e) => setFormData({ ...formData, descriptionFr: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description (English)
              </label>
              <textarea
                rows={3}
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Category & Icon */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Catégorie *
              </label>
              <select
                value={formData.category || 'primary-care'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ServiceCategory })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Icône
              </label>
              <div className="flex gap-2 flex-wrap p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 max-h-32 overflow-y-auto">
                {iconOptions.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                      formData.icon === icon
                        ? 'bg-secondary text-white'
                        : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <i className={`bi ${icon}`}></i>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Caractéristiques (Français)
              </label>
              <input
                type="text"
                value={featuresFrInput}
                onChange={(e) => setFeaturesFrInput(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Séparées par des virgules"
              />
              <p className="text-xs text-gray-500 mt-1">Ex: Bilans de santé, Diagnostic, Traitement</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Features (English)
              </label>
              <input
                type="text"
                value={featuresInput}
                onChange={(e) => setFeaturesInput(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Comma separated"
              />
            </div>
          </div>

          {/* Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Image
            </label>
            <input
              type="text"
              value={formData.image || ''}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              placeholder="URL de l'image ou chemin du fichier"
            />
          </div>

          {/* Options */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isAvailable24h || false}
                onChange={(e) => setFormData({ ...formData, isAvailable24h: e.target.checked })}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Disponible 24h/24</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isFeatured || false}
                onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Mettre en avant</span>
            </label>
          </div>
        </div>
      </Modal>

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default ServicesManagementPage;
