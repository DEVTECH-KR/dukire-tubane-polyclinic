import { useEffect, useState } from 'react';
import AOS from 'aos';
import { Link } from 'react-router-dom';
import { PageTitle } from '../components/common';
import { Service, ServiceStats } from '../types';
import { serviceService } from '../services';

const ServicesPage = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [stats, setStats] = useState<ServiceStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [servicesData, statsData] = await Promise.all([
        serviceService.getAll(),
        serviceService.getStats(),
      ]);
      setServices(servicesData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading services:', error);
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Services' },
  ];

  return (
    <>
      <PageTitle
        title="Services"
        description="Des services médicaux complets pour répondre à tous vos besoins de santé."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {/* Services Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
                {services.map((service, index) => (
                  <div
                    key={service.id}
                    className="service-card bg-white rounded-xl shadow-card overflow-hidden"
                    data-aos="zoom-in"
                    data-aos-delay={100 * ((index % 6) + 1)}
                  >
                    <div className="relative">
                      <div className="service-icon absolute top-4 left-4 z-10 w-12 h-12 bg-secondary text-white rounded-lg flex items-center justify-center">
                        <i className={service.icon}></i>
                      </div>
                      {service.isAvailable24h && (
                        <span className="absolute top-4 right-4 px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                          24/7
                        </span>
                      )}
                      <div className="h-48 overflow-hidden">
                        <img
                          src={service.image}
                          alt={service.nameFr}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                          loading="lazy"
                        />
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-semibold text-primary mb-2">{service.nameFr}</h3>
                      <p className="text-gray-600 mb-4 line-clamp-2">{service.descriptionFr}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {service.featuresFr.map((feature, idx) => (
                          <span key={idx} className="feature-badge">
                            {feature}
                          </span>
                        ))}
                      </div>
                      <Link
                        to={`/services/${service.id}`}
                        className="inline-flex items-center text-secondary font-medium hover:gap-2 transition-all"
                      >
                        En Savoir Plus
                        <i className="bi bi-arrow-right ml-1"></i>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Stats */}
              {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16" data-aos="fade-up">
                  <div className="text-center p-6 bg-white rounded-xl shadow-card">
                    <div className="text-4xl font-bold text-secondary mb-2">{stats.patientsServed.toLocaleString()}+</div>
                    <div className="text-gray-600">Patients Servis</div>
                  </div>
                  <div className="text-center p-6 bg-white rounded-xl shadow-card">
                    <div className="text-4xl font-bold text-secondary mb-2">{stats.medicalExperts}+</div>
                    <div className="text-gray-600">Experts Médicaux</div>
                  </div>
                  <div className="text-center p-6 bg-white rounded-xl shadow-card">
                    <div className="text-4xl font-bold text-secondary mb-2">{stats.specializations}</div>
                    <div className="text-gray-600">Spécialisations</div>
                  </div>
                  <div className="text-center p-6 bg-white rounded-xl shadow-card">
                    <div className="text-4xl font-bold text-secondary mb-2">{stats.hoursService}/7</div>
                    <div className="text-gray-600">Heures de Service</div>
                  </div>
                </div>
              )}

              {/* CTA Banner */}
              <div
                className="bg-secondary rounded-2xl p-8 text-center text-white"
                data-aos="zoom-in"
              >
                <h3 className="text-2xl font-bold mb-4">Besoin de Soins Médicaux?</h3>
                <p className="text-white/80 mb-6 max-w-xl mx-auto">
                  Prenez rendez-vous avec nos professionnels de santé qualifiés et obtenez les soins que vous méritez.
                </p>
                <div className="flex justify-center gap-4 flex-wrap">
                  <Link
                    to="/appointment"
                    className="bg-white text-secondary px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                  >
                    Prendre Rendez-vous
                  </Link>
                  <a
                    href="tel:+25761249034"
                    className="border-2 border-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors inline-flex items-center"
                  >
                    <i className="bi bi-telephone mr-2"></i>
                    Appeler Maintenant
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default ServicesPage;
