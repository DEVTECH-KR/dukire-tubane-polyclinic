import api from './api';
import {
  Partner,
  PartnerCategory,
  PartnershipTier,
  PartnershipApplication,
  PartnershipResponse,
  PartnersListResponse,
  PartnershipBenefit,
} from '../types';
import { mockPartners, mockPartnershipBenefits } from '../data/mockData';

// Set to false when backend is ready
const USE_MOCK_DATA = true;

/**
 * Partnership Service
 * Handles all partnership-related API calls
 */

export const partnerService = {
  /**
   * Get all partners with optional filtering
   */
  async getPartners(params?: {
    category?: PartnerCategory;
    tier?: PartnershipTier;
    featured?: boolean;
    page?: number;
    pageSize?: number;
  }): Promise<PartnersListResponse> {
    if (USE_MOCK_DATA) {
      let filtered = [...mockPartners].filter(p => p.isActive);
      
      if (params?.category) {
        filtered = filtered.filter(p => p.category === params.category);
      }
      if (params?.tier) {
        filtered = filtered.filter(p => p.tier === params.tier);
      }
      if (params?.featured) {
        filtered = filtered.filter(p => p.featured);
      }
      
      // Sort by tier (platinum > gold > silver > bronze) then by name
      const tierOrder = { platinum: 0, gold: 1, silver: 2, bronze: 3 };
      filtered.sort((a, b) => {
        const tierDiff = tierOrder[a.tier] - tierOrder[b.tier];
        if (tierDiff !== 0) return tierDiff;
        return a.name.localeCompare(b.name);
      });
      
      const page = params?.page || 1;
      const pageSize = params?.pageSize || 12;
      const start = (page - 1) * pageSize;
      const paginatedPartners = filtered.slice(start, start + pageSize);
      
      return {
        partners: paginatedPartners,
        total: filtered.length,
        page,
        pageSize,
      };
    }

    const response = await api.get<PartnersListResponse>('/partners', { params });
    return response.data;
  },

  /**
   * Get featured partners for homepage
   */
  async getFeaturedPartners(limit: number = 6): Promise<Partner[]> {
    if (USE_MOCK_DATA) {
      return mockPartners
        .filter(p => p.featured && p.isActive)
        .slice(0, limit);
    }

    const response = await api.get<Partner[]>('/partners/featured', {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Get partner by slug
   */
  async getPartnerBySlug(slug: string): Promise<Partner | null> {
    if (USE_MOCK_DATA) {
      return mockPartners.find(p => p.slug === slug) || null;
    }

    const response = await api.get<Partner>(`/partners/${slug}`);
    return response.data;
  },

  /**
   * Get partners by category
   */
  async getPartnersByCategory(category: PartnerCategory): Promise<Partner[]> {
    if (USE_MOCK_DATA) {
      return mockPartners.filter(p => p.category === category && p.isActive);
    }

    const response = await api.get<Partner[]>(`/partners/category/${category}`);
    return response.data;
  },

  /**
   * Get partnership benefits
   */
  async getPartnershipBenefits(): Promise<PartnershipBenefit[]> {
    if (USE_MOCK_DATA) {
      return mockPartnershipBenefits;
    }

    const response = await api.get<PartnershipBenefit[]>('/partnership/benefits');
    return response.data;
  },

  /**
   * Submit partnership application
   */
  async submitApplication(
    application: PartnershipApplication
  ): Promise<PartnershipResponse> {
    if (USE_MOCK_DATA) {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      console.log('Partnership application submitted:', application);
      
      return {
        success: true,
        message: 'Votre demande de partenariat a été soumise avec succès. Notre équipe vous contactera sous 48 heures.',
        applicationId: `APP-${Date.now()}`,
      };
    }

    const response = await api.post<PartnershipResponse>(
      '/partnership/apply',
      application
    );
    return response.data;
  },

  /**
   * Get partner categories with counts
   */
  async getCategoryCounts(): Promise<{ category: PartnerCategory; count: number; label: string }[]> {
    if (USE_MOCK_DATA) {
      const categoryLabels: Record<PartnerCategory, string> = {
        healthcare: 'Santé',
        insurance: 'Assurance',
        pharmaceutical: 'Pharmaceutique',
        equipment: 'Équipement Médical',
        ngo: 'ONG',
        academic: 'Académique',
        government: 'Gouvernement',
        corporate: 'Entreprises',
        other: 'Autres',
      };

      const counts = mockPartners
        .filter(p => p.isActive)
        .reduce((acc, partner) => {
          acc[partner.category] = (acc[partner.category] || 0) + 1;
          return acc;
        }, {} as Record<PartnerCategory, number>);

      return Object.entries(counts).map(([category, count]) => ({
        category: category as PartnerCategory,
        count,
        label: categoryLabels[category as PartnerCategory],
      }));
    }

    const response = await api.get<{ category: PartnerCategory; count: number; label: string }[]>(
      '/partners/categories/counts'
    );
    return response.data;
  },
};

export default partnerService;
