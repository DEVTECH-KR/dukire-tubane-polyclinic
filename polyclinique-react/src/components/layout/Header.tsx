import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context';
// LanguageSwitcher temporarily disabled
// import { LanguageSwitcher } from '../common';

interface HeaderProps {
  bannerHeight?: number;
}

const Header = ({ bannerHeight = 0 }: HeaderProps) => {
  const { t } = useTranslation('nav');
  const { settings } = useSettings();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  }, [location]);

  const toggleDropdown = (name: string) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  // Navigation links with translation keys
  const navLinks = [
    { path: '/', labelKey: 'home' },
    { path: '/about', labelKey: 'about' },
    { path: '/departments', labelKey: 'departments' },
    { path: '/services', labelKey: 'services' },
    { path: '/doctors', labelKey: 'doctors' },
    {
      labelKey: 'partners',
      dropdown: true,
      items: [
        { path: '/partners', labelKey: 'ourPartners' },
        { path: '/become-partner', labelKey: 'becomePartner' },
      ],
    },
    {
      labelKey: 'more',
      dropdown: true,
      items: [
        { path: '/news', labelKey: 'news' },
        { path: '/appointment', labelKey: 'appointment' },
        { path: '/testimonials', labelKey: 'testimonials' },
        { path: '/faq', labelKey: 'faq' },
        { path: '/gallery', labelKey: 'gallery' },
      ],
    },
    { path: '/contact', labelKey: 'contact' },
  ];

  return (
    <>
      {/* Skip to main content link for accessibility */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-secondary focus:text-white focus:rounded-lg focus:outline-none"
      >
        Aller au contenu principal
      </a>
      
      <header 
        className={`header ${isScrolled ? 'scrolled shadow-md' : ''}`}
        style={{ top: `${bannerHeight}px` }}
        role="banner"
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            {/* Logo - Dynamic from settings */}
            <Link to="/" className="flex items-center gap-2" aria-label="Accueil">
            {settings?.logo ? (
              <img 
                src={settings.logo} 
                alt={settings.clinicNameFr || 'Polyclinique'} 
                className="h-10 md:h-12 w-auto object-contain"
              />
            ) : (
              <h1 className="sitename text-xl md:text-2xl font-bold">
                Dukire<span className="text-secondary">Tubane</span>
              </h1>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:block" aria-label="Navigation principale">
            <ul className="flex items-center gap-6" role="menubar">
              {navLinks.map((item, index) => (
                <li key={index} className="relative">
                  {item.dropdown ? (
                    <>
                      <button
                        onClick={() => toggleDropdown(item.labelKey)}
                        className={`flex items-center gap-1 text-primary font-medium  text-sm hover:text-secondary transition-colors`}
                      >
                        {t(item.labelKey)}
                        <i className="bi bi-chevron-down text-xs"></i>
                      </button>
                      {activeDropdown === item.labelKey && (
                        <ul className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-lg py-2 z-50">
                          {item.items?.map((subItem, subIndex) => (
                            <li key={subIndex}>
                              <Link
                                to={subItem.path}
                                className="block px-4 py-2 text-primary hover:text-secondary hover:bg-gray-50"
                              >
                                {t(subItem.labelKey)}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link
                      to={item.path!}
                      className={`text-primary font-medium hover:text-secondary transition-colors ${
                        location.pathname === item.path ? 'text-secondary' : ''
                      }`}
                    >
                      {t(item.labelKey)}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Right Section: Language Switcher + CTA */}
          <div className="flex items-center gap-2">
            {/* Language Switcher - Desktop */}
            {/* <div className="hidden md:block">
              <LanguageSwitcher variant="dropdown" />
            </div> */}

            {/* CTA Button */}
            <Link
              to="/appointment"
              className="hidden lg:inline-flex btn-getstarted"
            >
              {t('bookAppointment')}
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              className="xl:hidden text-2xl text-primary ml-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <i className={`bi ${isMobileMenuOpen ? 'bi-x' : 'bi-list'}`}></i>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="xl:hidden bg-white border-t">
            {/* Mobile Language Switcher */}
            {/* <div className="px-4 py-3 border-b border-gray-100">
              <LanguageSwitcher variant="inline" showLabel={true} />
            </div> */}

            <ul className="py-4">
              {navLinks.map((item, index) => (
                <li key={index}>
                  {item.dropdown ? (
                    <div>
                      <button
                        onClick={() => toggleDropdown(item.labelKey)}
                        className="w-full flex items-center justify-between px-4 py-3 text-primary font-medium"
                      >
                        {t(item.labelKey)}
                        <i
                          className={`bi bi-chevron-down transition-transform ${
                            activeDropdown === item.labelKey ? 'rotate-180' : ''
                          }`}
                        ></i>
                      </button>
                      {activeDropdown === item.labelKey && (
                        <ul className="bg-gray-50">
                          {item.items?.map((subItem, subIndex) => (
                            <li key={subIndex}>
                              <Link
                                to={subItem.path}
                                className="block px-8 py-2 text-gray-600 hover:text-secondary"
                              >
                                {t(subItem.labelKey)}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path!}
                      className={`block px-4 py-3 text-primary font-medium hover:text-secondary ${
                        location.pathname === item.path ? 'text-secondary' : ''
                      }`}
                    >
                      {t(item.labelKey)}
                    </Link>
                  )}
                </li>
              ))}
              <li className="px-4 pt-4">
                <Link to="/appointment" className="btn-primary w-full text-center">
                  {t('bookAppointment')}
                </Link>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
    </>
  );
};

export default Header;
