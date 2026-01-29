import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { clinicInfo } from '../../data/mockData';

const HeroSection = () => {
  const { t } = useTranslation('home');
  const { t: tCommon } = useTranslation('common');

  return (
    <section className="hero relative pt-32 pb-20 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Hero Image */}
          <div className="relative order-2 lg:order-1" data-aos="fade-right" data-aos-delay="100">
            <div className="relative">
              <img
                src="/assets/img/health/staff-8.webp"
                alt={tCommon('clinicName')}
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
                  <span className="font-bold text-primary">{clinicInfo.emergencyPhone}</span>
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
                    <span className="text-2xl font-bold text-secondary block">15K+</span>
                    <span className="text-xs text-gray-500">{t('stats.patients')}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-2xl font-bold text-secondary block">98%</span>
                    <span className="text-xs text-gray-500">Satisfaction</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Content */}
          <div className="order-1 lg:order-2" data-aos="fade-left" data-aos-delay="200">
            <div className="mb-4">
              <span className="hero-badge">{tCommon('clinicSlogan')}</span>
            </div>

            <h1 className="hero-title">
              Polyclinique <span className="text-secondary">Dukire Tubane</span>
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
                  <span className="font-bold text-primary block">13+</span>
                  <span className="text-sm text-gray-500">{t('departments.subtitle', { ns: 'home' }).replace('Nos ', '')}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                  <i className="bi bi-people text-secondary text-xl"></i>
                </div>
                <div>
                  <span className="font-bold text-primary block">50+</span>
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
                href={`tel:${clinicInfo.phone[0]}`}
                className="flex items-center gap-2 text-gray-600 hover:text-secondary transition-colors"
              >
                <i className="bi bi-telephone"></i>
                <span>{tCommon('phone')}</span>
              </a>
              <a
                href={`https://wa.me/${clinicInfo.socialLinks.whatsapp?.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-gray-600 hover:text-secondary transition-colors"
              >
                <i className="bi bi-whatsapp"></i>
                <span>WhatsApp</span>
              </a>
              <a
                href={`mailto:${clinicInfo.email[0]}`}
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
