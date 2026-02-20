import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';
import { usePublicStats } from '../../hooks/usePublicStats';

/**
 * Helper to format large numbers for display.
 */
const formatStat = (value: number, suffix = '+'): string => {
  if (value >= 1000) {
    const k = Math.floor(value / 1000);
    return `${k}K${suffix}`;
  }
  return `${value}${suffix}`;
};

const AboutSection = () => {
  const { settings } = useSettings();
  const { stats } = usePublicStats();

  const about = settings?.about;

  // Fallback values matching the previous hardcoded content
  const descriptionFr = about?.descriptionFr
    || 'La Polyclinique Dukire Tubane est un établissement de santé de référence situé à Carama, Gahahe au Burundi. Nous nous engageons à fournir des soins médicaux de qualité à travers l\'innovation, la compassion et un dévouement sans faille au bien-être de nos patients.';

  const highlightTitleFr = about?.highlightTitleFr || 'Approche Centrée sur le Patient';
  const highlightTextFr = about?.highlightTextFr
    || 'Chaque plan de traitement est soigneusement personnalisé pour répondre aux besoins individuels des patients et à leur historique médical.';

  const featuresFr = about?.featuresFr?.length
    ? about.featuresFr
    : [
        'Technologie de diagnostic avancée',
        'Personnel médical qualifié et dévoué',
        'Programmes de soins complets',
        'Services d\'urgence disponibles',
      ];

  return (
    <section className="section">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Images */}
          <div className="relative" data-aos="fade-right">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <img
                  src={settings?.sectionImages?.aboutFacility || '/assets/img/health/facilities-6.webp'}
                  alt="Installation médicale moderne"
                  className="w-full rounded-xl shadow-lg"
                />
                <div className="bg-secondary text-white p-4 rounded-xl text-center">
                  <i className="bi bi-award text-3xl mb-2"></i>
                  <p className="font-semibold">Accrédité</p>
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <img
                  src={settings?.sectionImages?.aboutConsultation || '/assets/img/health/consultation-3.webp'}
                  alt="Consultation médicale"
                  className="w-full rounded-xl shadow-lg"
                />
                <img
                  src={settings?.sectionImages?.aboutSurgery || '/assets/img/health/surgery-2.webp'}
                  alt="Procédure médicale"
                  className="w-full rounded-xl shadow-lg"
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <div data-aos="fade-left">
            <span className="text-secondary font-semibold">À Propos de Nous</span>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mt-2 mb-6">
              Excellence en Soins de Santé
            </h2>
            <p className="text-gray-600 mb-6">
              {descriptionFr}
            </p>

            {/* Highlight Box */}
            <div className="bg-secondary/10 rounded-xl p-6 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center text-white flex-shrink-0">
                  <i className="bi bi-heart-pulse-fill text-xl"></i>
                </div>
                <div>
                  <h4 className="font-semibold text-primary mb-2">{highlightTitleFr}</h4>
                  <p className="text-gray-600 text-sm">
                    {highlightTextFr}
                  </p>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-3 mb-8">
              {featuresFr.map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <i className="bi bi-check-circle-fill text-secondary"></i>
                  <span className="text-gray-700">{feature}</span>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <div className="text-3xl font-bold text-secondary">{stats.satisfaction}%</div>
                <div className="text-gray-600 text-sm">Satisfaction Patient</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <div className="text-3xl font-bold text-secondary">{formatStat(stats.patients)}</div>
                <div className="text-gray-600 text-sm">Vies Améliorées</div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link to="/about" className="btn-primary">
                En Savoir Plus
              </Link>
              <Link to="/contact" className="btn-secondary">
                <i className="bi bi-telephone mr-2"></i>
                Nous Contacter
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
