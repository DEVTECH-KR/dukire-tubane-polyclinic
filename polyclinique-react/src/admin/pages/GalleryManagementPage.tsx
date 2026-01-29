import { useState, useEffect } from 'react';
import { Badge, Button, Modal, ImageUpload } from '../components/ui';
import { GalleryItem, GalleryCategory } from '../../types';

/**
 * Gallery Management Page
 * Full CRUD for managing gallery images displayed on the website
 * Data structure aligned with front-office GalleryItem type
 */

// Mock data aligned with mockData.ts
const mockGalleryItems: GalleryItem[] = [
  { id: '1', title: 'Main Reception', titleFr: 'Réception principale', description: 'Our welcoming reception area', descriptionFr: 'Notre accueil chaleureux', image: '/assets/img/gallery/reception.webp', category: 'facilities', order: 1 },
  { id: '2', title: 'Medical Team', titleFr: 'Équipe médicale', description: 'Our dedicated medical staff', descriptionFr: 'Notre équipe médicale dévouée', image: '/assets/img/gallery/team.webp', category: 'staff', order: 2 },
  { id: '3', title: 'Laboratory', titleFr: 'Laboratoire', description: 'Modern laboratory equipment', descriptionFr: 'Équipements de laboratoire modernes', image: '/assets/img/gallery/lab.webp', category: 'equipment', order: 3 },
  { id: '4', title: 'Health Day Event', titleFr: 'Journée de la santé', description: 'Community health awareness event', descriptionFr: 'Événement de sensibilisation à la santé', image: '/assets/img/gallery/event.webp', category: 'events', order: 4 },
  { id: '5', title: 'Patient Care', titleFr: 'Soins aux patients', description: 'Caring for our patients', descriptionFr: 'Prendre soin de nos patients', image: '/assets/img/gallery/care.webp', category: 'patients', order: 5 },
  { id: '6', title: 'Maternity Ward', titleFr: 'Maternité', description: 'Our comfortable maternity ward', descriptionFr: 'Notre maternité confortable', image: '/assets/img/gallery/maternity.webp', category: 'facilities', order: 6 },
];

const categoryLabels: Record<GalleryCategory, string> = {
  'facilities': 'Installations',
  'staff': 'Personnel',
  'equipment': 'Équipements',
  'events': 'Événements',
  'patients': 'Patients',
};

const GalleryManagementPage = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Form state
  const [formData, setFormData] = useState<Partial<GalleryItem>>({
    title: '',
    titleFr: '',
    description: '',
    descriptionFr: '',
    image: '',
    category: 'facilities',
    order: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setItems(mockGalleryItems);
      setLoading(false);
    };
    fetchData();
  }, []);

  const filteredItems = categoryFilter === 'all'
    ? items
    : items.filter(item => item.category === categoryFilter);

  const sortedItems = [...filteredItems].sort((a, b) => (a.order || 0) - (b.order || 0));

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      titleFr: '',
      description: '',
      descriptionFr: '',
      image: '',
      category: 'facilities',
      order: items.length + 1,
    });
    setShowModal(true);
  };

  const openEditModal = (item: GalleryItem) => {
    setEditingItem(item);
    setFormData(item);
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingItem) {
      setItems(prev => prev.map(i =>
        i.id === editingItem.id ? { ...i, ...formData } as GalleryItem : i
      ));
    } else {
      const newItem: GalleryItem = {
        ...formData,
        id: Date.now().toString(),
      } as GalleryItem;
      setItems(prev => [...prev, newItem]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette image?')) {
      setItems(prev => prev.filter(i => i.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Galerie Photos</h1>
          <p className="text-gray-500 mt-1">Gérez les images affichées dans la galerie du site</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}
            >
              <i className="bi bi-grid-3x3-gap"></i>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}
            >
              <i className="bi bi-list"></i>
            </button>
          </div>
          <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal}>
            Ajouter une image
          </Button>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            categoryFilter === 'all' ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
          }`}
        >
          Toutes ({items.length})
        </button>
        {Object.entries(categoryLabels).map(([key, label]) => {
          const count = items.filter(i => i.category === key).length;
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

      {/* Gallery Grid */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {sortedItems.map((item) => (
            <div
              key={item.id}
              className="group relative bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => openEditModal(item)}
            >
              <div className="aspect-square bg-gray-200 dark:bg-gray-800">
                {item.image ? (
                  <img src={item.image} alt={item.titleFr} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <i className="bi bi-image text-4xl"></i>
                  </div>
                )}
              </div>
              <div className="p-3">
                <p className="font-medium text-sm text-gray-900 dark:text-white truncate">{item.titleFr}</p>
                <Badge variant="secondary" size="sm">{categoryLabels[item.category]}</Badge>
              </div>
              {/* Hover Actions */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); openEditModal(item); }}
                  className="p-2 bg-white rounded-full text-gray-700 hover:bg-gray-100"
                >
                  <i className="bi bi-pencil"></i>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                  className="p-2 bg-white rounded-full text-red-500 hover:bg-red-50"
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Image</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Titre</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Catégorie</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ordre</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {sortedItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer" onClick={() => openEditModal(item)}>
                  <td className="px-6 py-4">
                    <div className="w-16 h-16 rounded-lg bg-gray-200 dark:bg-gray-800 overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.titleFr} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <i className="bi bi-image"></i>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900 dark:text-white">{item.titleFr}</p>
                    <p className="text-xs text-gray-500">{item.title}</p>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="secondary">{categoryLabels[item.category]}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-500">{item.order || '-'}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); openEditModal(item); }}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                      >
                        <i className="bi bi-pencil text-gray-500"></i>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                      >
                        <i className="bi bi-trash text-red-500"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sortedItems.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          <i className="bi bi-images text-4xl text-gray-300 mb-3"></i>
          <p className="text-gray-500">Aucune image dans cette catégorie</p>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingItem ? 'Modifier l\'image' : 'Nouvelle image'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="secondary" onClick={handleSave}>
              {editingItem ? 'Enregistrer' : 'Ajouter'}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Image *
            </label>
            <ImageUpload
              value={formData.image}
              onChange={(file, preview) => {
                if (preview && !Array.isArray(preview)) {
                  setFormData({ ...formData, image: preview });
                } else if (!file) {
                  setFormData({ ...formData, image: '' });
                }
              }}
              placeholder="Glissez-déposez une image ou cliquez pour sélectionner"
            />
          </div>

          {/* Titles */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Titre (Français) *
              </label>
              <input
                type="text"
                value={formData.titleFr || ''}
                onChange={(e) => setFormData({ ...formData, titleFr: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Title (English)
              </label>
              <input
                type="text"
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Descriptions */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description (Français)
              </label>
              <textarea
                rows={2}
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
                rows={2}
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Category & Order */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Catégorie *
              </label>
              <select
                value={formData.category || 'facilities'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as GalleryCategory })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Ordre d'affichage
              </label>
              <input
                type="number"
                min="0"
                value={formData.order || 0}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
              <p className="text-xs text-gray-500 mt-1">Les images sont triées par ordre croissant</p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default GalleryManagementPage;
