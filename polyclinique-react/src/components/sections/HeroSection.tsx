import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';
import { usePublicStats } from '../../hooks/usePublicStats';

/**
 * Helper to format large numbers for display.
 * e.g. 15000 -> "15K+", 50 -> "50+"
 */
const formatStat = (value: number, suffix = '+'): string => {
  if (value >= 1000) {
    const k = Math.floor(value / 1000);
    return `${k}K${suffix}`;
  }
  return `${value}${suffix}`;
};

const HeroSection = () => {
  const { t } = useTranslation('home');
  const { t: tCommon } = useTranslation('common');
  const { settings } = useSettings();
  const { stats } = usePublicStats();

  // Derive clinic name parts for styled display
  const clinicNameFr = settings?.clinicNameFr || 'Polyclinique Dukire Tubane';
  const nameParts = clinicNameFr.split(' ');
  // First word (e.g. "Polyclinique") stays normal, rest gets colored
  const firstWord = nameParts[0] || '';
  const restWords = nameParts.slice(1).join(' ');

  return (
    <section className="hero relative pt-32 pb-20 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Hero Image */}
          <div className="relative order-2 lg:order-1" data-aos="fade-right" data-aos-delay="100">
            <div className="relative">
              <img
                src={settings?.sectionImages?.heroMain || '/assets/img/health/staff-8.webp'}
                alt={settings?.clinicNameFr || tCommon('clinicName')}
                className="w-full rounded-2xl shadow-xl"
              />
              {/* Emergency Card */}
              <div
                className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-lg p-4 flex items-center gap-3"
                data-aos="fade-up"
                data-aos-delay="300"
              >
                <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-white">
                  <i className="bi bi-telephone-fill text-xl"></i>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">{t('hero.emergency')} 24/7</span>
                  <span className="font-bold text-primary">{settings?.contact?.emergencyPhone || '+257 61 24 90 34'}</span>
                </div>
              </div>
              {/* Stats Card */}
              <div
                className="absolute -top-6 -right-6 bg-white rounded-xl shadow-lg p-4"
                data-aos="fade-up"
                data-aos-delay="400"
              >
                <div className="flex gap-6">
                  <div className="text-center">
                    <span className="text-2xl font-bold text-secondary block">{formatStat(stats.patients)}</span>
                    <span className="text-xs text-gray-500">{t('stats.patients')}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-2xl font-bold text-secondary block">{stats.satisfaction}%</span>
                    <span className="text-xs text-gray-500">Satisfaction</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Content */}
          <div className="order-1 lg:order-2" data-aos="fade-left" data-aos-delay="200">
            <div className="mb-4">
              <span className="hero-badge">{settings?.taglineFr || tCommon('clinicSlogan')}</span>
            </div>

            <h1 className="hero-title">
              {firstWord} <span className="text-secondary">{restWords}</span>
            </h1>

            <p className="hero-description">
              {t('hero.subtitle')}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                  <i className="bi bi-award text-secondary text-xl"></i>
                </div>
                <div>
                  <span className="font-bold text-primary block">{formatStat(stats.departments)}</span>
                  <span className="text-sm text-gray-500">{t('departments.subtitle', { ns: 'home' }).replace('Nos ', '')}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                  <i className="bi bi-people text-secondary text-xl"></i>
                </div>
                <div>
                  <span className="font-bold text-primary block">{formatStat(stats.doctors)}</span>
                  <span className="text-sm text-gray-500">{t('doctors.subtitle').replace('Notre ', '')}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                  <i className="bi bi-geo-alt text-secondary text-xl"></i>
                </div>
                <div>
                  <span className="font-bold text-primary block">Carama</span>
                  <span className="text-sm text-gray-500">Burundi</span>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
              <Link to="/appointment" className="btn-primary">
                <i className="bi bi-calendar-check mr-2"></i>
                {t('hero.cta')}
              </Link>
              <Link to="/services" className="btn-secondary">
                <i className="bi bi-arrow-right mr-2"></i>
                {t('hero.learnMore')}
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-4">
              <a
                href={`tel:${settings?.contact?.phone || ''}`}
                className="flex items-center gap-2 text-gray-600 hover:text-secondary transition-colors"
              >
                <i className="bi bi-telephone"></i>
                <span>{tCommon('phone')}</span>
              </a>
              {settings?.social?.whatsapp && (
                <a
                  href={`https://wa.me/${settings.social.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-gray-600 hover:text-secondary transition-colors"
                >
                  <i className="bi bi-whatsapp"></i>
                  <span>WhatsApp</span>
                </a>
              )}
              <a
                href={`mailto:${settings?.contact?.email || ''}`}
                className="flex items-center gap-2 text-gray-600 hover:text-secondary transition-colors"
              >
                <i className="bi bi-envelope"></i>
                <span>{tCommon('email')}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-blue-50 to-transparent -z-10"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/5 rounded-full -translate-x-1/2 translate-y-1/2 -z-10"></div>
    </section>
  );
};

export default HeroSection;
