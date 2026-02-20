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

const CTASection = () => {
  const { settings } = useSettings();
  const { stats } = usePublicStats();

  const phone = settings?.contact?.phone || '+257 61 24 90 34';

  return (
    <section className="section bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Hero CTA */}
        <div
          className="bg-gradient-to-r from-primary to-primary-light rounded-2xl p-8 md:p-12 text-white mb-12"
          data-aos="fade-up"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl text-white md:text-4xl font-bold mb-4">
                Soins Exceptionnels pour Votre Santé
              </h2>
              <p className="text-gray-200 mb-6">
                Découvrez des services de santé complets dispensés avec compassion et expertise. 
                Notre équipe dévouée est engagée à fournir des soins médicaux personnalisés qui 
                vous placent au centre de nos préoccupations.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/appointment" className="bg-white text-primary px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                  Prendre Rendez-vous
                </Link>
                <Link to="/services" className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors inline-flex items-center">
                  Nos Services
                  <i className="bi bi-arrow-right ml-2"></i>
                </Link>
              </div>
            </div>
            <div className="hidden lg:block">
              <img
                src={settings?.sectionImages?.ctaBanner || '/assets/img/health/showcase-2.webp'}
                alt="Soins de santé"
                className="rounded-xl shadow-xl"
              />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12" data-aos="fade-up" data-aos-delay="100">
          <div className="text-center p-6 bg-white rounded-xl shadow-card">
            <div className="text-4xl font-bold text-secondary mb-2">{formatStat(stats.yearsOfExperience)}</div>
            <div className="text-gray-600">Années d'Expérience</div>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-card">
            <div className="text-4xl font-bold text-secondary mb-2">{formatStat(stats.patients)}</div>
            <div className="text-gray-600">Patients Satisfaits</div>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-card">
            <div className="text-4xl font-bold text-secondary mb-2">{formatStat(stats.doctors)}</div>
            <div className="text-gray-600">Personnel Médical</div>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-card">
            <div className="text-4xl font-bold text-secondary mb-2">{stats.departments}</div>
            <div className="text-gray-600">Départements</div>
          </div>
        </div>

        {/* Contact Banner */}
        <div
          className="bg-secondary rounded-2xl p-6 md:p-8"
          data-aos="zoom-in"
          data-aos-delay="200"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <i className="bi bi-telephone-fill text-2xl text-white"></i>
              </div>
              <div className="text-white">
                <h4 className="font-semibold text-primary/200 text-lg">Besoin d'Assistance Immédiate?</h4>
                <p className="text-white/80">Notre équipe médicale est disponible pour vous.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <a
                href={`tel:${phone}`}
                className="bg-white text-secondary px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center"
              >
                <i className="bi bi-telephone mr-2"></i>
                {phone}
              </a>
              <Link
                to="/contact"
                className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
              >
                Nous Trouver
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
