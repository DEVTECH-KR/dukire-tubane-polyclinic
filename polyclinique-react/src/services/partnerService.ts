/**
 * Partnership Service
 * Handles all partnership-related API calls
 */
import { api } from './api';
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

// Use mock data based on environment variable
const USE_MOCK_DATA = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';

export const partnerService = {
  /**
   * Get all partners with optional filtering (public)
   */
  async getPartners(params?: {
    category?: PartnerCategory;
    page?: number;
    pageSize?: number;
  }): Promise<PartnersListResponse> {
    if (USE_MOCK_DATA) {
      let filtered = [...mockPartners].filter(p => p.isActive);
      
      if (params?.category) {
        filtered = filtered.filter(p => p.category === params.category);
      }
      
      const tierOrder = { platinum: 0, gold: 1, silver: 2, bronze: 3 };
      filtered.sort((a, b) => {
        const tierDiff = tierOrder[a.tier] - tierOrder[b.tier];
        if (tierDiff !== 0) return tierDiff;
        return a.name.localeCompare(b.name);
      });
      
      const page = params?.page || 1;
      const pageSize = params?.pageSize || 50;
      const start = (page - 1) * pageSize;
      const paginatedPartners = filtered.slice(start, start + pageSize);
      
      return {
        partners: paginatedPartners,
        total: filtered.length,
        page,
        pageSize,
      };
    }
    
    // Only send allowed params to public endpoint
    const queryParams: Record<string, string | number> = {};
    if (params?.category) queryParams.category = params.category;
    if (params?.page) queryParams.page = params.page;
    if (params?.pageSize) queryParams.pageSize = params.pageSize;
    
    return api.get<PartnersListResponse>('/partners', queryParams);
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
    return api.get<Partner[]>('/partners/featured', { limit });
  },

  /**
   * Get partner by slug
   */
  async getPartnerBySlug(slug: string): Promise<Partner | null> {
    if (USE_MOCK_DATA) {
      return mockPartners.find(p => p.slug === slug) || null;
    }
    return api.get<Partner>(`/partners/slug/${slug}`);
  },

  /**
   * Get partners by category
   */
  async getPartnersByCategory(category: PartnerCategory): Promise<Partner[]> {
    if (USE_MOCK_DATA) {
      return mockPartners.filter(p => p.category === category && p.isActive);
    }
    return api.get<Partner[]>(`/partners/category/${category}`);
  },

  /**
   * Get partnership benefits
   */
  async getPartnershipBenefits(): Promise<PartnershipBenefit[]> {
    if (USE_MOCK_DATA) {
      return mockPartnershipBenefits;
    }
    return api.get<PartnershipBenefit[]>('/partners/benefits');
  },

  /**
   * Submit partnership application (Public)
   */
  async submitApplication(application: {
    organizationName: string;
    category: PartnerCategory;
    contactPerson: string;
    position?: string;
    email: string;
    phone: string;
    website?: string;
    address?: string;
    country?: string;
    organizationSize?: string;
    preferredContactMethod?: string;
    description: string;
    partnershipGoals: string;
    previousCollaborations?: string;
    expectedStartDate?: string;
  }): Promise<PartnershipResponse> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      return {
        success: true,
        message: 'Votre demande de partenariat a été soumise avec succès. Vous recevrez un email de confirmation.',
        applicationId: `APP-${Date.now()}`,
        referenceNumber: `PDT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      };
    }
    
    // Submit to backend and return success response
    const result = await api.post<PartnershipApplication>('/partners/apply', application);
    return {
      success: true,
      message: 'Votre demande de partenariat a été soumise avec succès. Un email de confirmation vous a été envoyé.',
      applicationId: result.id,
      referenceNumber: result.referenceNumber,
    };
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
    return api.get<{ category: PartnerCategory; count: number; label: string }[]>('/partners/categories');
  },

  // ===========================================
  // Admin Operations
  // ===========================================

  /**
   * Create a partner (Admin)
   */
  async create(data: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>): Promise<Partner> {
    return api.post<Partner>('/admin/partners', data);
  },

  /**
   * Update a partner (Admin)
   */
  async update(id: string, data: Partial<Partner>): Promise<Partner> {
    return api.put<Partner>(`/admin/partners/${id}`, data);
  },

  /**
   * Delete a partner (Admin)
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/partners/${id}`);
  },

  /**
   * Toggle partner active status (Admin)
   */
  async toggleActive(id: string): Promise<Partner> {
    return api.patch<Partner>(`/admin/partners/${id}/toggle-active`, {});
  },

  /**
   * Toggle featured status (Admin)
   */
  async toggleFeatured(id: string): Promise<Partner> {
    return api.patch<Partner>(`/admin/partners/${id}/toggle-featured`, {});
  },

  // ===========================================
  // Partnership Applications Admin
  // ===========================================

  /**
   * Get all partnership applications (Admin)
   */
  async getApplications(params?: {
    status?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ items: PartnershipApplication[]; total: number }> {
    return api.get<{ items: PartnershipApplication[]; total: number }>('/admin/partnership-requests', params);
  },

  /**
   * Get application by ID (Admin)
   */
  async getApplication(id: string): Promise<PartnershipApplication> {
    return api.get<PartnershipApplication>(`/admin/partnership-requests/${id}`);
  },

  /**
   * Approve application (Admin)
   */
  async approveApplication(id: string, notes?: string): Promise<PartnershipApplication> {
    return api.patch<PartnershipApplication>(`/admin/partnership-requests/${id}/approve`, { notes });
  },

  /**
   * Reject application (Admin)
   */
  async rejectApplication(id: string, reason: string): Promise<PartnershipApplication> {
    return api.patch<PartnershipApplication>(`/admin/partnership-requests/${id}/reject`, { reason });
  },

  /**
   * Get application statistics (Admin)
   */
  async getApplicationStats(): Promise<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  }> {
    return api.get<{
      total: number;
      pending: number;
      approved: number;
      rejected: number;
    }>('/admin/partnership-requests/stats');
  },
};

export default partnerService;
