import { useState, useEffect } from 'react';
import { DataTable, Badge, Button, Modal, ImageUpload } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { Testimonial } from '../../types';

/**
 * Testimonials Management Page
 * Full CRUD for managing patient testimonials displayed on the website
 * Data structure aligned with front-office Testimonial type
 */

// Mock data aligned with mockData.ts
const mockTestimonials: Testimonial[] = [
  {
    id: '1',
    name: 'Marie Nshimirimana',
    role: 'Patient',
    roleFr: 'Patiente',
    image: '/assets/img/testimonials/patient-1.webp',
    content: 'Excellent service and very professional staff. The doctors really take time to listen and explain everything clearly.',
    contentFr: 'Excellent service et personnel très professionnel. Les médecins prennent vraiment le temps d\'écouter et d\'expliquer clairement.',
    rating: 5,
    date: '2026-01-15',
    department: 'consultation',
  },
  {
    id: '2',
    name: 'Pierre Niyongabo',
    role: 'Patient',
    roleFr: 'Patient',
    image: '/assets/img/testimonials/patient-2.webp',
    content: 'The maternity ward staff was incredibly supportive during our baby\'s birth. We felt safe and well cared for.',
    contentFr: 'Le personnel de la maternité a été incroyablement attentionné pendant la naissance de notre bébé. Nous nous sommes sentis en sécurité.',
    rating: 5,
    date: '2026-01-10',
    department: 'maternity',
  },
  {
    id: '3',
    name: 'Jean Ndayisaba',
    role: 'Patient',
    roleFr: 'Patient',
    image: '/assets/img/testimonials/patient-3.webp',
    content: 'Quick and efficient lab services. Results were ready faster than expected and clearly explained.',
    contentFr: 'Services de laboratoire rapides et efficaces. Les résultats étaient prêts plus vite que prévu et clairement expliqués.',
    rating: 4,
    date: '2026-01-05',
    department: 'laboratory',
  },
];

const departments = [
  { id: 'consultation', label: 'Consultation' },
  { id: 'maternity', label: 'Maternité' },
  { id: 'minor-surgery', label: 'Petite Chirurgie' },
  { id: 'hospitalization', label: 'Hospitalisation' },
  { id: 'laboratory', label: 'Laboratoire' },
  { id: 'pharmacy', label: 'Pharmacie' },
];

const TestimonialsManagementPage = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<Testimonial>>({
    name: '',
    role: 'Patient',
    roleFr: 'Patient',
    image: '',
    content: '',
    contentFr: '',
    rating: 5,
    date: new Date().toISOString().split('T')[0],
    department: 'consultation',
  });

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setTestimonials(mockTestimonials);
      setLoading(false);
    };
    fetchData();
  }, []);

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <i
          key={star}
          className={`bi ${star <= rating ? 'bi-star-fill text-yellow-400' : 'bi-star text-gray-300'}`}
        ></i>
      ))}
    </div>
  );

  const columns: TableColumn<Testimonial>[] = [
    {
      key: 'name',
      label: 'Patient',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
            {row.image ? (
              <img src={row.image} alt={row.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-secondary/10 flex items-center justify-center text-secondary font-bold">
                {row.name.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{row.name}</p>
            <p className="text-xs text-gray-500">{row.roleFr}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contentFr',
      label: 'Témoignage',
      render: (_, row) => (
        <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md truncate">
          "{row.contentFr}"
        </p>
      ),
    },
    {
      key: 'rating',
      label: 'Note',
      sortable: true,
      render: (_, row) => renderStars(row.rating),
    },
    {
      key: 'department',
      label: 'Service',
      sortable: true,
      render: (value) => {
        const dept = departments.find(d => d.id === value);
        return dept ? <Badge variant="secondary">{dept.label}</Badge> : <span className="text-gray-400">-</span>;
      },
    },
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      render: (value) => value ? (
        <span className="text-sm text-gray-500">
          {new Date(value as string).toLocaleDateString('fr-FR')}
        </span>
      ) : <span className="text-gray-400">-</span>,
    },
  ];

  const openCreateModal = () => {
    setEditingTestimonial(null);
    setFormData({
      name: '',
      role: 'Patient',
      roleFr: 'Patient',
      image: '',
      content: '',
      contentFr: '',
      rating: 5,
      date: new Date().toISOString().split('T')[0],
      department: 'consultation',
    });
    setShowModal(true);
  };

  const openEditModal = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial);
    setFormData(testimonial);
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingTestimonial) {
      setTestimonials(prev => prev.map(t =>
        t.id === editingTestimonial.id ? { ...t, ...formData } as Testimonial : t
      ));
    } else {
      const newTestimonial: Testimonial = {
        ...formData,
        id: Date.now().toString(),
      } as Testimonial;
      setTestimonials(prev => [...prev, newTestimonial]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce témoignage?')) {
      setTestimonials(prev => prev.filter(t => t.id !== id));
    }
  };

  // Stats
  const avgRating = testimonials.length > 0
    ? (testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Témoignages</h1>
          <p className="text-gray-500 mt-1">Gérez les témoignages patients affichés sur le site</p>
        </div>
        <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal}>
          Nouveau Témoignage
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-chat-quote text-blue-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{testimonials.length}</p>
              <p className="text-xs text-gray-500">Témoignages</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-star-fill text-yellow-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{avgRating}</p>
              <p className="text-xs text-gray-500">Note moyenne</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-emoji-smile text-green-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {testimonials.filter(t => t.rating >= 4).length}
              </p>
              <p className="text-xs text-gray-500">Avis positifs (4+)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={testimonials}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un témoignage..."
        emptyMessage="Aucun témoignage trouvé"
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
        title={editingTestimonial ? 'Modifier le Témoignage' : 'Nouveau Témoignage'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="secondary" onClick={handleSave}>
              {editingTestimonial ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {/* Patient Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom du patient *
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Marie Nshimirimana"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Photo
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
                placeholder="Glissez-déposez une photo ou cliquez pour sélectionner"
              />
            </div>
          </div>

          {/* Role */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rôle (Français)
              </label>
              <input
                type="text"
                value={formData.roleFr || ''}
                onChange={(e) => setFormData({ ...formData, roleFr: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Patient, Mère, etc."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Role (English)
              </label>
              <input
                type="text"
                value={formData.role || ''}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Testimonial Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Témoignage (Français) *
            </label>
            <textarea
              rows={4}
              value={formData.contentFr || ''}
              onChange={(e) => setFormData({ ...formData, contentFr: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              placeholder="Ce que le patient a dit..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Testimonial (English)
            </label>
            <textarea
              rows={4}
              value={formData.content || ''}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>

          {/* Rating, Department, Date */}
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Note *
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className={`text-2xl transition-colors ${
                      star <= (formData.rating || 0) ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-200'
                    }`}
                  >
                    <i className="bi bi-star-fill"></i>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Service
              </label>
              <select
                value={formData.department || ''}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                <option value="">Non spécifié</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date
              </label>
              <input
                type="date"
                value={formData.date || ''}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TestimonialsManagementPage;
