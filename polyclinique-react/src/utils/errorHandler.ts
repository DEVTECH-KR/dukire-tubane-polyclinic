/**
 * Error Handler Utilities
 * Provides consistent error handling and message translation
 * Works with code-based error system for i18n support
 */

import i18n from '../i18n';
import { ApiError } from '../services/api';

// ===========================================
// Types
// ===========================================

export interface ParsedError {
  /** Error code from backend */
  code: string;
  /** Translated user-friendly message */
  message: string;
  /** Translated error title for display */
  title: string;
  /** HTTP status code */
  status: number;
  /** Additional params from backend (for interpolation) */
  params?: Record<string, unknown>;
  /** Validation details if applicable */
  details?: Record<string, string>;
  /** Whether this is a server error (5xx) */
  isServerError: boolean;
  /** Whether this is an auth error */
  isAuthError: boolean;
  /** Whether this is a validation error */
  isValidationError: boolean;
}

// ===========================================
// Error Title Translations
// ===========================================

const ERROR_TITLES: Record<string, Record<string, string>> = {
  fr: {
    AUTH: 'Erreur d\'authentification',
    USER: 'Erreur utilisateur',
    DEPARTMENT: 'Erreur département',
    SERVICE: 'Erreur service',
    DOCTOR: 'Erreur médecin',
    APPOINTMENT: 'Erreur rendez-vous',
    NEWS: 'Erreur actualités',
    PARTNER: 'Erreur partenaire',
    FILE: 'Erreur fichier',
    VALIDATION: 'Erreur de validation',
    NETWORK: 'Erreur de connexion',
    DEFAULT: 'Erreur',
  },
  en: {
    AUTH: 'Authentication Error',
    USER: 'User Error',
    DEPARTMENT: 'Department Error',
    SERVICE: 'Service Error',
    DOCTOR: 'Doctor Error',
    APPOINTMENT: 'Appointment Error',
    NEWS: 'News Error',
    PARTNER: 'Partner Error',
    FILE: 'File Error',
    VALIDATION: 'Validation Error',
    NETWORK: 'Connection Error',
    DEFAULT: 'Error',
  },
  ki: {
    AUTH: 'Ikosa ry\'iyinjira',
    USER: 'Ikosa ry\'umukoresha',
    DEPARTMENT: 'Ikosa ry\'ishami',
    SERVICE: 'Ikosa rya serivisi',
    DOCTOR: 'Ikosa ry\'umuganga',
    APPOINTMENT: 'Ikosa ry\'igihe co guhura',
    NEWS: 'Ikosa ry\'inkuru',
    PARTNER: 'Ikosa ry\'umufatanyabikorwa',
    FILE: 'Ikosa ry\'idosiye',
    VALIDATION: 'Ikosa ryo gusuzuma',
    NETWORK: 'Ikosa ry\'iyungana',
    DEFAULT: 'Ikosa',
  },
};

// ===========================================
// Helper Functions
// ===========================================

/**
 * Get the error category from an error code
 */
const getErrorCategory = (code: string): string => {
  const prefix = code.split('_')[0];
  return prefix || 'DEFAULT';
};

/**
 * Get translated error title based on error code category
 */
export const getErrorTitle = (code: string): string => {
  const lang = i18n.language || 'fr';
  const category = getErrorCategory(code);
  const titles = ERROR_TITLES[lang] || ERROR_TITLES.fr;
  return titles[category] || titles.DEFAULT;
};

/**
 * Get translated error message from error code
 */
export const getErrorMessage = (code: string, params?: Record<string, unknown>): string => {
  // Try to get translation
  const translationKey = `errors:${code}`;
  const translated = i18n.t(translationKey, {
    ...params,
    defaultValue: '',
  });

  // If translation found, return it
  if (translated && translated !== translationKey && translated !== '') {
    return translated;
  }

  // Fallback to default error message
  return i18n.t('errors:INTERNAL_SERVER_ERROR', {
    defaultValue: 'Une erreur inattendue est survenue.',
  });
};

/**
 * Parse any error into a standardized ParsedError object
 */
export const parseError = (error: unknown): ParsedError => {
  // Default error
  let code = 'INTERNAL_SERVER_ERROR';
  let status = 500;
  let params: Record<string, unknown> | undefined;
  let details: Record<string, string> | undefined;

  // Handle ApiError type (from our API client)
  if (isApiError(error)) {
    code = error.code;
    status = error.status;
    params = error.params;
  }
  // Handle Axios error structure
  else if (isAxiosLikeError(error)) {
    status = error.response?.status || 500;
    const data = error.response?.data as Record<string, unknown> | undefined;
    
    if (data?.errorCode) {
      code = data.errorCode as string;
      params = data.params as Record<string, unknown>;
    }
  }
  // Handle network/timeout errors
  else if (error instanceof Error) {
    if (error.message.includes('Network') || error.message.includes('network')) {
      code = 'NETWORK_ERROR';
      status = 0;
    } else if (error.message.includes('timeout')) {
      code = 'NETWORK_ERROR';
      status = 408;
    }
  }

  // Extract validation errors from params
  if (params?.validationErrors && Array.isArray(params.validationErrors)) {
    details = {};
    (params.validationErrors as string[]).forEach((msg, index) => {
      details![`field_${index}`] = msg;
    });
  }

  // Get translated message - for validation errors, show the actual validation messages
  let message: string;
  if (code === 'VALIDATION_FAILED' && details && Object.keys(details).length > 0) {
    // Show the actual validation errors
    message = Object.values(details).join('\n');
  } else {
    message = getErrorMessage(code, params);
  }
  
  const title = getErrorTitle(code);

  // Determine error type flags
  const isServerError = status >= 500;
  const isAuthError = code.startsWith('AUTH_');
  const isValidationError = code.startsWith('VALIDATION_');

  return {
    code,
    message,
    title,
    status,
    params,
    details,
    isServerError,
    isAuthError,
    isValidationError,
  };
};

/**
 * Check if error is our ApiError type
 */
const isApiError = (error: unknown): error is ApiError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    'status' in error
  );
};

/**
 * Check if error looks like an Axios error
 */
const isAxiosLikeError = (error: unknown): error is { response?: { status?: number; data?: unknown } } => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  );
};

/**
 * Format validation errors into a readable string
 */
export const formatValidationErrors = (details: Record<string, string>): string => {
  return Object.entries(details)
    .map(([field, error]) => `${field}: ${error}`)
    .join('\n');
};

/**
 * Check if error should trigger logout
 */
export const shouldLogout = (error: ParsedError): boolean => {
  const logoutCodes = [
    'AUTH_TOKEN_EXPIRED',
    'AUTH_TOKEN_INVALID',
    'AUTH_SESSION_EXPIRED',
  ];
  return logoutCodes.includes(error.code);
};

/**
 * Check if error is retryable
 */
export const isRetryable = (error: ParsedError): boolean => {
  const retryableCodes = [
    'NETWORK_ERROR',
    'INTERNAL_SERVER_ERROR',
    'SERVICE_UNAVAILABLE',
    'DATABASE_ERROR',
  ];
  return retryableCodes.includes(error.code);
};

/**
 * Check if error is a specific error code
 */
export const isErrorCode = (error: unknown, code: string): boolean => {
  if (isApiError(error)) {
    return error.code === code;
  }
  const parsed = parseError(error);
  return parsed.code === code;
};

// ===========================================
// Export error codes for reference
// ===========================================

export const ErrorCodes = {
  // Authentication
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_UNAUTHORIZED: 'AUTH_UNAUTHORIZED',
  AUTH_FORBIDDEN: 'AUTH_FORBIDDEN',
  AUTH_ACCOUNT_LOCKED: 'AUTH_ACCOUNT_LOCKED',
  AUTH_ACCOUNT_DISABLED: 'AUTH_ACCOUNT_DISABLED',
  AUTH_2FA_REQUIRED: 'AUTH_2FA_REQUIRED',
  AUTH_2FA_INVALID_CODE: 'AUTH_2FA_INVALID_CODE',
  
  // Validation
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  VALIDATION_INVALID_INPUT: 'VALIDATION_INVALID_INPUT',
  
  // Network
  NETWORK_ERROR: 'NETWORK_ERROR',
  
  // System
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;
