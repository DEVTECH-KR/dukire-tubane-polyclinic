import { Entity, Column, PrimaryColumn } from 'typeorm';

/**
 * Settings Entity
 * Stores platform-wide configuration
 * Uses a single row with key 'main'
 */
@Entity('settings')
export class Settings {
  @PrimaryColumn({ default: 'main' })
  id: string;

  @Column('jsonb')
  general: {
    clinicName: string;
    clinicNameFr: string;
    tagline: string;
    taglineFr: string;
    logo: string;
    favicon: string;
    primaryColor: string;
    secondaryColor: string;
  };

  @Column('jsonb')
  contact: {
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
  };

  @Column('jsonb', { name: 'working_hours' })
  workingHours: {
    weekdays: string;
    saturday: string;
    sunday: string;
    emergencyHours: string;
  };

  @Column('jsonb')
  social: {
    facebook: string;
    twitter: string;
    instagram: string;
    linkedin: string;
    youtube: string;
    whatsapp: string;
  };

  @Column('jsonb', { nullable: true })
  seo: {
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
    ogImage: string;
  };

  @Column('jsonb', { nullable: true })
  features: {
    appointmentsEnabled: boolean;
    chatEnabled: boolean;
    newsletterEnabled: boolean;
    testimonialSubmissionEnabled: boolean;
  };

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
