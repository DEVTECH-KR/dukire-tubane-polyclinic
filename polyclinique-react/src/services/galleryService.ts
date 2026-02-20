/**
 * Gallery Service
 * Public API for gallery items displayed on the front-office
 */
import { api } from './api';
import { GalleryItem, GalleryCategory } from '../types/gallery';

export interface GalleryCategoryCount {
  category: GalleryCategory;
  count: number;
}

export const galleryService = {
  /**
   * Get all active gallery items (public)
   * Optionally filter by category
   */
  async getAll(category?: GalleryCategory): Promise<GalleryItem[]> {
    const params: Record<string, string> = {};
    if (category) {
      params.category = category;
    }
    return api.get<GalleryItem[]>('/gallery', Object.keys(params).length > 0 ? params : undefined);
  },

  /**
   * Get gallery categories with counts
   */
  async getCategories(): Promise<GalleryCategoryCount[]> {
    return api.get<GalleryCategoryCount[]>('/gallery/categories');
  },
};

export default galleryService;
