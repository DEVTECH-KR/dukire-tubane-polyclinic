export interface Staff {
  id: string;
  name: string;
  title: string;
  titleFr: string;
  specialty: string;
  specialtyFr: string;
  credentials: string;
  experience: number;
  image: string;
  department: string;
  bio?: string;
  bioFr?: string;
  education?: Education[];
  schedule?: Schedule[];
  rating?: Rating;
  isSenior?: boolean;
  isAvailable?: boolean;
  socialLinks?: SocialLinks;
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

export interface Rating {
  score: number;
  totalReviews: number;
}

export interface SocialLinks {
  twitter?: string;
  facebook?: string;
  linkedin?: string;
  email?: string;
}

export type StaffStatus = 'active' | 'busy' | 'offline';
