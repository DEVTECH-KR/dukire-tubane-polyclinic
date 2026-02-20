/**
 * Public FAQ Service
 * Handles FAQ retrieval for the front-office
 */
import { api } from './api';
import { FAQ, FAQCategory } from '../types/faq';

export interface FAQCategoryCount {
  category: FAQCategory;
  count: number;
}

export const faqService = {
  /**
   * Get all active FAQs (public)
   * Optionally filter by category
   */
  async getAll(category?: FAQCategory): Promise<FAQ[]> {
    const params: Record<string, string> = {};
    if (category) {
      params.category = category;
    }
    // Pass params directly, not wrapped in { params }
    return api.get<FAQ[]>('/faq', Object.keys(params).length > 0 ? params : undefined);
  },

  /**
   * Get FAQ categories with counts
   */
  async getCategories(): Promise<FAQCategoryCount[]> {
    return api.get<FAQCategoryCount[]>('/faq/categories');
  },
};

export default faqService;
