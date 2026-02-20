export interface Department {
  id: string;
  name: string;
  nameFr: string;
  category: string;
  categoryFr: string;
  description: string;
  descriptionFr: string;
  icon: string;
  image: string;
  features: string[];
  featuresFr: string[];
  stats?: DepartmentStats;
  isEmergency?: boolean;
  isFeatured?: boolean;
  order?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DepartmentStats {
  specialists: number;
  procedures: number;
}

export interface DepartmentCategory {
  id: string;
  name: string;
  nameFr: string;
  departments: string[];
}

// Admin-specific types
export interface CreateDepartmentDto {
  name: string;
  nameFr: string;
  category: string;
  categoryFr: string;
  description: string;
  descriptionFr: string;
  icon: string;
  image?: string;
  features?: string[];
  featuresFr?: string[];
  stats?: DepartmentStats;
  isEmergency?: boolean;
  isFeatured?: boolean;
  order?: number;
  isActive?: boolean;
}

export interface UpdateDepartmentDto extends Partial<CreateDepartmentDto> {}

export interface DepartmentFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  isEmergency?: boolean;
  isFeatured?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}
