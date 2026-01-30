import { useState, useEffect } from 'react';
import { useToast, useConfirm } from '../../components/common';
import { DataTable, Badge, Button, Modal, ImageUpload, RichTextEditor } from '../components/ui';
import { TableColumn, ContentItem } from '../../types/admin';

// Extended type for news
interface NewsItem extends ContentItem {
  category: string;
  excerpt: string;
  content: string;
  image?: string;
  views: number;
  featured: boolean;
}

// Mock data
const mockNews: NewsItem[] = [
  { id: '1', title: 'Nouvelle campagne de vaccination contre le paludisme', status: 'published', author: 'Dr. Jean Habimana', category: 'Santé', excerpt: 'La polyclinique lance une nouvelle campagne de vaccination...', content: '<p>La polyclinique lance une nouvelle campagne de vaccination contre le paludisme.</p>', views: 245, featured: true, createdAt: '2026-01-25T10:00:00Z', updatedAt: '2026-01-25T10:00:00Z', publishedAt: '2026-01-25T10:00:00Z' },
  { id: '2', title: 'Ouverture du nouveau service d\'imagerie médicale', status: 'published', author: 'Admin', category: 'Services', excerpt: 'Nous avons le plaisir d\'annoncer l\'ouverture de notre nouveau service...', content: '<p>Nous avons le plaisir d\'annoncer l\'ouverture de notre nouveau service.</p>', views: 189, featured: false, createdAt: '2026-01-22T14:00:00Z', updatedAt: '2026-01-22T14:00:00Z', publishedAt: '2026-01-22T14:00:00Z' },
  { id: '3', title: 'Conseils pour une grossesse en bonne santé', status: 'draft', author: 'Dr. Aline Uwimana', category: 'Conseils', excerpt: 'Découvrez nos conseils pour vivre une grossesse sereine...', content: '<p>Découvrez nos conseils pour vivre une grossesse sereine.</p>', views: 0, featured: false, createdAt: '2026-01-20T09:00:00Z', updatedAt: '2026-01-28T16:00:00Z' },
  { id: '4', title: 'Journée mondiale de la santé - Événement spécial', status: 'published', author: 'Admin', category: 'Événements', excerpt: 'Rejoignez-nous pour célébrer la journée mondiale de la santé...', content: '<p>Rejoignez-nous pour célébrer la journée mondiale de la santé.</p>', views: 312, featured: true, createdAt: '2026-01-18T11:00:00Z', updatedAt: '2026-01-18T11:00:00Z', publishedAt: '2026-01-18T11:00:00Z' },
  { id: '5', title: 'Prévention des maladies respiratoires en saison sèche', status: 'archived', author: 'Dr. Eric Nzeyimana', category: 'Prévention', excerpt: 'Les maladies respiratoires sont plus fréquentes en saison sèche...', content: '<p>Les maladies respiratoires sont plus fréquentes en saison sèche.</p>', views: 156, featured: false, createdAt: '2026-01-10T08:00:00Z', updatedAt: '2026-01-10T08:00:00Z', publishedAt: '2026-01-10T08:00:00Z' },
];

const NewsManagementPage = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    author: '',
    excerpt: '',
    content: '',
    featured: false,
    image: '',
  });
  // Image file state for future backend integration
  const [, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setNews(mockNews);
      setLoading(false);
    };
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingNews(null);
    setFormData({
      title: '',
      category: '',
      author: '',
      excerpt: '',
      content: '',
      featured: false,
      image: '',
    });
    setImageFile(null);
    setShowModal(true);
  };

  const openEditModal = (item: NewsItem) => {
    setEditingNews(item);
    setFormData({
      title: item.title,
      category: item.category,
      author: item.author,
      excerpt: item.excerpt,
      content: item.content || '',
      featured: item.featured,
      image: item.image || '',
    });
    setImageFile(null);
    setShowModal(true);
  };

  const toast = useToast();

  const handleSave = (status: 'draft' | 'published') => {
    if (!formData.title.trim()) {
      toast.warning('Veuillez entrer un titre');
      return;
    }

    const now = new Date().toISOString();
    
    if (editingNews) {
      setNews(prev => prev.map(n => 
        n.id === editingNews.id 
          ? { 
              ...n, 
              ...formData,
              status,
              updatedAt: now,
              publishedAt: status === 'published' ? now : n.publishedAt,
            } 
          : n
      ));
      toast.success(status === 'published' ? 'Article publié avec succès' : 'Brouillon enregistré');
    } else {
      const newItem: NewsItem = {
        id: Date.now().toString(),
        ...formData,
        status,
        views: 0,
        createdAt: now,
        updatedAt: now,
        publishedAt: status === 'published' ? now : undefined,
      };
      setNews(prev => [newItem, ...prev]);
      toast.success(status === 'published' ? 'Article créé et publié' : 'Brouillon créé');
    }
    
    setShowModal(false);
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'default'; label: string }> = {
      published: { variant: 'success', label: 'Publié' },
      draft: { variant: 'warning', label: 'Brouillon' },
      archived: { variant: 'default', label: 'Archivé' },
    };
    const { variant, label } = config[status] || { variant: 'default', label: status };
    return <Badge variant={variant} dot>{label}</Badge>;
  };

  const columns: TableColumn<NewsItem>[] = [
    {
      key: 'title',
      label: 'Article',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          {row.image ? (
            <img src={row.image} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
          ) : (
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
              <i className="bi bi-newspaper text-gray-400"></i>
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-gray-900 dark:text-white truncate">{row.title}</p>
              {row.featured && (
                <i className="bi bi-star-fill text-yellow-500 text-xs flex-shrink-0"></i>
              )}
            </div>
            <p className="text-xs text-gray-500 truncate">{row.excerpt}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Catégorie',
      sortable: true,
      render: (value) => (
        <Badge variant="secondary">{value as string}</Badge>
      ),
    },
    {
      key: 'author',
      label: 'Auteur',
      sortable: true,
    },
    {
      key: 'views',
      label: 'Vues',
      sortable: true,
      render: (value) => (
        <span className="flex items-center gap-1 text-gray-500">
          <i className="bi bi-eye text-xs"></i>
          {(value as number).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (_, row) => getStatusBadge(row.status),
    },
    {
      key: 'publishedAt',
      label: 'Date',
      sortable: true,
      render: (_, row) => (
        <span className="text-sm text-gray-500">
          {row.publishedAt 
            ? new Date(row.publishedAt).toLocaleDateString('fr-FR')
            : 'Non publié'
          }
        </span>
      ),
    },
  ];

  const filteredNews = statusFilter === 'all' 
    ? news 
    : news.filter(n => n.status === statusFilter);

  const { confirm, ConfirmDialogComponent } = useConfirm();

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Supprimer l\'article',
      message: 'Êtes-vous sûr de vouloir supprimer cet article? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });
    
    if (confirmed) {
      setNews(prev => prev.filter(n => n.id !== id));
      toast.success('Article supprimé avec succès');
    }
  };

  const handleToggleFeatured = async (id: string) => {
    setNews(prev => 
      prev.map(n => n.id === id ? { ...n, featured: !n.featured } : n)
    );
  };

  const handleImageChange = (file: File | File[] | null, preview?: string | string[]) => {
    if (file && !Array.isArray(file)) {
      setImageFile(file);
      setFormData({ ...formData, image: preview as string || '' });
    } else {
      setImageFile(null);
      setFormData({ ...formData, image: '' });
    }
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total', count: news.length, icon: 'bi-newspaper', color: 'bg-gray-100 dark:bg-gray-800' },
          { label: 'Publiés', count: news.filter(n => n.status === 'published').length, icon: 'bi-check-circle', color: 'bg-green-100 dark:bg-green-900/30' },
          { label: 'Brouillons', count: news.filter(n => n.status === 'draft').length, icon: 'bi-pencil', color: 'bg-yellow-100 dark:bg-yellow-900/30' },
          { label: 'Vues totales', count: news.reduce((acc, n) => acc + n.views, 0), icon: 'bi-eye', color: 'bg-blue-100 dark:bg-blue-900/30' },
        ].map((stat) => (
          <div key={stat.label} className={`${stat.color} rounded-xl p-4`}>
            <div className="flex items-center gap-3">
              <i className={`bi ${stat.icon} text-2xl`}></i>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.count.toLocaleString()}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Data Table */}
      <DataTable
        data={filteredNews}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un article..."
        emptyMessage="Aucun article trouvé"
        onRowClick={openEditModal}
        actions={(row) => (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); handleToggleFeatured(row.id); }}
              className={`p-2 rounded-lg transition-colors ${row.featured ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'}`}
              title={row.featured ? 'Retirer de la une' : 'Mettre à la une'}
            >
              <i className={`bi ${row.featured ? 'bi-star-fill' : 'bi-star'}`}></i>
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
        filters={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm"
          >
            <option value="all">Tous les statuts</option>
            <option value="published">Publiés</option>
            <option value="draft">Brouillons</option>
            <option value="archived">Archivés</option>
          </select>
        }
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingNews ? 'Modifier l\'article' : 'Nouvel Article'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>
              Annuler
            </Button>
            <Button variant="outline" icon="bi-save" onClick={() => handleSave('draft')}>
              Enregistrer brouillon
            </Button>
            <Button variant="secondary" icon="bi-send" onClick={() => handleSave('published')}>
              Publier
            </Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Titre de l'article *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Entrez le titre de l'article"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Catégorie
              </label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                <option value="">Sélectionner une catégorie</option>
                <option value="Santé">Santé</option>
                <option value="Services">Services</option>
                <option value="Événements">Événements</option>
                <option value="Conseils">Conseils</option>
                <option value="Prévention">Prévention</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Auteur
              </label>
              <select 
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                <option value="">Sélectionner un auteur</option>
                <option value="Admin">Admin</option>
                <option value="Dr. Jean Habimana">Dr. Jean Habimana</option>
                <option value="Dr. Aline Uwimana">Dr. Aline Uwimana</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Extrait
            </label>
            <textarea
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              rows={2}
              placeholder="Bref résumé de l'article (affiché dans les listes)"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contenu
            </label>
            <RichTextEditor
              value={formData.content}
              onChange={(html) => setFormData({ ...formData, content: html })}
              placeholder="Rédigez le contenu de l'article..."
              minHeight="250px"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Image de couverture
            </label>
            <ImageUpload
              value={formData.image}
              onChange={handleImageChange}
              placeholder="Glissez-déposez une image ou cliquez pour sélectionner"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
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
