/**
 * Admin Partner Management Service
 * Handles partner and partnership request management for admin panel
 */
import { api, PaginatedResponse } from '../api';
import {
  Partner,
  PartnershipApplication,
  PartnerFilterParams,
  PartnershipRequestFilterParams,
  CreatePartnerDto,
  UpdatePartnerDto,
  AdminPartnerStats,
  AdminPartnershipRequestStats,
  PartnershipApplicationStatus,
  ActivatePartnerDto,
  ActivatePartnerResponse,
} from '../../types/partner';

export const adminPartnerService = {
  // ==================== Partners ====================

  /**
   * Get all partners (admin - paginated with filters)
   */
  async getAll(filters?: PartnerFilterParams): Promise<PaginatedResponse<Partner>> {
    const params: Record<string, string | number> = {
      page: filters?.page || 1,
      pageSize: filters?.pageSize || 20,
    };

    if (filters?.search) {
      params.search = filters.search;
    }
    if (filters?.category) {
      params.category = filters.category;
    }
    if (filters?.tier) {
      params.tier = filters.tier;
    }
    if (filters?.isActive !== undefined) {
      params.isActive = filters.isActive ? 'true' : 'false';
    }
    if (filters?.featured !== undefined) {
      params.featured = filters.featured ? 'true' : 'false';
    }

    return api.getPaginated<Partner>('/admin/partners', params);
  },

  /**
   * Get partner by ID
   */
  async getById(id: string): Promise<Partner> {
    return api.get<Partner>(`/admin/partners/${id}`);
  },

  /**
   * Get partner statistics
   */
  async getStats(): Promise<AdminPartnerStats> {
    return api.get<AdminPartnerStats>('/admin/partners/stats');
  },

  /**
   * Create new partner
   */
  async create(data: CreatePartnerDto): Promise<Partner> {
    return api.post<Partner>('/admin/partners', data);
  },

  /**
   * Update partner
   */
  async update(id: string, data: UpdatePartnerDto): Promise<Partner> {
    return api.put<Partner>(`/admin/partners/${id}`, data);
  },

  /**
   * Toggle partner active status
   */
  async toggleActive(id: string): Promise<Partner> {
    return api.post<Partner>(`/admin/partners/${id}/toggle-active`, {});
  },

  /**
   * Toggle partner featured status
   */
  async toggleFeatured(id: string): Promise<Partner> {
    return api.post<Partner>(`/admin/partners/${id}/toggle-featured`, {});
  },

  /**
   * Delete partner
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/partners/${id}`);
  },

  // ==================== Partnership Requests ====================

  /**
   * Get all partnership requests (admin - paginated with filters)
   */
  async getRequests(filters?: PartnershipRequestFilterParams): Promise<PaginatedResponse<PartnershipApplication>> {
    const params: Record<string, string | number> = {
      page: filters?.page || 1,
      pageSize: filters?.pageSize || 20,
    };

    if (filters?.status) {
      params.status = filters.status;
    }

    return api.getPaginated<PartnershipApplication>('/admin/partnership-requests', params);
  },

  /**
   * Get partnership request by ID
   */
  async getRequestById(id: string): Promise<PartnershipApplication> {
    return api.get<PartnershipApplication>(`/admin/partnership-requests/${id}`);
  },

  /**
   * Get partnership request statistics
   */
  async getRequestStats(): Promise<AdminPartnershipRequestStats> {
    return api.get<AdminPartnershipRequestStats>('/admin/partnership-requests/stats');
  },

  /**
   * Update partnership request status
   */
  async updateRequestStatus(
    id: string,
    status: PartnershipApplicationStatus,
    notes?: string,
    rejectionReason?: string,
    rejectionFeedback?: string,
  ): Promise<PartnershipApplication> {
    return api.put<PartnershipApplication>(`/admin/partnership-requests/${id}/status`, {
      status,
      notes,
      rejectionReason,
      rejectionFeedback,
    });
  },

  /**
   * Approve partnership request
   */
  async approveRequest(id: string, notes?: string): Promise<PartnershipApplication> {
    return this.updateRequestStatus(id, 'approved', notes);
  },

  /**
   * Reject partnership request with reason and feedback
   */
  async rejectRequest(
    id: string,
    notes?: string,
    rejectionReason?: string,
    rejectionFeedback?: string,
  ): Promise<PartnershipApplication> {
    return this.updateRequestStatus(id, 'rejected', notes, rejectionReason, rejectionFeedback);
  },

  /**
   * Activate an approved partnership request into an active Partner
   */
  async activateRequest(
    id: string,
    data: ActivatePartnerDto,
  ): Promise<ActivatePartnerResponse> {
    return api.post<ActivatePartnerResponse>(`/admin/partnership-requests/${id}/activate`, data);
  },
};

export default adminPartnerService;
