import { useEffect, useState, useMemo } from 'react';
import AOS from 'aos';
import { Link } from 'react-router-dom';
import { PageTitle } from '../components/common';
import { Staff, Department } from '../types';
import { staffService, departmentService } from '../services';

/**
 * DoctorsPage Component
 * Displays all doctors with filtering by department and search
 * Includes a professional profile modal for viewing doctor details
 */

const DoctorsPage = () => {
  // Data state
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  
  // Profile modal state
  const [selectedDoctor, setSelectedDoctor] = useState<Staff | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load doctors and departments in parallel
      const [doctorsData, departmentsData] = await Promise.all([
        staffService.getAll(),
        departmentService.getAll(),
      ]);
      setDoctors(doctorsData);
      setDepartments(departmentsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter doctors based on search and department
  const filteredDoctors = useMemo(() => {
    let filtered = doctors;

    // Filter by department (using departmentId or department.id)
    if (selectedDepartment !== 'all') {
      filtered = filtered.filter((d) => {
        const doctorDeptId = d.departmentId || d.department?.id;
        return doctorDeptId === selectedDepartment;
      });
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.name.toLowerCase().includes(query) ||
          d.specialty?.toLowerCase().includes(query) ||
          d.specialtyFr?.toLowerCase().includes(query) ||
          d.credentials?.toLowerCase().includes(query)
      );
    }

    // Sort by order
    return filtered.sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [doctors, selectedDepartment, searchQuery]);

  // Get department counts for filter pills
  const departmentCounts = useMemo(() => {
    const counts: Record<string, number> = { all: doctors.length };
    departments.forEach((dept) => {
      counts[dept.id] = doctors.filter((d) => {
        const doctorDeptId = d.departmentId || d.department?.id;
        return doctorDeptId === dept.id;
      }).length;
    });
    return counts;
  }, [doctors, departments]);

  // Open profile modal
  const openProfileModal = (doctor: Staff) => {
    setSelectedDoctor(doctor);
    setShowProfileModal(true);
  };

  // Close profile modal
  const closeProfileModal = () => {
    setShowProfileModal(false);
    setSelectedDoctor(null);
  };

  // Render star rating
  const renderStars = (rating: number) => {
    return (
      <div className="flex text-yellow-400 text-sm">
        {[...Array(5)].map((_, i) => (
          <i
            key={i}
            className={`bi ${i < Math.floor(rating) ? 'bi-star-fill' : 'bi-star'}`}
          ></i>
        ))}
      </div>
    );
  };

  // Get department name for a doctor
  const getDepartmentName = (doctor: Staff): string => {
    if (doctor.department?.nameFr) {
      return doctor.department.nameFr;
    }
    const dept = departments.find((d) => d.id === doctor.departmentId);
    return dept?.nameFr || 'Non assigné';
  };

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Médecins' },
  ];

  return (
    <>
      <PageTitle
        title="Médecins"
        description="Rencontrez notre équipe de professionnels de santé qualifiés et dévoués."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-card p-6 mb-10" data-aos="fade-up">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rechercher
                </label>
                <div className="relative">
                  <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                  <input
                    type="text"
                    placeholder="Nom ou spécialité..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="form-control pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Département
                </label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="form-select"
                >
                  <option value="all">Tous les départements</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.nameFr}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDepartment('all');
                  }}
                  className="btn-secondary w-full"
                >
                  Réinitialiser
                </button>
              </div>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 mb-8" data-aos="fade-up" data-aos-delay="100">
            <button
              onClick={() => setSelectedDepartment('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedDepartment === 'all'
                  ? 'bg-secondary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Tous ({departmentCounts.all || 0})
            </button>
            {departments.map((dept) => (
              <button
                key={dept.id}
                onClick={() => setSelectedDepartment(dept.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedDepartment === dept.id
                    ? 'bg-secondary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {dept.nameFr} ({departmentCounts[dept.id] || 0})
              </button>
            ))}
          </div>

          {/* Doctors Grid */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-20">
              <i className="bi bi-search text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">Aucun médecin trouvé.</p>
              {(searchQuery || selectedDepartment !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDepartment('all');
                  }}
                  className="mt-4 text-secondary hover:underline"
                >
                  Réinitialiser les filtres
                </button>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredDoctors.map((doctor, index) => (
                <div
                  key={doctor.id}
                  className="doctor-card bg-white rounded-xl shadow-card overflow-hidden hover:shadow-lg transition-shadow"
                  data-aos="fade-up"
                  data-aos-delay={50 * ((index % 8) + 1)}
                >
                  <div className="doctor-media relative h-64">
                    {doctor.image ? (
                      <img
                        src={doctor.image}
                        alt={doctor.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <i className="bi bi-person text-6xl text-gray-400"></i>
                      </div>
                    )}
                    {doctor.isSenior && (
                      <span className="absolute top-3 left-3 px-2 py-1 bg-secondary text-white text-xs rounded-full">
                        Senior
                      </span>
                    )}
                    {doctor.isAvailable && (
                      <span className="absolute top-3 right-3 w-3 h-3 bg-green-500 rounded-full border-2 border-white" title="Disponible"></span>
                    )}
                  </div>
                  <div className="p-5">
                    <h4 className="font-semibold text-primary text-lg">{doctor.name}</h4>
                    <p className="text-secondary text-sm mb-1">{doctor.specialtyFr}</p>
                    <p className="text-gray-500 text-xs mb-2">{getDepartmentName(doctor)}</p>
                    <p className="text-gray-500 text-xs mb-3">
                      {doctor.credentials} • {doctor.experience} ans d'expérience
                    </p>
                    {doctor.rating && (
                      <div className="flex items-center gap-1 mb-4">
                        {renderStars(typeof doctor.rating === 'number' ? doctor.rating : doctor.rating)}
                        <span className="text-xs text-gray-500">
                          ({doctor.totalReviews || 0} avis)
                        </span>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Link
                        to="/appointment"
                        className="flex-1 btn-primary text-xs py-2 text-center"
                      >
                        Rendez-vous
                      </Link>
                      <button
                        onClick={() => openProfileModal(doctor)}
                        className="flex-1 btn-secondary text-xs py-2 text-center"
                      >
                        Profil
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Doctor Profile Modal */}
      {showProfileModal && selectedDoctor && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={closeProfileModal}
          ></div>

          {/* Modal */}
          <div className="flex min-h-full items-center justify-center p-2 sm:p-4">
            <div
              className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-2 sm:mx-0"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={closeProfileModal}
                className="absolute top-2 right-2 sm:top-4 sm:right-4 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors z-10"
                aria-label="Fermer"
              >
                <i className="bi bi-x-lg text-gray-600"></i>
              </button>

              {/* Header with image */}
              <div className="relative h-32 sm:h-48 bg-gradient-to-r from-primary to-secondary">
                <div className="absolute -bottom-12 sm:-bottom-16 left-4 sm:left-8">
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white overflow-hidden bg-white shadow-lg">
                    {selectedDoctor.image ? (
                      <img
                        src={selectedDoctor.image}
                        alt={selectedDoctor.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <i className="bi bi-person text-4xl text-gray-400"></i>
                      </div>
                    )}
                  </div>
                </div>
                {/* Badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                  {selectedDoctor.isSenior && (
                    <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-sm rounded-full">
                      <i className="bi bi-award mr-1"></i> Senior
                    </span>
                  )}
                  {selectedDoctor.isAvailable && (
                    <span className="px-3 py-1 bg-green-500/80 backdrop-blur-sm text-white text-sm rounded-full">
                      <i className="bi bi-check-circle mr-1"></i> Disponible
                    </span>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="pt-16 sm:pt-20 px-4 sm:px-8 pb-6 sm:pb-8">
                {/* Name and title */}
                <div className="mb-4 sm:mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold text-primary">{selectedDoctor.name}</h2>
                  <p className="text-secondary font-medium text-sm sm:text-base">{selectedDoctor.titleFr}</p>
                  <p className="text-gray-500 text-xs sm:text-sm">{selectedDoctor.specialtyFr}</p>
                </div>

                {/* Quick info */}
                <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-6 sm:mb-8">
                  <div className="bg-gray-50 rounded-lg sm:rounded-xl p-2 sm:p-4 text-center">
                    <i className="bi bi-building text-lg sm:text-2xl text-secondary mb-1 sm:mb-2 block"></i>
                    <p className="text-[10px] sm:text-xs text-gray-500">Département</p>
                    <p className="font-medium text-xs sm:text-sm truncate">{getDepartmentName(selectedDoctor)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg sm:rounded-xl p-2 sm:p-4 text-center">
                    <i className="bi bi-calendar-check text-lg sm:text-2xl text-secondary mb-1 sm:mb-2 block"></i>
                    <p className="text-[10px] sm:text-xs text-gray-500">Expérience</p>
                    <p className="font-medium text-xs sm:text-sm">{selectedDoctor.experience} ans</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg sm:rounded-xl p-2 sm:p-4 text-center">
                    <i className="bi bi-mortarboard text-lg sm:text-2xl text-secondary mb-1 sm:mb-2 block"></i>
                    <p className="text-[10px] sm:text-xs text-gray-500">Diplômes</p>
                    <p className="font-medium text-xs sm:text-sm truncate">{selectedDoctor.credentials || '-'}</p>
                  </div>
                  {selectedDoctor.rating && (
                    <div className="bg-gray-50 rounded-lg sm:rounded-xl p-2 sm:p-4 text-center">
                      <i className="bi bi-star-fill text-lg sm:text-2xl text-yellow-400 mb-1 sm:mb-2 block"></i>
                      <p className="text-[10px] sm:text-xs text-gray-500">Note</p>
                      <p className="font-medium text-xs sm:text-sm">
                        {typeof selectedDoctor.rating === 'number' ? selectedDoctor.rating : selectedDoctor.rating} / 5
                        <span className="text-[10px] sm:text-xs text-gray-400 ml-1">({selectedDoctor.totalReviews || 0})</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Biography */}
                {selectedDoctor.bioFr && (
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-primary mb-3 flex items-center gap-2">
                      <i className="bi bi-person-lines-fill text-secondary"></i>
                      Biographie
                    </h3>
                    <p className="text-gray-600 leading-relaxed">{selectedDoctor.bioFr}</p>
                  </div>
                )}

                {/* Education */}
                {selectedDoctor.education && selectedDoctor.education.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-primary mb-3 flex items-center gap-2">
                      <i className="bi bi-mortarboard text-secondary"></i>
                      Formation
                    </h3>
                    <div className="space-y-3">
                      {selectedDoctor.education.map((edu, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                            <i className="bi bi-book text-secondary"></i>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{edu.degree}</p>
                            <p className="text-sm text-gray-500">
                              {edu.institution}
                              {edu.year && <span className="ml-2">({edu.year})</span>}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contact */}
                {(selectedDoctor.socialLinks?.email || selectedDoctor.socialLinks?.linkedin) && (
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-primary mb-3 flex items-center gap-2">
                      <i className="bi bi-envelope text-secondary"></i>
                      Contact
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {selectedDoctor.socialLinks?.email && (
                        <a
                          href={`mailto:${selectedDoctor.socialLinks.email}`}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          <i className="bi bi-envelope text-secondary"></i>
                          <span className="text-sm">{selectedDoctor.socialLinks.email}</span>
                        </a>
                      )}
                      {selectedDoctor.socialLinks?.linkedin && (
                        <a
                          href={selectedDoctor.socialLinks.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                        >
                          <i className="bi bi-linkedin"></i>
                          <span className="text-sm">LinkedIn</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-4 pt-4 border-t border-gray-200">
                  <Link
                    to="/appointment"
                    className="flex-1 btn-primary py-3 text-center flex items-center justify-center gap-2"
                  >
                    <i className="bi bi-calendar-plus"></i>
                    Prendre Rendez-vous
                  </Link>
                  <button
                    onClick={closeProfileModal}
                    className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DoctorsPage;
