/**
 * Settings Service
 * Handles all settings-related API calls for admin panel
 */
import { api } from '../api';
import { Settings, UpdateSettingsDto, PublicSettings } from '../../types/settings';

export const settingsService = {
  /**
   * Get all settings (admin only)
   */
  async getSettings(): Promise<Settings> {
    return api.get<Settings>('/admin/settings');
  },

  /**
   * Update settings (admin only)
   * Supports partial updates - only send the sections you want to update
   */
  async updateSettings(data: UpdateSettingsDto): Promise<Settings> {
    return api.put<Settings>('/admin/settings', data);
  },

  /**
   * Get public settings (no auth required)
   * Returns a subset of settings for public display
   */
  async getPublicSettings(): Promise<PublicSettings> {
    return api.get<PublicSettings>('/settings');
  },
};

export default settingsService;
