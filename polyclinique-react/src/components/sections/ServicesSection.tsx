import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Service } from '../../types';
import { serviceService } from '../../services';
import { SectionTitle } from '../common';

interface ServicesSectionProps {
  limit?: number;
  showTitle?: boolean;
}

const ServicesSection = ({ limit = 6, showTitle = true }: ServicesSectionProps) => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const data = await serviceService.getFeatured(limit);
        setServices(data);
      } catch (error) {
        console.error('Error loading services:', error);
      } finally {
        setLoading(false);
      }
    };
    loadServices();
  }, [limit]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  return (
    <section className="section">
      <div className="container mx-auto px-4">
        {showTitle && (
          <SectionTitle
            title="Nos Services"
            subtitle="Des services médicaux complets pour répondre à tous vos besoins de santé"
          />
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <div
              key={service.id}
              className="service-card overflow-hidden"
              data-aos="zoom-in"
              data-aos-delay={100 * (index + 1)}
            >
              <div className="relative">
                <div className="service-icon">
                  <i className={service.icon}></i>
                </div>
                <div className="service-image">
                  <img
                    src={service.image}
                    alt={service.nameFr}
                    className="w-full h-48 object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-primary mb-2">
                  {service.nameFr}
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-2">
                  {service.descriptionFr}
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {service.featuresFr.slice(0, 3).map((feature, idx) => (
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

        <div className="text-center mt-10" data-aos="fade-up">
          <Link to="/services" className="btn-primary">
            Tous Nos Services
            <i className="bi bi-arrow-right ml-2"></i>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
