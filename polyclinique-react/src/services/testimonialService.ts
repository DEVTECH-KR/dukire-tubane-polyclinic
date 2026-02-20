/**
 * Testimonial Service
 * Public API for testimonials displayed on the front-office
 */
import { api } from './api';
import { Testimonial } from '../types/testimonial';

export interface TestimonialPublicStats {
  total: number;
  averageRating: number;
  fiveStarCount: number;
}

export const testimonialService = {
  /**
   * Get all active testimonials (public)
   */
  async getAll(): Promise<Testimonial[]> {
    return api.get<Testimonial[]>('/testimonials');
  },

  /**
   * Get featured testimonials (public)
   * Used on homepage and other highlight sections
   */
  async getFeatured(limit: number = 6): Promise<Testimonial[]> {
    return api.get<Testimonial[]>('/testimonials/featured', { limit });
  },

  /**
   * Get testimonial statistics (public)
   */
  async getStats(): Promise<TestimonialPublicStats> {
    return api.get<TestimonialPublicStats>('/testimonials/stats');
  },
};

export default testimonialService;
