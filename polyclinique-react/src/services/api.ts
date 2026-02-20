/**
 * API Configuration
 * Centralized API client with authentication, token refresh, and error handling
 */
import axios, {
  AxiosInstance,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';
import i18n from '../i18n';

// ===========================================
// Configuration
// ===========================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';
const API_TIMEOUT = 30000; // 30 seconds

// Token keys
const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || 'polyclinique_auth_token';
const REFRESH_TOKEN_KEY = import.meta.env.VITE_REFRESH_TOKEN_KEY || 'polyclinique_refresh_token';

// ===========================================
// Types
// ===========================================

/**
 * Standard API response format from backend (success)
 */
export interface ApiResponse<T> {
  success: true;
  data: T;
  successCode?: string;
  params?: Record<string, unknown>;
  timestamp?: string;
  path?: string;
}

/**
 * Paginated API response format from backend
 * The backend transforms paginated responses to include meta information
 */
export interface PaginatedApiResponse<T> {
  success: true;
  data: T[];
  meta?: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  timestamp?: string;
  path?: string;
}

/**
 * Standard API error response from backend
 */
export interface ApiErrorResponse {
  success: false;
  errorCode: string;
  params?: Record<string, unknown>;
  timestamp?: string;
  path?: string;
}

/**
 * Paginated response format
 */
export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/**
 * API Error type (used internally)
 */
export interface ApiError {
  code: string;
  message: string;
  status: number;
  params?: Record<string, unknown>;
}

// ===========================================
// Token Management
// ===========================================

// Key to track storage preference
const REMEMBER_ME_KEY = 'polyclinique_remember_me';

export const tokenManager = {
  getAccessToken: (): string | null => {
    // Check both storages - user may have switched preference
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  },

  getRefreshToken: (): string | null => {
    return localStorage.getItem(REFRESH_TOKEN_KEY) || sessionStorage.getItem(REFRESH_TOKEN_KEY);
  },

  setTokens: (accessToken: string, refreshToken?: string, rememberMe: boolean = false): void => {
    // Clear tokens from both storages first
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);

    // Store remember me preference in localStorage (persists)
    localStorage.setItem(REMEMBER_ME_KEY, String(rememberMe));

    // Use appropriate storage
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, accessToken);
    if (refreshToken) {
      storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
  },

  clearTokens: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(REMEMBER_ME_KEY);
  },

  isAuthenticated: (): boolean => {
    return !!(localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY));
  },

  isRememberMe: (): boolean => {
    return localStorage.getItem(REMEMBER_ME_KEY) === 'true';
  },

  decodeToken: (token: string): Record<string, unknown> | null => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  },

  isTokenExpired: (token: string): boolean => {
    const decoded = tokenManager.decodeToken(token);
    if (!decoded || !decoded.exp) return true;
    const expiresAt = (decoded.exp as number) * 1000;
    return Date.now() >= expiresAt - 30000;
  },
};

// ===========================================
// Error Message Translation
// ===========================================

/**
 * Get translated error message from error code
 */
export const getErrorMessage = (errorCode: string, params?: Record<string, unknown>): string => {
  // Try to get translation from i18n
  const translationKey = `errors:${errorCode}`;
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

// ===========================================
// Axios Instance
// ===========================================

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  paramsSerializer: {
    serialize: (params) => {
      // Filter out undefined and null values before serializing
      const filteredParams: Record<string, string> = {};
      for (const key in params) {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
          filteredParams[key] = String(params[key]);
        }
      }
      return new URLSearchParams(filteredParams).toString();
    },
  },
});

// ===========================================
// Token Refresh Logic
// ===========================================

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onTokenRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = tokenManager.getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await axios.post<ApiResponse<{ accessToken: string; refreshToken: string }>>(
      `${API_BASE_URL}/auth/refresh`,
      { refreshToken },
      { headers: { 'Content-Type': 'application/json' } }
    );

    if (response.data.success && response.data.data) {
      const { accessToken, refreshToken: newRefreshToken } = response.data.data;
      tokenManager.setTokens(accessToken, newRefreshToken);
      return accessToken;
    }
    return null;
  } catch {
    tokenManager.clearTokens();
    return null;
  }
};

// ===========================================
// Request Interceptor
// ===========================================

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Skip auth header for public endpoints
    const publicEndpoints = [
      '/auth/login',
      '/auth/refresh',
      '/auth/password/forgot',
      '/auth/password/reset',
    ];

    const isPublicEndpoint = publicEndpoints.some(
      (endpoint) => config.url?.includes(endpoint)
    );

    if (!isPublicEndpoint) {
      const token = tokenManager.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ===========================================
// Response Interceptor
// ===========================================

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Don't try to refresh for login endpoint
      if (originalRequest.url?.includes('/auth/login')) {
        // Just pass through to error handling below
      } else if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          });
        });
      } else {
        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const newToken = await refreshAccessToken();
          isRefreshing = false;

          if (newToken) {
            onTokenRefreshed(newToken);
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          } else {
            tokenManager.clearTokens();
            window.dispatchEvent(new CustomEvent('auth:logout'));
            return Promise.reject(error);
          }
        } catch (refreshError) {
          isRefreshing = false;
          tokenManager.clearTokens();
          window.dispatchEvent(new CustomEvent('auth:logout'));
          return Promise.reject(refreshError);
        }
      }
    }

    // Extract error information from response
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let params: Record<string, unknown> | undefined;
    let status = error.response?.status || 500;

    if (error.response?.data) {
      const responseData = error.response.data as ApiErrorResponse;
      
      // Log for debugging
      if (import.meta.env.DEV) {
        console.log('Backend error response:', responseData);
      }
      
      // Extract errorCode from our standard format
      if (responseData.errorCode) {
        errorCode = responseData.errorCode;
        params = responseData.params;
      }
    } else if (!error.response) {
      // Network error
      errorCode = 'NETWORK_ERROR';
      status = 0;
    } else if (error.code === 'ECONNABORTED') {
      // Timeout
      errorCode = 'NETWORK_ERROR';
      status = 408;
    }

    // Get translated message
    const message = getErrorMessage(errorCode, params);

    // Create standardized error object
    const apiError: ApiError = {
      code: errorCode,
      message,
      status,
      params,
    };

    // Log errors in development
    if (import.meta.env.DEV) {
      console.error('API Error:', {
        url: originalRequest?.url,
        method: originalRequest?.method,
        status,
        errorCode,
        message,
      });
    }

    return Promise.reject(apiError);
  }
);

// ===========================================
// API Helper Methods
// ===========================================

export const api = {
  get: async <T>(url: string, params?: Record<string, unknown>): Promise<T> => {
    const response = await apiClient.get<ApiResponse<T>>(url, { params });
    return response.data.data;
  },

  post: async <T, D = unknown>(url: string, data?: D | FormData): Promise<T> => {
    const config = data instanceof FormData
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    const response = await apiClient.post<ApiResponse<T>>(url, data, config);
    return response.data.data;
  },

  put: async <T, D = unknown>(url: string, data?: D): Promise<T> => {
    const response = await apiClient.put<ApiResponse<T>>(url, data);
    return response.data.data;
  },

  patch: async <T, D = unknown>(url: string, data?: D): Promise<T> => {
    const response = await apiClient.patch<ApiResponse<T>>(url, data);
    return response.data.data;
  },

  delete: async <T>(url: string): Promise<T> => {
    const response = await apiClient.delete<ApiResponse<T>>(url);
    return response.data.data;
  },

  upload: async <T>(url: string, file: File | File[], fieldName = 'file', additionalData?: Record<string, string>): Promise<T> => {
    const formData = new FormData();
    
    if (Array.isArray(file)) {
      file.forEach((f) => formData.append(fieldName, f));
    } else {
      formData.append(fieldName, file);
    }

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }

    const response = await apiClient.post<ApiResponse<T>>(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  getFullResponse: async <T>(url: string, params?: Record<string, unknown>): Promise<ApiResponse<T>> => {
    const response = await apiClient.get<ApiResponse<T>>(url, { params });
    return response.data;
  },

  postFullResponse: async <T>(url: string, data?: Record<string, unknown>): Promise<ApiResponse<T>> => {
    const response = await apiClient.post<ApiResponse<T>>(url, data);
    return response.data;
  },

  /**
   * Get paginated data - reconstructs the paginated structure from the API response
   * The backend transforms { items, total, ... } to { data: items, meta: { total, ... } }
   * This method reconstructs it back to { items, total, page, pageSize, totalPages }
   */
  getPaginated: async <T>(url: string, params?: Record<string, unknown>): Promise<PaginatedResponse<T>> => {
    const response = await apiClient.get<PaginatedApiResponse<T>>(url, { params });
    const { data, meta } = response.data;
    return {
      items: data || [],
      total: meta?.total || 0,
      page: meta?.page || 1,
      pageSize: meta?.pageSize || 10,
      totalPages: meta?.totalPages || 1,
    };
  },
};

// ===========================================
// Export
// ===========================================

export { TOKEN_KEY, REFRESH_TOKEN_KEY, API_BASE_URL };
export default apiClient;
