import { useEffect, useState } from 'react';
import AOS from 'aos';
import { Link } from 'react-router-dom';
import { PageTitle } from '../components/common';
import { Staff } from '../types';
import { staffService } from '../services';

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Staff[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    loadDoctors();
  }, []);

  useEffect(() => {
    filterDoctors();
  }, [searchQuery, selectedDepartment, doctors]);

  const loadDoctors = async () => {
    try {
      const data = await staffService.getAll();
      setDoctors(data);
      setFilteredDoctors(data);
    } catch (error) {
      console.error('Error loading doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterDoctors = () => {
    let filtered = doctors;

    if (selectedDepartment !== 'all') {
      filtered = filtered.filter((d) => d.department === selectedDepartment);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.name.toLowerCase().includes(query) ||
          d.specialty.toLowerCase().includes(query) ||
          d.specialtyFr.toLowerCase().includes(query)
      );
    }

    setFilteredDoctors(filtered);
  };

  const departments = [
    { id: 'all', name: 'Tous' },
    { id: 'consultation', name: 'Consultation' },
    { id: 'maternity', name: 'Maternité' },
    { id: 'hospitalization', name: 'Hospitalisation' },
    { id: 'laboratory', name: 'Laboratoire' },
  ];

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
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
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
                {dept.name}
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
              <p className="text-gray-500">Aucun résultat trouvé.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredDoctors.map((doctor, index) => (
                <div
                  key={doctor.id}
                  className="doctor-card"
                  data-aos="fade-up"
                  data-aos-delay={50 * ((index % 8) + 1)}
                >
                  <div className="doctor-media relative h-64">
                    <img
                      src={doctor.image}
                      alt={doctor.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {doctor.isSenior && (
                      <span className="absolute top-3 left-3 px-2 py-1 bg-secondary text-white text-xs rounded-full">
                        Senior
                      </span>
                    )}
                    {doctor.isAvailable && (
                      <span className="absolute top-3 right-3 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                    )}
                  </div>
                  <div className="p-5">
                    <h4 className="font-semibold text-primary text-lg">{doctor.name}</h4>
                    <p className="text-secondary text-sm mb-2">{doctor.specialtyFr}</p>
                    <p className="text-gray-500 text-xs mb-3">
                      {doctor.credentials} • {doctor.experience} ans
                    </p>
                    {doctor.rating && (
                      <div className="flex items-center gap-1 mb-4">
                        <div className="flex text-yellow-400 text-sm">
                          {[...Array(5)].map((_, i) => (
                            <i
                              key={i}
                              className={`bi ${
                                i < Math.floor(doctor.rating!.score)
                                  ? 'bi-star-fill'
                                  : 'bi-star'
                              }`}
                            ></i>
                          ))}
                        </div>
                        <span className="text-xs text-gray-500">
                          ({doctor.rating.totalReviews})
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
                      <Link
                        to={`/doctors/${doctor.id}`}
                        className="flex-1 btn-secondary text-xs py-2 text-center"
                      >
                        Profil
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default DoctorsPage;
