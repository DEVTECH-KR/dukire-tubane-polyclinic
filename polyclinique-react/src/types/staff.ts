export interface Staff {
  id: string;
  name: string;
  slug?: string;
  title: string;
  titleFr: string;
  specialty: string;
  specialtyFr: string;
  credentials: string;
  experience: number;
  image?: string;
  departmentId?: string;
  department?: {
    id: string;
    name: string;
    nameFr: string;
  };
  bio?: string;
  bioFr?: string;
  education?: Education[];
  schedule?: Schedule[];
  rating?: number;
  totalReviews?: number;
  isSenior?: boolean;
  isAvailable?: boolean;
  isActive?: boolean;
  order?: number;
  socialLinks?: SocialLinks;
  createdAt?: string;
  updatedAt?: string;
}

export interface Education {
  institution: string;
  degree: string;
  year?: number;
}

export interface Schedule {
  day: string;
  dayFr: string;
  startTime: string;
  endTime: string;
  isClosed?: boolean;
}

export interface SocialLinks {
  twitter?: string;
  facebook?: string;
  linkedin?: string;
  email?: string;
}

export type StaffStatus = 'active' | 'busy' | 'offline';

// Admin-specific types
export interface CreateStaffDto {
  name: string;
  title: string;
  titleFr: string;
  specialty: string;
  specialtyFr: string;
  credentials: string;
  experience: number;
  image?: string;
  departmentId?: string;
  bio?: string;
  bioFr?: string;
  education?: Education[];
  schedule?: Schedule[];
  socialLinks?: SocialLinks;
  isSenior?: boolean;
  isAvailable?: boolean;
  isActive?: boolean;
  order?: number;
}

export interface UpdateStaffDto extends Partial<CreateStaffDto> {}

export interface StaffFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  departmentId?: string;
  isActive?: boolean;
  isAvailable?: boolean;
  isSenior?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface AdminStaffStats {
  total: number;
  active: number;
  inactive: number;
  available: number;
  unavailable: number;
  seniors: number;
  averageExperience: number;
  byDepartment: Record<string, number>;
}
