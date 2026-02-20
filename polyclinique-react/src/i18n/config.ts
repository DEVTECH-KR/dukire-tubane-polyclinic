import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translations
import { frTranslations } from './locales/fr';
import { enTranslations } from './locales/en';
import { kiTranslations } from './locales/ki';

/**
 * Supported languages configuration
 */
export const LANGUAGES = {
  fr: {
    code: 'fr',
    name: 'Français',
    nativeName: 'Français',
    flag: '🇫🇷',
    dir: 'ltr',
  },
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    dir: 'ltr',
  },
  ki: {
    code: 'ki',
    name: 'Kirundi',
    nativeName: 'Ikirundi',
    flag: '🇧🇮',
    dir: 'ltr',
  },
} as const;

export type LanguageCode = keyof typeof LANGUAGES;
export const DEFAULT_LANGUAGE: LanguageCode = 'fr';
export const SUPPORTED_LANGUAGES = Object.keys(LANGUAGES) as LanguageCode[];

/**
 * i18next configuration
 * Backend-ready: Can be extended to fetch translations from API
 */
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      fr: frTranslations,
      en: enTranslations,
      ki: kiTranslations,
    },
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES,
    
    // Default namespace
    defaultNS: 'common',
    ns: ['common', 'nav', 'home', 'about', 'services', 'departments', 'doctors', 'contact', 'appointment', 'news', 'partners', 'footer', 'errors'],
    
    // Detection options
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'preferredLanguage',
    },
    
    interpolation: {
      escapeValue: false, // React already escapes
    },

    // React options
    react: {
      useSuspense: true,
    },

    // Debug mode (disable in production)
    debug: import.meta.env.DEV,
  });

export default i18n;

/**
 * Helper function to get current language info
 */
export const getCurrentLanguage = () => {
  const code = i18n.language as LanguageCode;
  return LANGUAGES[code] || LANGUAGES[DEFAULT_LANGUAGE];
};

/**
 * Helper function to change language
 * Can be extended to sync with backend
 */
export const changeLanguage = async (code: LanguageCode): Promise<void> => {
  await i18n.changeLanguage(code);
  document.documentElement.lang = code;
  document.documentElement.dir = LANGUAGES[code].dir;
  
  // Store preference (can be synced with backend later)
  localStorage.setItem('preferredLanguage', code);
};

/**
 * Backend-ready: Function to load translations from API
 * Uncomment and implement when backend is ready
 */
// export const loadTranslationsFromAPI = async (language: LanguageCode, namespace: string) => {
//   const response = await fetch(`/api/translations/${language}/${namespace}`);
//   const translations = await response.json();
//   i18n.addResourceBundle(language, namespace, translations, true, true);
// };
