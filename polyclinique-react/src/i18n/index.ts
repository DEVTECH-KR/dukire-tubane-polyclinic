// Main i18n exports
export { default } from './config';
export {
  LANGUAGES,
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  getCurrentLanguage,
  changeLanguage,
  type LanguageCode,
} from './config';

// Re-export hooks from react-i18next for convenience
export { useTranslation, Trans } from 'react-i18next';
