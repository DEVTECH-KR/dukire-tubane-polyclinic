export interface ContactInfo {
  address: string;
  addressFr: string;
  city: string;
  country: string;
  phone: string[];
  email: string[];
  emergencyPhone: string;
  workingHours: WorkingHours;
  coordinates: Coordinates;
  socialLinks: SocialMediaLinks;
}

export interface WorkingHours {
  weekdays: string;
  saturday: string;
  sunday: string;
  holidays?: string;
  is24h?: boolean;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface SocialMediaLinks {
  facebook?: string;
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  whatsapp?: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormResponse {
  success: boolean;
  message: string;
}
