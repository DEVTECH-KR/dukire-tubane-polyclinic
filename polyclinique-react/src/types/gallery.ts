export interface GalleryItem {
  id: string;
  title: string;
  titleFr: string;
  description?: string;
  descriptionFr?: string;
  image: string;
  thumbnail?: string;
  category: GalleryCategory;
  order?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type GalleryCategory = 
  | 'facilities'
  | 'staff'
  | 'equipment'
  | 'events'
  | 'patients';

export interface GalleryFilter {
  id: string;
  name: string;
  nameFr: string;
  value: GalleryCategory | 'all';
}

// Admin-specific types
export interface CreateGalleryItemDto {
  title: string;
  titleFr: string;
  description?: string;
  descriptionFr?: string;
  image: string;
  thumbnail?: string;
  category: GalleryCategory;
  order?: number;
  isActive?: boolean;
}

export interface UpdateGalleryItemDto extends Partial<CreateGalleryItemDto> {}

export interface GalleryFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: GalleryCategory;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface AdminGalleryStats {
  total: number;
  active: number;
  inactive: number;
  byCategory: Record<string, number>;
}
