import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { clinicInfo } from '../../data/mockData';
import { useSettings } from '../../context';
import { useToast } from '../common';

const Footer = () => {
  const { t } = useTranslation('footer');
  const { t: tNav } = useTranslation('nav');
  const { t: tCommon } = useTranslation('common');
  const { settings } = useSettings();
  const toast = useToast();
  const currentYear = new Date().getFullYear();
  const [footerEmail, setFooterEmail] = useState('');

  const handleFooterNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Connect to API
    toast.success('Merci pour votre inscription à notre newsletter!', {
      title: 'Newsletter',
    });
    setFooterEmail('');
  };

  const quickLinks = [
    { path: '/', labelKey: 'home' },
    { path: '/about', labelKey: 'about' },
    { path: '/services', labelKey: 'services' },
    { path: '/news', labelKey: 'news' },
    { path: '/contact', labelKey: 'contact' },
  ];

  const servicesLinks = [
    { path: '/departments', labelKey: 'departments' },
    { path: '/doctors', labelKey: 'doctors' },
    { path: '/appointment', labelKey: 'appointment' },
    { path: '/faq', labelKey: 'faq' },
    { path: '/gallery', labelKey: 'gallery' },
  ];

  const partnerLinks = [
    { path: '/partners', labelKey: 'ourPartners' },
    { path: '/become-partner', labelKey: 'becomePartner' },
    { path: '/testimonials', labelKey: 'testimonials' },
    { path: '/terms', labelKey: 'terms' },
    { path: '/privacy', labelKey: 'privacy' },
  ];

  return (
    <footer className="footer">
      <div className="container mx-auto px-4">
        {/* Footer Top */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-white/20">
          {/* About - Dynamic from settings */}
          <div>
            <Link to="/" className="inline-block mb-4">
              <h3 className="text-2xl font-bold text-white">
                Dukire<span className="text-secondary-light">Tubane</span>
              </h3>
            </Link>
            <div className="text-gray-300 space-y-2">
              <p>{settings?.contact?.addressFr || clinicInfo.address}</p>
              <p className="mt-3">
                <strong className="text-white">{tCommon('phone')}:</strong>{' '}
                <a href={`tel:${settings?.contact?.phone || clinicInfo.phone[0]}`} className="hover:text-white">
                  {settings?.contact?.phone || clinicInfo.phone[0]}
                </a>
              </p>
              <p>
                <strong className="text-white">{tCommon('email')}:</strong>{' '}
                <a href={`mailto:${settings?.contact?.email || clinicInfo.email[0]}`} className="hover:text-white">
                  {settings?.contact?.email || clinicInfo.email[0]}
                </a>
              </p>
            </div>
            {/* Social Links - Dynamic from settings */}
            <div className="flex gap-3 mt-6">
              {(settings?.social?.facebook || clinicInfo.socialLinks.facebook) && (
                <a
                  href={settings?.social?.facebook || clinicInfo.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-full hover:bg-secondary transition-all"
                  aria-label="Facebook"
                >
                  <i className="bi bi-facebook"></i>
                </a>
              )}
              {(settings?.social?.whatsapp || clinicInfo.socialLinks.whatsapp) && (
                <a
                  href={`https://wa.me/${(settings?.social?.whatsapp || clinicInfo.socialLinks.whatsapp || '').replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-full hover:bg-secondary transition-all"
                  aria-label="WhatsApp"
                >
                  <i className="bi bi-whatsapp"></i>
                </a>
              )}
              {settings?.social?.instagram && (
                <a
                  href={settings.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-full hover:bg-secondary transition-all"
                  aria-label="Instagram"
                >
                  <i className="bi bi-instagram"></i>
                </a>
              )}
              <a
                href={`tel:${settings?.contact?.phone || clinicInfo.phone[0]}`}
                className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-full hover:bg-secondary transition-all"
                aria-label={tCommon('phone')}
              >
                <i className="bi bi-telephone"></i>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">{t('quickLinks')}</h4>
            <ul className="space-y-2">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.path}
                    className="text-gray-300 hover:text-white transition-colors flex items-center gap-2"
                  >
                    <i className="bi bi-chevron-right text-xs"></i>
                    {tNav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">{t('ourServices')}</h4>
            <ul className="space-y-2">
              {servicesLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.path}
                    className="text-gray-300 hover:text-white transition-colors flex items-center gap-2"
                  >
                    <i className="bi bi-chevron-right text-xs"></i>
                    {tNav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Partners & More */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">{t('partnersMore')}</h4>
            <ul className="space-y-2">
              {partnerLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.path}
                    className="text-gray-300 hover:text-white transition-colors flex items-center gap-2"
                  >
                    <i className="bi bi-chevron-right text-xs"></i>
                    {tNav(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Working Hours & Newsletter - Dynamic from settings */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">{t('workingHours')}</h4>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li className="flex justify-between">
                <span>{t('hours.weekdays')}:</span>
                <span>{settings?.workingHours?.weekdays || clinicInfo.workingHours.weekdays}</span>
              </li>
              <li className="flex justify-between">
                <span>{t('hours.saturday')}:</span>
                <span>{settings?.workingHours?.saturday || clinicInfo.workingHours.saturday}</span>
              </li>
              <li className="flex justify-between">
                <span>{t('hours.sunday')}:</span>
                <span>{settings?.workingHours?.sunday || clinicInfo.workingHours.sunday}</span>
              </li>
            </ul>
            <div className="mt-4 p-3 bg-white/10 rounded-lg">
              <p className="text-sm">
                <i className="bi bi-telephone-fill mr-2 text-secondary-light"></i>
                <strong>{t('emergency')}:</strong> {settings?.contact?.emergencyPhone || clinicInfo.emergencyPhone}
              </p>
              {settings?.workingHours?.emergencyHours && (
                <p className="text-xs text-gray-400 mt-1">
                  {settings.workingHours.emergencyHours}
                </p>
              )}
            </div>
            
            {/* Newsletter Mini Form */}
            <div className="mt-6">
              <h5 className="text-sm font-semibold mb-2 text-white">Newsletter</h5>
              <form onSubmit={handleFooterNewsletter} className="flex gap-2">
                <input
                  type="email"
                  value={footerEmail}
                  onChange={(e) => setFooterEmail(e.target.value)}
                  placeholder="Votre email"
                  className="flex-1 px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-secondary"
                  required
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-secondary rounded-lg text-white text-sm hover:bg-secondary-dark transition-colors"
                  aria-label="S'inscrire à la newsletter"
                >
                  <i className="bi bi-send" aria-hidden="true"></i>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="py-6 text-center text-gray-400">
          <p>
            © {currentYear}{' '}
            <strong className="text-white">{tCommon('clinicName')}</strong>. {t('copyright')}
          </p>
          <p className="mt-2 text-sm">
            Carama, Gahahe — Burundi
            <span className="mx-2 opacity-30">·</span>
            <Link
              to="/admin/login"
              className="inline-flex items-center text-gray-500 hover:text-gray-300 transition-colors opacity-40 hover:opacity-70"
              aria-label="Administration"
            >
              <i className="bi bi-shield-lock text-xs"></i>
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
