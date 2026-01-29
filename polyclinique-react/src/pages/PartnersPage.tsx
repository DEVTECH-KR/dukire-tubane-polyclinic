import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { partnerService } from '../services';
import { Partner, PartnerCategory, PartnershipTier } from '../types';

const PartnersPage = () => {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<PartnerCategory | 'all'>('all');

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    loadPartners();
  }, []);

  const loadPartners = async () => {
    try {
      const response = await partnerService.getPartners({ pageSize: 50 });
      setPartners(response.partners);
    } catch (error) {
      console.error('Error loading partners:', error);
    } finally {
      setLoading(false);
    }
  };

  const categoryLabels: Record<PartnerCategory, string> = {
    healthcare: 'Santé',
    insurance: 'Assurance',
    pharmaceutical: 'Pharmaceutique',
    equipment: 'Équipement',
    ngo: 'ONG',
    academic: 'Académique',
    government: 'Gouvernement',
    corporate: 'Entreprises',
    other: 'Autres',
  };

  const tierColors: Record<PartnershipTier, string> = {
    platinum: 'bg-gradient-to-r from-gray-400 to-gray-600 text-white',
    gold: 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white',
    silver: 'bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800',
    bronze: 'bg-gradient-to-r from-orange-400 to-orange-600 text-white',
  };

  const filteredPartners = filter === 'all' 
    ? partners 
    : partners.filter(p => p.category === filter);

  const categories = Array.from(new Set(partners.map(p => p.category)));

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Partenaires' },
  ];

  return (
    <>
      <PageTitle
        title="Nos Partenaires"
        description="Découvrez les organisations qui collaborent avec nous pour améliorer la santé de notre communauté."
        breadcrumbs={breadcrumbs}
      />

      {/* Intro Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center" data-aos="fade-up">
            <p className="text-lg text-gray-600 leading-relaxed">
              La Polyclinique Dukire Tubane est fière de travailler avec des partenaires de confiance 
              qui partagent notre engagement pour des soins de santé de qualité. Ensemble, nous 
              œuvrons pour améliorer l'accès aux soins et le bien-être de notre communauté.
            </p>
            <Link
              to="/become-partner"
              className="btn-primary mt-6 inline-flex items-center"
            >
              <i className="bi bi-handshake mr-2"></i>
              Devenir Partenaire
            </Link>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-3" data-aos="fade-up">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-secondary text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              Tous ({partners.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full font-medium transition-colors ${
                  filter === cat
                    ? 'bg-secondary text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {categoryLabels[cat]} ({partners.filter(p => p.category === cat).length})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Grid */}
      <section className="section">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPartners.map((partner, index) => (
                <div
                  key={partner.id}
                  className="bg-white rounded-xl shadow-card overflow-hidden hover:shadow-lg transition-shadow"
                  data-aos="fade-up"
                  data-aos-delay={50 * ((index % 6) + 1)}
                >
                  {/* Tier Badge */}
                  <div className={`px-4 py-2 text-sm font-semibold ${tierColors[partner.tier]}`}>
                    <i className="bi bi-award mr-2"></i>
                    Partenaire {partner.tier.charAt(0).toUpperCase() + partner.tier.slice(1)}
                  </div>
                  
                  <div className="p-6">
                    {/* Logo & Name */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                        <img
                          src={partner.logo}
                          alt={partner.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div>
                        <h3 className="font-semibold text-primary text-lg">{partner.name}</h3>
                        <span className="text-sm text-secondary">
                          {categoryLabels[partner.category]}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {partner.descriptionFr}
                    </p>

                    {/* Benefits */}
                    {partner.benefits && partner.benefits.length > 0 && (
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {partner.benefits.slice(0, 3).map((benefit, i) => (
                            <span
                              key={i}
                              className="text-xs bg-secondary/10 text-secondary px-2 py-1 rounded-full"
                            >
                              {benefit}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Partner Since & Website */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <span className="text-xs text-gray-500">
                        <i className="bi bi-calendar3 mr-1"></i>
                        Partenaire depuis {new Date(partner.partnerSince).getFullYear()}
                      </span>
                      {partner.website && (
                        <a
                          href={partner.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-secondary hover:text-secondary-dark text-sm"
                        >
                          <i className="bi bi-box-arrow-up-right mr-1"></i>
                          Site web
                        </a>
                      )}
                    </div>

                    {/* Testimonial */}
                    {partner.testimonial && (
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <p className="text-sm text-gray-600 italic">
                          "{partner.testimonial.quote}"
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          — {partner.testimonial.author}, {partner.testimonial.position}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredPartners.length === 0 && !loading && (
            <div className="text-center py-12">
              <i className="bi bi-search text-4xl text-gray-300 mb-4 block"></i>
              <p className="text-gray-500">Aucun partenaire trouvé pour cette catégorie.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-white">
        <div className="container mx-auto px-4 text-center" data-aos="fade-up">
          <h2 className="text-3xl font-bold mb-4">Devenez notre partenaire</h2>
          <p className="text-white/80 max-w-2xl mx-auto mb-8">
            Rejoignez notre réseau de partenaires et contribuez à l'amélioration des soins de santé 
            au Burundi. Ensemble, nous pouvons faire la différence.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/become-partner" className="btn-white">
              <i className="bi bi-file-earmark-text mr-2"></i>
              Soumettre une demande
            </Link>
            <Link to="/contact" className="btn-outline-white">
              <i className="bi bi-envelope mr-2"></i>
              Nous contacter
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default PartnersPage;
