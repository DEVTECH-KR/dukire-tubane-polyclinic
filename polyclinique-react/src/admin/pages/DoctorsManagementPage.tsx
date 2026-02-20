import { useState, useEffect, useCallback, useMemo } from 'react';
import { DataTable, Badge, Button, Modal, DetailModal } from '../components/ui';
import { CloudinaryImageUpload } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { Staff, Education, Department, CreateStaffDto, AdminStaffStats } from '../../types';
import { useToast, useConfirm } from '../../components/common';
import { adminDoctorService, adminDepartmentService } from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';
import { DetailSection } from '../components/ui/DetailModal';

/**
 * Doctors/Staff Management Page
 * Full CRUD for managing medical team profiles displayed on the website
 * Includes filtering, statistics, and detail view
 */

const DoctorsManagementPage = () => {
  // Data state
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [stats, setStats] = useState<AdminStaffStats | null>(null);
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Staff | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Staff | null>(null);
  
  // Filter state
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination state
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20, total: 0, totalPages: 0 });
  
  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // Form state
  const [formData, setFormData] = useState<Partial<CreateStaffDto>>({
    name: '',
    title: '',
    titleFr: '',
    specialty: '',
    specialtyFr: '',
    credentials: '',
    experience: 0,
    image: '',
    departmentId: '',
    bio: '',
    bioFr: '',
    education: [],
    isSenior: false,
    isAvailable: true,
    isActive: true,
    order: 0,
    socialLinks: { email: '', linkedin: '' },
  });
  const [educationList, setEducationList] = useState<Education[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Fetch departments for dropdown
  const fetchDepartments = useCallback(async () => {
    try {
      const depts = await adminDepartmentService.getActiveForDropdown();
      setDepartments(depts);
    } catch (error) {
      console.error('Failed to load departments:', error);
      setDepartments([]);
    }
  }, []);

  // Fetch statistics
  const fetchStats = useCallback(async () => {
    try {
      const statsData = await adminDoctorService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, []);

  // Fetch doctors with filters
  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminDoctorService.getAll({
        page: pagination.page,
        pageSize: pagination.pageSize,
        search: searchQuery || undefined,
        departmentId: departmentFilter !== 'all' ? departmentFilter : undefined,
        isActive: statusFilter !== 'all' ? statusFilter === 'active' : undefined,
        isAvailable: availabilityFilter !== 'all' ? availabilityFilter === 'available' : undefined,
        sortBy: 'order',
        sortOrder: 'ASC',
      });
      setDoctors(response.items || []);
      setPagination(prev => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (error) {
      handleError(error);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, searchQuery, departmentFilter, statusFilter, availabilityFilter, handleError]);

  // Initial load
  useEffect(() => {
    fetchDepartments();
    fetchStats();
  }, [fetchDepartments, fetchStats]);

  // Fetch doctors when filters change
  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  // Reset page when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [departmentFilter, statusFilter, availabilityFilter, searchQuery]);

  // Table columns
  const columns: TableColumn<Staff>[] = useMemo(() => [
    {
      key: 'name',
      label: 'Médecin',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
            {row.image ? (
              <img src={row.image} alt={row.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-secondary/10 flex items-center justify-center text-secondary font-bold text-sm sm:text-base">
                {row.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-gray-900 dark:text-white text-sm sm:text-base truncate">{row.name}</p>
            <p className="text-xs text-gray-500 truncate">{row.credentials}</p>
            {/* Show specialty & dept on mobile since those columns are hidden */}
            <p className="text-xs text-secondary sm:hidden truncate">{row.specialtyFr}</p>
            <p className="text-[10px] text-gray-400 sm:hidden truncate">{row.department?.nameFr || ''}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'specialtyFr',
      label: 'Spécialité',
      sortable: true,
      hideOnMobile: true,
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
      hideOnMobile: true,
      render: (_, row) => {
        const deptName = row.department?.nameFr || 'Non assigné';
        return <Badge variant="secondary">{deptName}</Badge>;
      },
    },
    {
      key: 'experience',
      label: 'Exp.',
      sortable: true,
      hideOnMobile: true,
      render: (value) => <span>{String(value)} ans</span>,
    },
    {
      key: 'rating',
      label: 'Note',
      hideOnMobile: true,
      hideOnTablet: true,
      render: (_, row) => row.rating ? (
        <div className="flex items-center gap-1">
          <i className="bi bi-star-fill text-yellow-400"></i>
          <span className="font-medium">{row.rating}</span>
          <span className="text-xs text-gray-500">({row.totalReviews || 0})</span>
        </div>
      ) : <span className="text-gray-400">-</span>,
    },
    {
      key: 'isAvailable',
      label: 'Dispo.',
      hideOnMobile: true,
      render: (_, row) => (
        <Badge variant={row.isAvailable ? 'success' : 'warning'} dot>
          {row.isAvailable ? 'Disponible' : 'Indisponible'}
        </Badge>
      ),
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (_, row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'} dot>
          {row.isActive ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
  ], []);

  // Form validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      errors.name = 'Le nom est requis';
    }
    if (!formData.titleFr?.trim()) {
      errors.titleFr = 'Le titre (FR) est requis';
    }
    if (!formData.specialtyFr?.trim()) {
      errors.specialtyFr = 'La spécialité (FR) est requise';
    }
    if (!formData.departmentId) {
      errors.departmentId = 'Le département est requis';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Modal handlers
  const openCreateModal = () => {
    setEditingDoctor(null);
    // Calculate next order value based on current doctors count
    const nextOrder = doctors.length;
    setFormData({
      name: '',
      title: '',
      titleFr: '',
      specialty: '',
      specialtyFr: '',
      credentials: '',
      experience: 0,
      image: '',
      departmentId: '',
      bio: '',
      bioFr: '',
      education: [],
      isSenior: false,
      isAvailable: true,
      isActive: true,
      order: nextOrder,
      socialLinks: { email: '', linkedin: '' },
    });
    setEducationList([]);
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (doctor: Staff) => {
    setEditingDoctor(doctor);
    setFormData({
      name: doctor.name,
      title: doctor.title,
      titleFr: doctor.titleFr,
      specialty: doctor.specialty,
      specialtyFr: doctor.specialtyFr,
      credentials: doctor.credentials,
      experience: doctor.experience,
      image: doctor.image,
      departmentId: doctor.departmentId || doctor.department?.id || '',
      bio: doctor.bio,
      bioFr: doctor.bioFr,
      education: doctor.education || [],
      isSenior: doctor.isSenior,
      isAvailable: doctor.isAvailable,
      isActive: doctor.isActive,
      order: doctor.order,
      socialLinks: doctor.socialLinks || { email: '', linkedin: '' },
    });
    setEducationList(doctor.education || []);
    setFormErrors({});
    setShowModal(true);
  };

  const openDetailModal = (doctor: Staff) => {
    setSelectedDoctor(doctor);
    setShowDetailModal(true);
  };

  // Education handlers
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

  // CRUD handlers
  const handleSave = async () => {
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs du formulaire');
      return;
    }

    const validEducation = educationList.filter(e => e.institution && e.degree);
    setSaving(true);

    try {
      const dataToSave: CreateStaffDto = {
        name: formData.name || '',
        title: formData.title || '',
        titleFr: formData.titleFr || '',
        specialty: formData.specialty || '',
        specialtyFr: formData.specialtyFr || '',
        credentials: formData.credentials || '',
        experience: formData.experience || 0,
        image: formData.image,
        departmentId: formData.departmentId,
        bio: formData.bio,
        bioFr: formData.bioFr,
        education: validEducation,
        isSenior: formData.isSenior,
        isAvailable: formData.isAvailable,
        isActive: formData.isActive,
        order: formData.order,
        socialLinks: formData.socialLinks,
      };

      if (editingDoctor) {
        await adminDoctorService.update(editingDoctor.id, dataToSave);
        toast.success('Profil mis à jour avec succès');
      } else {
        await adminDoctorService.create(dataToSave);
        toast.success('Médecin créé avec succès');
      }
      
      setShowModal(false);
      fetchDoctors();
      fetchStats();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Supprimer le médecin',
      message: 'Êtes-vous sûr de vouloir supprimer ce profil? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });
    
    if (confirmed) {
      try {
        await adminDoctorService.delete(id);
        toast.success('Profil supprimé avec succès');
        fetchDoctors();
        fetchStats();
      } catch (error) {
        handleError(error);
      }
    }
  };

  const handleToggleActive = async (doctor: Staff) => {
    setActionLoading(doctor.id);
    try {
      await adminDoctorService.toggleActive(doctor.id);
      toast.success(doctor.isActive ? 'Médecin désactivé' : 'Médecin activé');
      fetchDoctors();
      fetchStats();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleAvailable = async (doctor: Staff) => {
    setActionLoading(doctor.id);
    try {
      await adminDoctorService.toggleAvailable(doctor.id);
      toast.success(doctor.isAvailable ? 'Médecin marqué indisponible' : 'Médecin marqué disponible');
      fetchDoctors();
    } catch (error) {
      handleError(error);
    } finally {
      setActionLoading(null);
    }
  };

  // Build detail modal sections
  const buildDetailSections = (doctor: Staff): DetailSection[] => {
    const sections: DetailSection[] = [
      {
        title: 'Informations Générales',
        icon: 'bi-person',
        fields: [
          { label: 'Nom complet', value: doctor.name },
          { label: 'Diplômes', value: doctor.credentials },
          { label: 'Titre (FR)', value: doctor.titleFr },
          { label: 'Title (EN)', value: doctor.title },
          { label: 'Spécialité (FR)', value: doctor.specialtyFr },
          { label: 'Specialty (EN)', value: doctor.specialty },
          { label: 'Département', value: doctor.department?.nameFr || 'Non assigné' },
          { label: 'Expérience', value: `${doctor.experience} ans` },
        ],
      },
      {
        title: 'Statut',
        icon: 'bi-toggle-on',
        fields: [
          {
            label: 'Statut',
            value: (
              <Badge variant={doctor.isActive ? 'success' : 'danger'} dot>
                {doctor.isActive ? 'Actif' : 'Inactif'}
              </Badge>
            ),
            type: 'custom',
          },
          {
            label: 'Disponibilité',
            value: (
              <Badge variant={doctor.isAvailable ? 'success' : 'warning'} dot>
                {doctor.isAvailable ? 'Disponible' : 'Indisponible'}
              </Badge>
            ),
            type: 'custom',
          },
          {
            label: 'Senior',
            value: (
              <Badge variant={doctor.isSenior ? 'info' : 'secondary'}>
                {doctor.isSenior ? 'Oui' : 'Non'}
              </Badge>
            ),
            type: 'custom',
          },
          { label: 'Ordre d\'affichage', value: String(doctor.order || 0) },
        ],
      },
    ];

    // Add rating section if available
    if (doctor.rating) {
      sections.push({
        title: 'Évaluation',
        icon: 'bi-star',
        fields: [
          {
            label: 'Note',
            value: (
              <div className="flex items-center gap-1">
                <i className="bi bi-star-fill text-yellow-400"></i>
                <span className="font-medium">{doctor.rating}</span>
              </div>
            ),
            type: 'custom',
          },
          { label: 'Nombre d\'avis', value: String(doctor.totalReviews || 0) },
        ],
      });
    }

    // Add bio section
    if (doctor.bio || doctor.bioFr) {
      sections.push({
        title: 'Biographie',
        icon: 'bi-file-text',
        fields: [
          { label: 'Biographie (FR)', value: doctor.bioFr, fullWidth: true },
          { label: 'Biography (EN)', value: doctor.bio, fullWidth: true },
        ],
      });
    }

    // Add education section
    if (doctor.education && doctor.education.length > 0) {
      sections.push({
        title: 'Formation',
        icon: 'bi-mortarboard',
        fields: [
          {
            label: 'Diplômes et formations',
            value: (
              <ul className="space-y-2">
                {doctor.education.map((edu, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <i className="bi bi-check-circle text-secondary mt-0.5"></i>
                    <div>
                      <p className="font-medium">{edu.degree}</p>
                      <p className="text-sm text-gray-500">{edu.institution}{edu.year ? ` (${edu.year})` : ''}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ),
            fullWidth: true,
            type: 'custom',
          },
        ],
      });
    }

    // Add contact section
    if (doctor.socialLinks?.email || doctor.socialLinks?.linkedin) {
      sections.push({
        title: 'Contact',
        icon: 'bi-envelope',
        fields: [
          { label: 'Email', value: doctor.socialLinks?.email },
          { label: 'LinkedIn', value: doctor.socialLinks?.linkedin },
        ],
      });
    }

    // Add metadata
    sections.push({
      title: 'Métadonnées',
      icon: 'bi-info-circle',
      fields: [
        { label: 'ID', value: doctor.id },
        { label: 'Créé le', value: doctor.createdAt ? new Date(doctor.createdAt).toLocaleDateString('fr-FR', { dateStyle: 'long' }) : '-' },
        { label: 'Modifié le', value: doctor.updatedAt ? new Date(doctor.updatedAt).toLocaleDateString('fr-FR', { dateStyle: 'long' }) : '-' },
      ],
    });

    return sections;
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Équipe Médicale</h1>
          <p className="text-sm sm:text-base text-gray-500 mt-0.5 sm:mt-1">Gérez les profils des médecins et du personnel médical</p>
        </div>
        <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal} className="w-full sm:w-auto">
          Nouveau Médecin
        </Button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                <i className="bi bi-people text-blue-600 dark:text-blue-400 text-sm sm:text-base"></i>
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                <p className="text-[10px] sm:text-xs text-gray-500">Total</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                <i className="bi bi-check-circle text-green-600 dark:text-green-400 text-sm sm:text-base"></i>
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{stats.active}</p>
                <p className="text-[10px] sm:text-xs text-gray-500">Actifs</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                <i className="bi bi-clock text-yellow-600 dark:text-yellow-400 text-sm sm:text-base"></i>
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{stats.available}</p>
                <p className="text-[10px] sm:text-xs text-gray-500">Disponibles</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                <i className="bi bi-award text-purple-600 dark:text-purple-400 text-sm sm:text-base"></i>
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{stats.seniors}</p>
                <p className="text-[10px] sm:text-xs text-gray-500">Seniors</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                <i className="bi bi-x-circle text-red-600 dark:text-red-400 text-sm sm:text-base"></i>
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{stats.inactive}</p>
                <p className="text-[10px] sm:text-xs text-gray-500">Inactifs</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                <i className="bi bi-calendar-check text-cyan-600 dark:text-cyan-400 text-sm sm:text-base"></i>
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{stats.averageExperience.toFixed(1)}</p>
                <p className="text-[10px] sm:text-xs text-gray-500 truncate">Exp. moy.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 shadow-sm space-y-3 sm:space-y-4">
        {/* Search */}
        <div className="relative">
          <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, spécialité..."
            className="w-full pl-10 pr-4 py-2 sm:py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm sm:text-base"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
          {/* Department Filter */}
          <div className="flex gap-1.5 sm:gap-2 flex-wrap items-center">
            <span className="text-xs sm:text-sm text-gray-500">Département:</span>
            <button
              onClick={() => setDepartmentFilter('all')}
              className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                departmentFilter === 'all' ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Tous
            </button>
            {departments.map((dept) => (
              <button
                key={dept.id}
                onClick={() => setDepartmentFilter(dept.id)}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  departmentFilter === dept.id ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {dept.nameFr}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex gap-1.5 sm:gap-2 flex-wrap items-center">
            <span className="text-xs sm:text-sm text-gray-500">Statut:</span>
            {(['all', 'active', 'inactive'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  statusFilter === status ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {status === 'all' ? 'Tous' : status === 'active' ? 'Actifs' : 'Inactifs'}
              </button>
            ))}
          </div>

          {/* Availability Filter */}
          <div className="flex gap-1.5 sm:gap-2 flex-wrap items-center">
            <span className="text-xs sm:text-sm text-gray-500">Dispo:</span>
            {(['all', 'available', 'unavailable'] as const).map((avail) => (
              <button
                key={avail}
                onClick={() => setAvailabilityFilter(avail)}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  availabilityFilter === avail ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {avail === 'all' ? 'Tous' : avail === 'available' ? 'Dispo' : 'Indispo'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={doctors}
        columns={columns}
        keyField="id"
        loading={loading}
        emptyMessage="Aucun médecin trouvé"
        onRowClick={openDetailModal}
        pagination={{
          currentPage: pagination.page,
          totalPages: pagination.totalPages,
          totalItems: pagination.total,
          itemsPerPage: pagination.pageSize,
        }}
        onPageChange={(page: number) => setPagination(prev => ({ ...prev, page }))}
        actions={(row) => (
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); openDetailModal(row); }}
              className="p-1.5 sm:p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              title="Voir les détails"
            >
              <i className="bi bi-eye text-gray-500 text-sm sm:text-base"></i>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleToggleAvailable(row); }}
              className="p-1.5 sm:p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg hidden sm:block"
              title={row.isAvailable ? 'Marquer indisponible' : 'Marquer disponible'}
              disabled={actionLoading === row.id}
            >
              {actionLoading === row.id ? (
                <i className="bi bi-hourglass-split text-gray-400 animate-spin text-sm sm:text-base"></i>
              ) : (
                <i className={`bi ${row.isAvailable ? 'bi-clock' : 'bi-clock-fill'} ${row.isAvailable ? 'text-green-500' : 'text-yellow-500'} text-sm sm:text-base`}></i>
              )}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleToggleActive(row); }}
              className="p-1.5 sm:p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg hidden sm:block"
              title={row.isActive ? 'Désactiver' : 'Activer'}
              disabled={actionLoading === row.id}
            >
              {actionLoading === row.id ? (
                <i className="bi bi-hourglass-split text-gray-400 animate-spin text-sm sm:text-base"></i>
              ) : (
                <i className={`bi ${row.isActive ? 'bi-eye-fill' : 'bi-eye-slash'} ${row.isActive ? 'text-green-500' : 'text-gray-400'} text-sm sm:text-base`}></i>
              )}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); openEditModal(row); }}
              className="p-1.5 sm:p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              title="Modifier"
            >
              <i className="bi bi-pencil text-gray-500 text-sm sm:text-base"></i>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}
              className="p-1.5 sm:p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
              title="Supprimer"
            >
              <i className="bi bi-trash text-red-500 text-sm sm:text-base"></i>
            </button>
          </div>
        )}
      />

      {/* Detail Modal */}
      {selectedDoctor && (
        <DetailModal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title={selectedDoctor.name}
          subtitle={`${selectedDoctor.specialtyFr} • ${selectedDoctor.department?.nameFr || 'Non assigné'}`}
          image={selectedDoctor.image}
          badge={{
            label: selectedDoctor.isActive ? 'Actif' : 'Inactif',
            variant: selectedDoctor.isActive ? 'success' : 'danger',
          }}
          sections={buildDetailSections(selectedDoctor)}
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
                  openEditModal(selectedDoctor);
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
        title={editingDoctor ? 'Modifier le Profil' : 'Nouveau Médecin'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={saving}>Annuler</Button>
            <Button variant="secondary" onClick={handleSave} loading={saving} disabled={saving}>
              {editingDoctor ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-4 sm:space-y-6 max-h-[65vh] sm:max-h-[70vh] overflow-y-auto pr-1 sm:pr-2 -mr-1 sm:-mr-2">
          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Nom complet *
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base ${formErrors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                placeholder="Dr. Jean-Pierre Habimana"
              />
              {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Diplômes / Certifications
              </label>
              <input
                type="text"
                value={formData.credentials || ''}
                onChange={(e) => setFormData({ ...formData, credentials: e.target.value })}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
                placeholder="MD, MPH, FACS"
              />
            </div>
          </div>

          {/* Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Titre (Français) *
              </label>
              <input
                type="text"
                value={formData.titleFr || ''}
                onChange={(e) => setFormData({ ...formData, titleFr: e.target.value })}
                className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base ${formErrors.titleFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                placeholder="Directeur Médical"
              />
              {formErrors.titleFr && <p className="text-red-500 text-xs mt-1">{formErrors.titleFr}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Title (English)
              </label>
              <input
                type="text"
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
                placeholder="Medical Director"
              />
            </div>
          </div>

          {/* Specialty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Spécialité (Français) *
              </label>
              <input
                type="text"
                value={formData.specialtyFr || ''}
                onChange={(e) => setFormData({ ...formData, specialtyFr: e.target.value })}
                className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base ${formErrors.specialtyFr ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                placeholder="Médecine Interne"
              />
              {formErrors.specialtyFr && <p className="text-red-500 text-xs mt-1">{formErrors.specialtyFr}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Specialty (English)
              </label>
              <input
                type="text"
                value={formData.specialty || ''}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
                placeholder="Internal Medicine"
              />
            </div>
          </div>

          {/* Department & Experience */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Département *
              </label>
              <select
                value={formData.departmentId || ''}
                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base ${formErrors.departmentId ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
              >
                <option value="">Sélectionner un département</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.nameFr}</option>
                ))}
              </select>
              {formErrors.departmentId && <p className="text-red-500 text-xs mt-1">{formErrors.departmentId}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Années d'expérience
              </label>
              <input
                type="number"
                min="0"
                value={formData.experience || 0}
                onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
              />
            </div>
          </div>

          {/* Order */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Ordre d'affichage
              </label>
              <input
                type="number"
                min="0"
                value={formData.order || 0}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
              />
              <p className="text-xs text-gray-500 mt-1">Plus le nombre est petit, plus le médecin apparaît en premier</p>
            </div>
          </div>

          {/* Bio */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Biographie (Français)
              </label>
              <textarea
                rows={3}
                value={formData.bioFr || ''}
                onChange={(e) => setFormData({ ...formData, bioFr: e.target.value })}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Biography (English)
              </label>
              <textarea
                rows={3}
                value={formData.bio || ''}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
              />
            </div>
          </div>

          {/* Photo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
              Photo
            </label>
            <CloudinaryImageUpload
              value={formData.image}
              onChange={(url) => setFormData({ ...formData, image: url || '' })}
              folder="doctors"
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
            <div className="space-y-2 sm:space-y-3">
              {educationList.map((edu, index) => (
                <div key={index} className="flex gap-2 items-start p-2 sm:p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                    className="p-1.5 sm:p-2 text-red-500 hover:bg-red-50 rounded-lg flex-shrink-0"
                  >
                    <i className="bi bi-x-lg text-sm"></i>
                  </button>
                </div>
              ))}
              {educationList.length === 0 && (
                <p className="text-sm text-gray-500 italic">Aucune formation ajoutée</p>
              )}
            </div>
          </div>

          {/* Social Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                Email professionnel
              </label>
              <input
                type="email"
                value={formData.socialLinks?.email || ''}
                onChange={(e) => setFormData({ ...formData, socialLinks: { ...formData.socialLinks, email: e.target.value } })}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                LinkedIn
              </label>
              <input
                type="url"
                value={formData.socialLinks?.linkedin || ''}
                onChange={(e) => setFormData({ ...formData, socialLinks: { ...formData.socialLinks, linkedin: e.target.value } })}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
              />
            </div>
          </div>

          {/* Options */}
          <div className="flex flex-wrap gap-6">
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
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive !== false}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Actif</span>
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
