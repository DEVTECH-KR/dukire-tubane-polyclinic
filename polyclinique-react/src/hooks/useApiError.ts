/**
 * useApiError Hook
 * Provides consistent error handling with toast notifications
 * across the entire application
 */

import { useCallback } from 'react';
import { useToast } from '../components/common/Toast';
import { parseError, formatValidationErrors, shouldLogout, ParsedError } from '../utils/errorHandler';
import { tokenManager } from '../services/api';

interface UseApiErrorOptions {
  /**
   * Show toast notification for errors (default: true)
   */
  showToast?: boolean;
  
  /**
   * Custom error handler function
   */
  onError?: (error: ParsedError) => void;
  
  /**
   * Redirect to login on auth errors (default: true)
   */
  redirectOnAuthError?: boolean;
}

interface UseApiErrorReturn {
  /**
   * Handle an error and show appropriate feedback
   */
  handleError: (error: unknown) => ParsedError;
  
  /**
   * Handle error silently (no toast) but still parse it
   */
  handleSilentError: (error: unknown) => ParsedError;
  
  /**
   * Show a custom error message via toast
   */
  showError: (message: string, title?: string) => void;
  
  /**
   * Show success message via toast
   */
  showSuccess: (message: string, title?: string) => void;
  
  /**
   * Show warning message via toast
   */
  showWarning: (message: string, title?: string) => void;
  
  /**
   * Show info message via toast
   */
  showInfo: (message: string, title?: string) => void;
}

export const useApiError = (options: UseApiErrorOptions = {}): UseApiErrorReturn => {
  const { 
    showToast = true, 
    onError,
    redirectOnAuthError = true,
  } = options;
  
  // Destructure individual toast methods to get stable references
  // (they are wrapped in useCallback in ToastContext)
  const { 
    error: toastError, 
    success: toastSuccess, 
    warning: toastWarning, 
    info: toastInfo 
  } = useToast();

  /**
   * Handle an error - parse it and show toast notification
   */
  const handleError = useCallback((error: unknown): ParsedError => {
    const parsedError = parseError(error);
    
    // Check if we need to logout
    if (shouldLogout(parsedError) && redirectOnAuthError) {
      tokenManager.clearTokens();
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
    
    // Show toast notification
    if (showToast) {
      let message = parsedError.message;
      
      // Include validation details if present
      if (parsedError.details && Object.keys(parsedError.details).length > 0) {
        message = formatValidationErrors(parsedError.details);
      }
      
      toastError(message, {
        title: parsedError.title,
        duration: parsedError.isServerError ? 8000 : 6000,
      });
    }
    
    // Call custom handler if provided
    if (onError) {
      onError(parsedError);
    }
    
    return parsedError;
  }, [showToast, onError, redirectOnAuthError, toastError]);

  /**
   * Handle error silently - parse but don't show toast
   */
  const handleSilentError = useCallback((error: unknown): ParsedError => {
    const parsedError = parseError(error);
    
    // Check if we need to logout
    if (shouldLogout(parsedError) && redirectOnAuthError) {
      tokenManager.clearTokens();
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
    
    // Call custom handler if provided
    if (onError) {
      onError(parsedError);
    }
    
    return parsedError;
  }, [onError, redirectOnAuthError]);

  /**
   * Show a custom error message
   */
  const showError = useCallback((message: string, title?: string) => {
    toastError(message, { title });
  }, [toastError]);

  /**
   * Show success message
   */
  const showSuccess = useCallback((message: string, title?: string) => {
    toastSuccess(message, { title });
  }, [toastSuccess]);

  /**
   * Show warning message
   */
  const showWarning = useCallback((message: string, title?: string) => {
    toastWarning(message, { title });
  }, [toastWarning]);

  /**
   * Show info message
   */
  const showInfo = useCallback((message: string, title?: string) => {
    toastInfo(message, { title });
  }, [toastInfo]);

  return {
    handleError,
    handleSilentError,
    showError,
    showSuccess,
    showWarning,
    showInfo,
  };
};

export default useApiError;
