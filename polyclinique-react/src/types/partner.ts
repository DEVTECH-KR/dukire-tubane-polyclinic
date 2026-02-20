/**
 * Partnership Module Types
 * Defines all types related to partnerships and partner applications
 */

// Backend enum values (lowercase to match database)
export type PartnerCategory = 
  | 'healthcare'      // Healthcare organizations
  | 'insurance'       // Insurance companies
  | 'pharmaceutical'  // Pharmaceutical companies
  | 'equipment'       // Medical equipment suppliers
  | 'ngo'             // NGOs and non-profits
  | 'academic'        // Universities and research institutions
  | 'government'      // Government agencies
  | 'corporate'       // Corporate wellness programs
  | 'other';          // Other partnerships

export type PartnershipStatus = 'active' | 'pending' | 'inactive';

export type PartnershipTier = 'platinum' | 'gold' | 'silver' | 'bronze';

export type PartnershipApplicationStatus = 'pending' | 'under_review' | 'approved' | 'rejected';

export interface Partner {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  website?: string;
  category: PartnerCategory;
  tier: PartnershipTier;
  status: PartnershipStatus;
  descriptionFr?: string;
  descriptionEn?: string;
  partnerSince?: string; // ISO date
  featured: boolean;
  isActive: boolean;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  benefits?: string[]; // Benefits of partnership
  testimonial?: {
    quote: string;
    author: string;
    position: string;
  };
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Accreditation {
  id: string;
  name: string;
  logo: string;
  description?: string;
  descriptionFr?: string;
  issuedDate?: string;
  expiryDate?: string;
}

export interface PartnershipBenefit {
  id: string;
  icon: string;
  titleFr: string;
  titleEn?: string;
  descriptionFr: string;
  descriptionEn?: string;
}

export interface PartnershipApplication {
  id: string;
  referenceNumber: string;
  // Organization Information
  organizationName: string;
  category: PartnerCategory;
  website?: string;
  address?: string;
  country: string;
  organizationSize?: string;
  // Contact Person
  contactPerson: string;
  position?: string;
  email: string;
  phone: string;
  preferredContactMethod: string;
  // Partnership Details
  description: string;
  partnershipGoals: string;
  previousCollaborations?: string;
  expectedStartDate?: string;
  // Status and Review
  status: PartnershipApplicationStatus;
  notes?: string;
  rejectionReason?: string;
  rejectionFeedback?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  // Activation (link to Partner)
  partnerId?: string;
  partner?: Partner;
  activatedAt?: string;
  // Timestamps
  createdAt?: string;
  updatedAt?: string;
}

export interface PartnershipResponse {
  success: boolean;
  message: string;
  applicationId?: string;
  referenceNumber?: string;
}

// Rejection reason options
export type RejectionReason = 
  | 'scope_mismatch'
  | 'incomplete_information'
  | 'capacity_constraints'
  | 'geographic_limitations'
  | 'other';

export const rejectionReasonLabels: Record<RejectionReason, string> = {
  scope_mismatch: 'Objectifs non alignés',
  incomplete_information: 'Informations incomplètes',
  capacity_constraints: 'Capacité maximale atteinte',
  geographic_limitations: 'Limitations géographiques',
  other: 'Autre raison',
};

export interface PartnersListResponse {
  partners: Partner[];
  total: number;
  page: number;
  pageSize: number;
}

// ==================== Admin Types ====================

export interface PartnerFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: PartnerCategory;
  tier?: PartnershipTier;
  isActive?: boolean;
  featured?: boolean;
}

export interface PartnershipRequestFilterParams {
  page?: number;
  pageSize?: number;
  status?: PartnershipApplicationStatus;
}

export interface CreatePartnerDto {
  name: string;
  logo?: string;
  website?: string;
  category: PartnerCategory;
  tier?: PartnershipTier;
  status?: PartnershipStatus;
  descriptionFr?: string;
  descriptionEn?: string;
  partnerSince?: string;
  featured?: boolean;
  isActive?: boolean;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  benefits?: string[];
  testimonial?: {
    quote: string;
    author: string;
    position: string;
  };
  order?: number;
}

export interface UpdatePartnerDto extends Partial<CreatePartnerDto> {}

export interface AdminPartnerStats {
  total: number;
  active: number;
  inactive: number;
  featured: number;
  byCategory: Record<string, number>;
  byTier: Record<string, number>;
}

export interface AdminPartnershipRequestStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

/**
 * DTO for activating an approved partnership application into a Partner
 */
export interface ActivatePartnerDto {
  logo?: string;
  tier?: PartnershipTier;
  descriptionEn?: string;
  partnerSince?: string;
  benefits?: string[];
  featured?: boolean;
}

/**
 * Response from partner activation
 */
export interface ActivatePartnerResponse {
  partner: Partner;
  application: PartnershipApplication;
}
