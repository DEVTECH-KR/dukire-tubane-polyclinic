import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { partnerService } from '../../services';
import { Partner, PartnershipTier } from '../../types';

const PartnersSection = () => {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPartners();
  }, []);

  const loadPartners = async () => {
    try {
      const data = await partnerService.getFeaturedPartners(8);
      setPartners(data);
    } catch (error) {
      console.error('Error loading partners:', error);
    } finally {
      setLoading(false);
    }
  };

  const tierColors: Record<PartnershipTier, string> = {
    platinum: 'ring-gray-400',
    gold: 'ring-yellow-400',
    silver: 'ring-gray-300',
    bronze: 'ring-orange-400',
  };

  if (loading || partners.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12" data-aos="fade-up">
          <span className="text-secondary font-semibold text-sm uppercase tracking-wider">
            Nos Partenaires
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-primary mt-2 mb-4">
            Ils nous font confiance
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Nous collaborons avec des organisations de confiance pour offrir des soins de qualité
            et améliorer la santé de notre communauté.
          </p>
        </div>

        {/* Partners Grid */}
        <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10 mb-10">
          {partners.map((partner, index) => (
            <div
              key={partner.id}
              className={`group relative bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 ring-2 ${tierColors[partner.tier]} ring-offset-2`}
              data-aos="zoom-in"
              data-aos-delay={50 * ((index % 4) + 1)}
            >
              <div className="w-24 h-24 md:w-28 md:h-28 flex items-center justify-center overflow-hidden rounded-lg">
                <img
                  src={partner.logo}
                  alt={partner.name}
                  className="max-w-full max-h-full object-contain grayscale group-hover:grayscale-0 transition-all duration-300"
                  loading="lazy"
                />
              </div>
              {/* Tooltip */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 translate-y-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none">
                <div className="bg-primary text-white text-xs px-3 py-2 rounded-lg whitespace-nowrap shadow-lg">
                  {partner.name}
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-primary rotate-45"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap justify-center gap-4" data-aos="fade-up">
          <Link
            to="/partners"
            className="btn-primary"
          >
            <i className="bi bi-people mr-2"></i>
            Voir tous nos partenaires
          </Link>
          <Link
            to="/become-partner"
            className="btn-outline"
          >
            <i className="bi bi-handshake mr-2"></i>
            Devenir partenaire
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PartnersSection;
