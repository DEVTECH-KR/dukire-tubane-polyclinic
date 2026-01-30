import { useState, useEffect } from 'react';
import { DataTable, Badge, Button, Modal } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { useToast } from '../../components/common';

/**
 * Newsletter Subscriber
 */
interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  status: 'active' | 'unsubscribed';
  subscribedAt: string;
  unsubscribedAt?: string;
  source: 'website' | 'manual';
}

// Mock data
const mockSubscribers: NewsletterSubscriber[] = [
  { id: '1', email: 'marie.nshimirimana@email.com', name: 'Marie Nshimirimana', status: 'active', subscribedAt: '2026-01-15T10:00:00Z', source: 'website' },
  { id: '2', email: 'jean.ndayisaba@email.com', name: 'Jean Ndayisaba', status: 'active', subscribedAt: '2026-01-20T14:30:00Z', source: 'website' },
  { id: '3', email: 'pierre.niyongabo@email.com', status: 'active', subscribedAt: '2026-01-25T09:15:00Z', source: 'website' },
  { id: '4', email: 'alice.bizimana@email.com', name: 'Alice Bizimana', status: 'unsubscribed', subscribedAt: '2025-12-10T11:00:00Z', unsubscribedAt: '2026-01-28T16:00:00Z', source: 'website' },
  { id: '5', email: 'contact@partner.bi', name: 'Entreprise Partenaire', status: 'active', subscribedAt: '2026-01-22T08:00:00Z', source: 'manual' },
  { id: '6', email: 'info@healthorg.bi', status: 'active', subscribedAt: '2026-01-18T13:45:00Z', source: 'manual' },
];

const NewsletterPage = () => {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [selectedSubscribers, setSelectedSubscribers] = useState<NewsletterSubscriber[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setSubscribers(mockSubscribers);
      setLoading(false);
    };
    fetchData();
  }, []);

  const columns: TableColumn<NewsletterSubscriber>[] = [
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{row.email}</p>
          {row.name && <p className="text-xs text-gray-500">{row.name}</p>}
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
      render: (_, row) => (
        <span className="text-sm text-gray-500">
          {row.source === 'website' ? '🌐 Site web' : '✏️ Manuel'}
        </span>
      ),
    },
    {
      key: 'subscribedAt',
      label: 'Inscrit le',
      sortable: true,
      render: (value) => (
        <span className="text-sm text-gray-500">
          {new Date(value as string).toLocaleDateString('fr-FR')}
        </span>
      ),
    },
  ];

  const filteredSubscribers = statusFilter === 'all' 
    ? subscribers 
    : subscribers.filter(s => s.status === statusFilter);

  const activeCount = subscribers.filter(s => s.status === 'active').length;

  const toast = useToast();

  const handleAddSubscriber = () => {
    if (!newEmail.trim()) {
      toast.warning('Veuillez saisir une adresse email');
      return;
    }
    const newSubscriber: NewsletterSubscriber = {
      id: Date.now().toString(),
      email: newEmail.trim(),
      name: newName.trim() || undefined,
      status: 'active',
      subscribedAt: new Date().toISOString(),
      source: 'manual',
    };
    setSubscribers(prev => [newSubscriber, ...prev]);
    toast.success('Abonné ajouté avec succès', { title: 'Newsletter' });
    setShowAddModal(false);
    setNewEmail('');
    setNewName('');
  };

  const handleExport = () => {
    const activeEmails = subscribers
      .filter(s => s.status === 'active')
      .map(s => s.email)
      .join('\n');
    
    const blob = new Blob([activeEmails], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'newsletter-subscribers.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRemove = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir désabonner cet utilisateur?')) {
      setSubscribers(prev => prev.map(s => 
        s.id === id ? { ...s, status: 'unsubscribed' as const, unsubscribedAt: new Date().toISOString() } : s
      ));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Newsletter</h1>
          <p className="text-gray-500 mt-1">
            Gérez vos abonnés et envoyez des communications
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" icon="bi-download" onClick={handleExport}>
            Exporter
          </Button>
          <Button variant="outline" icon="bi-plus-lg" onClick={() => setShowAddModal(true)}>
            Ajouter
          </Button>
          <Button variant="secondary" icon="bi-envelope" onClick={() => setShowComposeModal(true)}>
            Nouvelle Newsletter
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
              <i className="bi bi-people text-green-600 text-xl"></i>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{activeCount}</p>
              <p className="text-sm text-gray-500">Abonnés actifs</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <i className="bi bi-envelope-check text-blue-600 text-xl"></i>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">12</p>
              <p className="text-sm text-gray-500">Newsletters envoyées</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
              <i className="bi bi-graph-up text-purple-600 text-xl"></i>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">68%</p>
              <p className="text-sm text-gray-500">Taux d'ouverture</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: `Tous (${subscribers.length})` },
          { key: 'active', label: `Actifs (${activeCount})` },
          { key: 'unsubscribed', label: `Désabonnés (${subscribers.length - activeCount})` },
        ].map((filter) => (
          <button
            key={filter.key}
            onClick={() => setStatusFilter(filter.key)}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              statusFilter === filter.key
                ? 'bg-secondary text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Data Table */}
      <DataTable
        data={filteredSubscribers}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un email..."
        emptyMessage="Aucun abonné"
        selectedRows={selectedSubscribers}
        onSelectionChange={setSelectedSubscribers}
        bulkActions={
          <Button size="sm" variant="outline" icon="bi-envelope">
            Envoyer aux sélectionnés ({selectedSubscribers.length})
          </Button>
        }
        actions={(row) => (
          <div className="flex items-center gap-1">
            <a
              href={`mailto:${row.email}`}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Envoyer un email"
            >
              <i className="bi bi-envelope text-gray-500"></i>
            </a>
            {row.status === 'active' && (
              <button
                onClick={() => handleRemove(row.id)}
                className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Désabonner"
              >
                <i className="bi bi-person-dash text-red-500"></i>
              </button>
            )}
          </div>
        )}
      />

      {/* Add Subscriber Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Ajouter un abonné"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>
              Annuler
            </Button>
            <Button variant="secondary" onClick={handleAddSubscriber}>
              Ajouter
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email *
            </label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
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
        </div>
      </Modal>

      {/* Compose Newsletter Modal */}
      <Modal
        isOpen={showComposeModal}
        onClose={() => setShowComposeModal(false)}
        title="Nouvelle Newsletter"
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowComposeModal(false)}>
              Annuler
            </Button>
            <Button variant="outline" icon="bi-save">
              Enregistrer brouillon
            </Button>
            <Button variant="secondary" icon="bi-send">
              Envoyer ({activeCount} abonnés)
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Objet
            </label>
            <input
              type="text"
              placeholder="Objet de la newsletter..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contenu
            </label>
            <textarea
              rows={12}
              placeholder="Rédigez votre newsletter..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>
          <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-sm text-blue-700 dark:text-blue-400">
            <i className="bi bi-info-circle"></i>
            <span>Cette newsletter sera envoyée à {activeCount} abonnés actifs.</span>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default NewsletterPage;
