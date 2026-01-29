import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, changeLanguage, type LanguageCode } from '../../i18n';

interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'inline' | 'minimal';
  showLabel?: boolean;
  className?: string;
}

/**
 * Language Switcher Component
 * Allows users to change the application language
 * Backend-ready: Can sync with user preferences API
 */
const LanguageSwitcher = ({ 
  variant = 'dropdown', 
  showLabel = true,
  className = '' 
}: LanguageSwitcherProps) => {
  const { i18n, t } = useTranslation('common');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const currentLang = LANGUAGES[i18n.language as LanguageCode] || LANGUAGES.fr;

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLanguageChange = async (langCode: LanguageCode) => {
    await changeLanguage(langCode);
    setIsOpen(false);
    
    // Backend-ready: Uncomment to sync with API
    // try {
    //   await api.post('/user/preferences', { language: langCode });
    // } catch (error) {
    //   console.error('Failed to sync language preference:', error);
    // }
  };

  // Minimal variant - just flags
  if (variant === 'minimal') {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        {Object.values(LANGUAGES).map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code as LanguageCode)}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-lg transition-all ${
              currentLang.code === lang.code
                ? 'bg-secondary/20 ring-2 ring-secondary'
                : 'hover:bg-gray-100'
            }`}
            title={lang.nativeName}
            aria-label={`Switch to ${lang.name}`}
          >
            {lang.flag}
          </button>
        ))}
      </div>
    );
  }

  // Inline variant - horizontal buttons
  if (variant === 'inline') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {showLabel && (
          <span className="text-sm text-gray-600 mr-1">{t('language')}:</span>
        )}
        {Object.values(LANGUAGES).map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code as LanguageCode)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 ${
              currentLang.code === lang.code
                ? 'bg-secondary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            aria-label={`Switch to ${lang.name}`}
          >
            <span>{lang.flag}</span>
            <span className="hidden sm:inline">{lang.code.toUpperCase()}</span>
          </button>
        ))}
      </div>
    );
  }

  // Dropdown variant (default)
  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={t('selectLanguage')}
      >
        <span className="text-lg">{currentLang.flag}</span>
        <span className="text-sm font-medium text-primary hidden sm:block">
          {currentLang.code.toUpperCase()}
        </span>
        <i className={`bi bi-chevron-down text-xs text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}></i>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50"
          role="listbox"
          aria-label={t('selectLanguage')}
        >
          <div className="px-3 py-2 border-b border-gray-100">
            <p className="text-xs text-gray-500 uppercase tracking-wider">{t('selectLanguage')}</p>
          </div>
          {Object.values(LANGUAGES).map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code as LanguageCode)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-gray-50 transition-colors ${
                currentLang.code === lang.code ? 'bg-secondary/5' : ''
              }`}
              role="option"
              aria-selected={currentLang.code === lang.code}
            >
              <span className="text-xl">{lang.flag}</span>
              <div className="flex-1">
                <p className={`text-sm font-medium ${currentLang.code === lang.code ? 'text-secondary' : 'text-primary'}`}>
                  {lang.nativeName}
                </p>
                <p className="text-xs text-gray-500">{lang.name}</p>
              </div>
              {currentLang.code === lang.code && (
                <i className="bi bi-check-lg text-secondary"></i>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
