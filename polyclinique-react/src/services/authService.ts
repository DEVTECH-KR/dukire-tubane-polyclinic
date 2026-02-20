/**
 * Authentication Service
 * Handles all authentication-related API calls
 */
import { api, tokenManager, ApiError } from './api';
import type { AdminUser } from '../types/admin';

// ===========================================
// Types
// ===========================================

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: AdminUser;
  accessToken: string;
  refreshToken: string;
  requiresTwoFactor?: boolean;
  pendingToken?: string;
}

export interface TwoFactorSetupResponse {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface TwoFactorVerifyRequest {
  code: string;
  pendingToken?: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

// ===========================================
// Auth Service
// ===========================================

export const authService = {
  /**
   * Login with email and password
   */
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', credentials);
    
    // If 2FA is not required, store tokens with rememberMe preference
    if (!response.requiresTwoFactor && response.accessToken) {
      tokenManager.setTokens(response.accessToken, response.refreshToken, credentials.rememberMe || false);
    }
    
    return response;
  },

  /**
   * Verify 2FA code during login
   */
  verify2FA: async (code: string, pendingToken: string, rememberMe: boolean = false): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/2fa/verify', {
      code,
      pendingToken,
    });
    
    if (response.accessToken) {
      tokenManager.setTokens(response.accessToken, response.refreshToken, rememberMe);
    }
    
    return response;
  },

  /**
   * Logout - invalidate tokens
   */
  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout', {});
    } catch {
      // Ignore errors during logout
    } finally {
      tokenManager.clearTokens();
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
  },

  /**
   * Refresh access token
   */
  refreshToken: async (): Promise<RefreshTokenResponse | null> => {
    const refreshToken = tokenManager.getRefreshToken();
    if (!refreshToken) return null;

    try {
      const response = await api.post<RefreshTokenResponse>('/auth/refresh', { refreshToken });
      // Preserve the rememberMe setting when refreshing
      tokenManager.setTokens(response.accessToken, response.refreshToken, tokenManager.isRememberMe());
      return response;
    } catch {
      tokenManager.clearTokens();
      return null;
    }
  },

  /**
   * Get current user profile
   */
  getCurrentUser: async (): Promise<AdminUser> => {
    return api.get<AdminUser>('/admin/users/profile');
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: Partial<Pick<AdminUser, 'firstName' | 'lastName' | 'avatar'>>): Promise<AdminUser> => {
    return api.put<AdminUser>('/admin/users/profile', data);
  },

  /**
   * Change password
   */
  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    await api.post('/admin/users/profile/password', data);
  },

  /**
   * Request password reset email
   */
  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/auth/password/forgot', { email });
  },

  /**
   * Reset password with token
   */
  resetPassword: async (data: PasswordResetConfirm): Promise<void> => {
    await api.post('/auth/password/reset', data);
  },

  /**
   * Validate reset token
   */
  validateResetToken: async (token: string): Promise<{ valid: boolean; email?: string }> => {
    return api.get<{ valid: boolean; email?: string }>('/auth/password/verify-token', { token });
  },

  // ===========================================
  // 2FA Management
  // ===========================================

  /**
   * Setup 2FA - get QR code and secret
   */
  setup2FA: async (): Promise<TwoFactorSetupResponse> => {
    return api.post<TwoFactorSetupResponse>('/auth/2fa/setup', {});
  },

  /**
   * Enable 2FA after verifying code from authenticator app
   */
  enable2FA: async (code: string): Promise<{ backupCodes: string[] }> => {
    return api.post<{ backupCodes: string[] }>('/auth/2fa/enable', { code });
  },

  /**
   * Disable 2FA (requires current password for security)
   */
  disable2FA: async (password: string): Promise<void> => {
    await api.post('/auth/2fa/disable', { password });
  },

  /**
   * Verify 2FA with backup code during login
   */
  verifyWithBackupCode: async (backupCode: string, pendingToken: string, rememberMe: boolean = false): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/2fa/backup', {
      backupCode,
      pendingToken,
    });
    
    if (response.accessToken) {
      tokenManager.setTokens(response.accessToken, response.refreshToken, rememberMe);
    }
    
    return response;
  },

  // ===========================================
  // Token Utilities
  // ===========================================

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return tokenManager.isAuthenticated();
  },

  /**
   * Get current access token
   */
  getToken: (): string | null => {
    return tokenManager.getAccessToken();
  },

  /**
   * Clear all tokens (local logout)
   */
  clearTokens: (): void => {
    tokenManager.clearTokens();
  },

  /**
   * Validate current session
   */
  validateSession: async (): Promise<boolean> => {
    try {
      await authService.getCurrentUser();
      return true;
    } catch (error) {
      const apiError = error as ApiError;
      if (apiError.status === 401) {
        tokenManager.clearTokens();
        return false;
      }
      throw error;
    }
  },
};

export default authService;
