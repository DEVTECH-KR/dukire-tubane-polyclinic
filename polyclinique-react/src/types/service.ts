export interface Service {
  id: string;
  name: string;
  nameFr: string;
  description: string;
  descriptionFr: string;
  icon: string;
  category: ServiceCategory;
  features: string[];
  featuresFr: string[];
  image?: string;
  isAvailable24h?: boolean;
  isFeatured?: boolean;
  isActive?: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type ServiceCategory = 
  | 'primary-care'
  | 'specialty'
  | 'diagnostics'
  | 'emergency'
  | 'maternal'
  | 'prevention'
  | 'support';

export interface ServiceStats {
  patientsServed: number;
  medicalExperts: number;
  specializations: number;
  hoursService: number;
}

// Admin-specific types
export interface CreateServiceDto {
  name: string;
  nameFr: string;
  description: string;
  descriptionFr: string;
  icon: string;
  category: ServiceCategory;
  features?: string[];
  featuresFr?: string[];
  image?: string;
  isAvailable24h?: boolean;
  isFeatured?: boolean;
  isActive?: boolean;
  order?: number;
}

export interface UpdateServiceDto extends Partial<CreateServiceDto> {}

export interface ServiceFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: ServiceCategory;
  isActive?: boolean;
  isFeatured?: boolean;
  isAvailable24h?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface AdminServiceStats {
  total: number;
  active: number;
  inactive: number;
  featured: number;
  available24h: number;
}
