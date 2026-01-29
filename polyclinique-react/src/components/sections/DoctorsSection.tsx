import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Staff } from '../../types';
import { staffService } from '../../services';
import { SectionTitle } from '../common';

interface DoctorsSectionProps {
  limit?: number;
  showTitle?: boolean;
}

const DoctorsSection = ({ limit = 6, showTitle = true }: DoctorsSectionProps) => {
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const data = await staffService.getFeatured(limit);
        setDoctors(data);
      } catch (error) {
        console.error('Error loading doctors:', error);
      } finally {
        setLoading(false);
      }
    };
    loadDoctors();
  }, [limit]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  return (
    <section className="section bg-gray-50">
      <div className="container mx-auto px-4">
        {showTitle && (
          <SectionTitle
            title="Notre Équipe Médicale"
            subtitle="Des professionnels de santé qualifiés et dévoués à votre service"
          />
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor, index) => (
            <div
              key={doctor.id}
              className="doctor-card"
              data-aos="fade-up"
              data-aos-delay={100 * (index + 1)}
            >
              <div className="doctor-media relative">
                <img
                  src={doctor.image}
                  alt={doctor.name}
                  className="w-full h-64 object-cover"
                  loading="lazy"
                />
                {doctor.isSenior && (
                  <span className="absolute top-4 left-4 px-3 py-1 bg-secondary text-white text-xs rounded-full">
                    Senior
                  </span>
                )}
                {doctor.isAvailable && (
                  <span className="absolute top-4 right-4 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                )}
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-primary mb-1">{doctor.name}</h3>
                <p className="text-secondary font-medium mb-2">{doctor.specialtyFr}</p>
                <p className="text-gray-500 text-sm mb-4">
                  {doctor.credentials} • {doctor.experience} ans d'expérience
                </p>
                {doctor.rating && (
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <i
                          key={i}
                          className={`bi bi-star${
                            i < Math.floor(doctor.rating!.score) ? '-fill' : ''
                          }`}
                        ></i>
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      {doctor.rating.score} ({doctor.rating.totalReviews} avis)
                    </span>
                  </div>
                )}
                <div className="flex gap-2">
                  <Link
                    to="/appointment"
                    className="flex-1 btn-primary text-center text-sm py-2"
                  >
                    Rendez-vous
                  </Link>
                  <Link
                    to={`/doctors/${doctor.id}`}
                    className="flex-1 btn-secondary text-center text-sm py-2"
                  >
                    Profil
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10" data-aos="fade-up">
          <Link to="/doctors" className="btn-primary">
            Voir Toute l'Équipe
            <i className="bi bi-arrow-right ml-2"></i>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default DoctorsSection;
