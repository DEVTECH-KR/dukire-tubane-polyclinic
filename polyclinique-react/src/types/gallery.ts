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
