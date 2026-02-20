/**
 * Settings Types
 * Matches backend Settings entity structure
 */

export interface GeneralSettings {
  clinicName: string;
  clinicNameFr: string;
  tagline: string;
  taglineFr: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface ContactSettings {
  address: string;
  addressFr: string;
  phone: string;
  emergencyPhone: string;
  email: string;
  mapUrl: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface WorkingHoursSettings {
  weekdays: string;
  saturday: string;
  sunday: string;
  emergencyHours: string;
}

export interface SocialSettings {
  facebook: string;
  twitter: string;
  instagram: string;
  linkedin: string;
  youtube: string;
  whatsapp: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  ogImage: string;
}

export interface FeatureSettings {
  appointmentsEnabled: boolean;
  chatEnabled: boolean;
  newsletterEnabled: boolean;
  testimonialSubmissionEnabled: boolean;
}

export interface AboutSettings {
  description: string;
  descriptionFr: string;
  mission: string;
  missionFr: string;
  vision: string;
  visionFr: string;
  promise: string;
  promiseFr: string;
  highlightTitle: string;
  highlightTitleFr: string;
  highlightText: string;
  highlightTextFr: string;
  features: string[];
  featuresFr: string[];
}

export interface SectionImages {
  heroMain: string;
  aboutFacility: string;
  aboutConsultation: string;
  aboutSurgery: string;
  ctaBanner: string;
  aboutPageFacility: string;
  aboutPageStaff: string;
  aboutPageConsultation: string;
}

export interface PublicStats {
  departments: number;
  doctors: number;
  services: number;
  patients: number;
  satisfaction: number;
  yearsOfExperience: number;
}

export interface Settings {
  id: string;
  general: GeneralSettings;
  contact: ContactSettings;
  workingHours: WorkingHoursSettings;
  social: SocialSettings;
  seo?: SeoSettings;
  features?: FeatureSettings;
  about?: AboutSettings;
  sectionImages?: SectionImages;
  updatedAt: string;
}

export interface UpdateSettingsDto {
  general?: Partial<GeneralSettings>;
  contact?: Partial<ContactSettings>;
  workingHours?: Partial<WorkingHoursSettings>;
  social?: Partial<SocialSettings>;
  seo?: Partial<SeoSettings>;
  features?: Partial<FeatureSettings>;
  about?: Partial<AboutSettings>;
  sectionImages?: Partial<SectionImages>;
}

export interface PublicSettings {
  clinicName: string;
  clinicNameFr: string;
  tagline: string;
  taglineFr: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  secondaryColor: string;
  contact: ContactSettings;
  workingHours: WorkingHoursSettings;
  social: SocialSettings;
  features?: FeatureSettings;
  about?: AboutSettings | null;
  sectionImages?: SectionImages | null;
}
