/**
 * Partnership Module Types
 * Defines all types related to partnerships and partner applications
 */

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

export interface Partner {
  id: string;
  name: string;
  slug: string;
  logo: string;
  website?: string;
  category: PartnerCategory;
  tier: PartnershipTier;
  status: PartnershipStatus;
  descriptionFr: string;
  descriptionEn?: string;
  partnerSince: string; // ISO date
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
  id?: string;
  organizationName: string;
  organizationType: PartnerCategory;
  contactPerson: string;
  position: string;
  email: string;
  phone: string;
  website?: string;
  address: string;
  country: string;
  proposedPartnership: string;
  objectives: string;
  expectedBenefits: string;
  previousCollaborations?: string;
  additionalInfo?: string;
  status?: 'submitted' | 'under_review' | 'approved' | 'rejected';
  submittedAt?: string;
}

export interface PartnershipResponse {
  success: boolean;
  message: string;
  applicationId?: string;
}

export interface PartnersListResponse {
  partners: Partner[];
  total: number;
  page: number;
  pageSize: number;
}
