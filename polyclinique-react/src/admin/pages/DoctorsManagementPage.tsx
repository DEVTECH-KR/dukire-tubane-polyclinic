import { useState, useEffect } from 'react';
import { DataTable, Badge, Button, Modal, ImageUpload } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { Staff, Education } from '../../types';
import { useToast, useConfirm } from '../../components/common';

/**
 * Doctors/Staff Management Page
 * Full CRUD for managing medical team profiles displayed on the website
 * Data structure aligned with front-office Staff type
 */

// Mock data aligned with mockData.ts
const mockDoctors: Staff[] = [
  {
    id: '1',
    name: 'Dr. Jean-Pierre Habimana',
    title: 'Medical Director',
    titleFr: 'Directeur Médical',
    specialty: 'Internal Medicine',
    specialtyFr: 'Médecine Interne',
    credentials: 'MD, MPH',
    experience: 15,
    image: '/assets/img/team/doctor-1.webp',
    department: 'consultation',
    bio: 'Experienced physician with expertise in internal medicine.',
    bioFr: 'Médecin expérimenté spécialisé en médecine interne.',
    education: [
      { institution: 'Université du Burundi', degree: 'Doctorat en Médecine', year: 2008 },
      { institution: 'Johns Hopkins University', degree: 'Master in Public Health', year: 2012 },
    ],
    rating: { score: 4.9, totalReviews: 156 },
    isSenior: true,
    isAvailable: true,
    socialLinks: { linkedin: 'https://linkedin.com/in/habimana', email: 'habimana@clinic.bi' },
  },
  {
    id: '2',
    name: 'Dr. Marie Uwimana',
    title: 'OB-GYN Specialist',
    titleFr: 'Spécialiste Gynécologue-Obstétricienne',
    specialty: 'Obstetrics & Gynecology',
    specialtyFr: 'Obstétrique & Gynécologie',
    credentials: 'MD, FRCOG',
    experience: 12,
    image: '/assets/img/team/doctor-2.webp',
    department: 'maternity',
    bioFr: 'Spécialiste en santé de la femme et soins maternels.',
    education: [
      { institution: 'Université du Burundi', degree: 'Doctorat en Médecine', year: 2010 },
    ],
    rating: { score: 4.8, totalReviews: 203 },
    isSenior: true,
    isAvailable: true,
  },
  {
    id: '3',
    name: 'Dr. Patrick Ndayisaba',
    title: 'Surgeon',
    titleFr: 'Chirurgien',
    specialty: 'General Surgery',
    specialtyFr: 'Chirurgie Générale',
    credentials: 'MD, FACS',
    experience: 10,
    image: '/assets/img/team/doctor-3.webp',
    department: 'minor-surgery',
    bioFr: 'Chirurgien qualifié spécialisé dans les interventions mineures.',
    education: [],
    rating: { score: 4.7, totalReviews: 98 },
    isSenior: false,
    isAvailable: true,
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

const DoctorsManagementPage = () => {
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Staff | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState('all');

  // Form state
  const [formData, setFormData] = useState<Partial<Staff>>({
    name: '',
    title: '',
    titleFr: '',
    specialty: '',
    specialtyFr: '',
    credentials: '',
    experience: 0,
    image: '',
    department: 'consultation',
    bio: '',
    bioFr: '',
    education: [],
    isSenior: false,
    isAvailable: true,
    socialLinks: {},
  });
  const [educationList, setEducationList] = useState<Education[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setDoctors(mockDoctors);
      setLoading(false);
    };
    fetchData();
  }, []);

  const columns: TableColumn<Staff>[] = [
    {
      key: 'name',
      label: 'Médecin',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden">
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
            <p className="text-xs text-gray-500">{row.credentials}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'specialtyFr',
      label: 'Spécialité',
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-medium">{row.specialtyFr}</p>
          <p className="text-xs text-gray-500">{row.titleFr}</p>
        </div>
      ),
    },
    {
      key: 'department',
      label: 'Département',
      sortable: true,
      render: (value) => {
        const dept = departments.find(d => d.id === value);
        return <Badge variant="secondary">{dept?.label || String(value)}</Badge>;
      },
    },
    {
      key: 'experience',
      label: 'Expérience',
      sortable: true,
      render: (value) => <span>{String(value)} ans</span>,
    },
    {
      key: 'rating',
      label: 'Note',
      render: (_, row) => row.rating ? (
        <div className="flex items-center gap-1">
          <i className="bi bi-star-fill text-yellow-400"></i>
          <span className="font-medium">{row.rating.score}</span>
          <span className="text-xs text-gray-500">({row.rating.totalReviews})</span>
        </div>
      ) : <span className="text-gray-400">-</span>,
    },
    {
      key: 'isAvailable',
      label: 'Statut',
      render: (_, row) => (
        <Badge variant={row.isAvailable ? 'success' : 'default'} dot>
          {row.isAvailable ? 'Disponible' : 'Indisponible'}
        </Badge>
      ),
    },
  ];

  const filteredDoctors = departmentFilter === 'all'
    ? doctors
    : doctors.filter(d => d.department === departmentFilter);

  const openCreateModal = () => {
    setEditingDoctor(null);
    setFormData({
      name: '',
      title: '',
      titleFr: '',
      specialty: '',
      specialtyFr: '',
      credentials: '',
      experience: 0,
      image: '',
      department: 'consultation',
      bio: '',
      bioFr: '',
      education: [],
      isSenior: false,
      isAvailable: true,
      socialLinks: { email: '', linkedin: '' },
    });
    setEducationList([]);
    setShowModal(true);
  };

  const openEditModal = (doctor: Staff) => {
    setEditingDoctor(doctor);
    setFormData(doctor);
    setEducationList(doctor.education || []);
    setShowModal(true);
  };

  const addEducation = () => {
    setEducationList([...educationList, { institution: '', degree: '', year: undefined }]);
  };

  const updateEducation = (index: number, field: keyof Education, value: string | number) => {
    const updated = [...educationList];
    updated[index] = { ...updated[index], [field]: value };
    setEducationList(updated);
  };

  const removeEducation = (index: number) => {
    setEducationList(educationList.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const validEducation = educationList.filter(e => e.institution && e.degree);

    if (editingDoctor) {
      setDoctors(prev => prev.map(d =>
        d.id === editingDoctor.id
          ? { ...d, ...formData, education: validEducation } as Staff
          : d
      ));
    } else {
      const newDoctor: Staff = {
        ...formData,
        id: Date.now().toString(),
        education: validEducation,
      } as Staff;
      setDoctors(prev => [...prev, newDoctor]);
    }
    setShowModal(false);
  };

  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Supprimer le médecin',
      message: 'Êtes-vous sûr de vouloir supprimer ce profil? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });
    
    if (confirmed) {
      setDoctors(prev => prev.filter(d => d.id !== id));
      toast.success('Profil supprimé avec succès');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Équipe Médicale</h1>
          <p className="text-gray-500 mt-1">Gérez les profils des médecins et du personnel médical</p>
        </div>
        <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal}>
          Nouveau Médecin
        </Button>
      </div>

      {/* Department Filters */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setDepartmentFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            departmentFilter === 'all' ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
          }`}
        >
          Tous ({doctors.length})
        </button>
        {departments.map((dept) => {
          const count = doctors.filter(d => d.department === dept.id).length;
          if (count === 0) return null;
          return (
            <button
              key={dept.id}
              onClick={() => setDepartmentFilter(dept.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                departmentFilter === dept.id ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
              }`}
            >
              {dept.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Data Table */}
      <DataTable
        data={filteredDoctors}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un médecin..."
        emptyMessage="Aucun médecin trouvé"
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
        title={editingDoctor ? 'Modifier le Profil' : 'Nouveau Médecin'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="secondary" onClick={handleSave}>
              {editingDoctor ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom complet *
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Dr. Jean-Pierre Habimana"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Diplômes / Certifications
              </label>
              <input
                type="text"
                value={formData.credentials || ''}
                onChange={(e) => setFormData({ ...formData, credentials: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="MD, MPH, FACS"
              />
            </div>
          </div>

          {/* Title */}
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
                placeholder="Directeur Médical"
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
                placeholder="Medical Director"
              />
            </div>
          </div>

          {/* Specialty */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Spécialité (Français) *
              </label>
              <input
                type="text"
                value={formData.specialtyFr || ''}
                onChange={(e) => setFormData({ ...formData, specialtyFr: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Médecine Interne"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Specialty (English)
              </label>
              <input
                type="text"
                value={formData.specialty || ''}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Internal Medicine"
              />
            </div>
          </div>

          {/* Department & Experience */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Département *
              </label>
              <select
                value={formData.department || 'consultation'}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Années d'expérience
              </label>
              <input
                type="number"
                min="0"
                value={formData.experience || 0}
                onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Bio */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Biographie (Français)
              </label>
              <textarea
                rows={3}
                value={formData.bioFr || ''}
                onChange={(e) => setFormData({ ...formData, bioFr: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Biography (English)
              </label>
              <textarea
                rows={3}
                value={formData.bio || ''}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Photo */}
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

          {/* Education */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Formation
              </label>
              <Button size="sm" variant="outline" icon="bi-plus" onClick={addEducation}>
                Ajouter
              </Button>
            </div>
            <div className="space-y-3">
              {educationList.map((edu, index) => (
                <div key={index} className="flex gap-2 items-start p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="flex-1 grid md:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                      placeholder="Institution"
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                    />
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                      placeholder="Diplôme"
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                    />
                    <input
                      type="number"
                      value={edu.year || ''}
                      onChange={(e) => updateEducation(index, 'year', parseInt(e.target.value))}
                      placeholder="Année"
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEducation(index)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Social Links */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email professionnel
              </label>
              <input
                type="email"
                value={formData.socialLinks?.email || ''}
                onChange={(e) => setFormData({ ...formData, socialLinks: { ...formData.socialLinks, email: e.target.value } })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                LinkedIn
              </label>
              <input
                type="url"
                value={formData.socialLinks?.linkedin || ''}
                onChange={(e) => setFormData({ ...formData, socialLinks: { ...formData.socialLinks, linkedin: e.target.value } })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Options */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isSenior || false}
                onChange={(e) => setFormData({ ...formData, isSenior: e.target.checked })}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Médecin senior</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isAvailable !== false}
                onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Disponible</span>
            </label>
          </div>
        </div>
      </Modal>

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default DoctorsManagementPage;
