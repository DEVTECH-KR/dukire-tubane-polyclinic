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
