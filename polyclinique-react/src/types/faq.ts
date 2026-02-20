export interface FAQ {
  id: string;
  question: string;
  questionFr: string;
  answer: string;
  answerFr: string;
  category: FAQCategory;
  isActive?: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type FAQCategory = 
  | 'general'
  | 'appointments'
  | 'services'
  | 'insurance'
  | 'emergency'
  | 'visiting';

// Admin-specific types
export interface CreateFAQDto {
  question: string;
  questionFr: string;
  answer: string;
  answerFr: string;
  category: FAQCategory;
  isActive?: boolean;
  order?: number;
}

export interface UpdateFAQDto extends Partial<CreateFAQDto> {}

export interface FAQFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: FAQCategory;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface AdminFAQStats {
  total: number;
  active: number;
  inactive: number;
  byCategory: Record<string, number>;
}
