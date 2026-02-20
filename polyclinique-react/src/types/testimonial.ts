export interface Testimonial {
  id: string;
  name: string;
  role: string;
  roleFr: string;
  image?: string;
  content: string;
  contentFr: string;
  rating: number;
  date?: string;
  department?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TestimonialStats {
  totalTestimonials: number;
  averageRating: number;
  satisfactionRate: number;
}

// Admin-specific types
export interface CreateTestimonialDto {
  name: string;
  role: string;
  roleFr: string;
  image?: string;
  content: string;
  contentFr: string;
  rating: number;
  date?: string;
  department?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  order?: number;
}

export interface UpdateTestimonialDto extends Partial<CreateTestimonialDto> {}

export interface TestimonialFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  department?: string;
  rating?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface AdminTestimonialStats {
  total: number;
  active: number;
  inactive: number;
  featured: number;
  averageRating: number;
  byRating: Record<number, number>;
}
