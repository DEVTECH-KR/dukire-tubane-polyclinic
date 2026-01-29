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
