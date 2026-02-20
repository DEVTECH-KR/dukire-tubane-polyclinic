import { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { settingsService } from '../services/admin';
import { PublicSettings } from '../types/settings';

/**
 * Settings Context
 * Provides public settings (branding, contact info) across the entire application
 * Single source of truth for logo, favicon, clinic name, etc.
 */

interface SettingsContextType {
  settings: PublicSettings | null;
  isLoading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
}

const defaultSettings: PublicSettings = {
  clinicName: 'Dukire Tubane Polyclinic',
  clinicNameFr: 'Polyclinique Dukire Tubane',
  tagline: 'Your health, our priority',
  taglineFr: 'Votre santé, notre priorité',
  logo: '',
  favicon: '',
  primaryColor: '#1e3a5f',
  secondaryColor: '#00a99d',
  contact: {
    address: 'Carama, Gahahe - Burundi',
    addressFr: 'Carama, Gahahe - Burundi',
    phone: '+257 61 24 90 34',
    emergencyPhone: '+257 61 24 90 34',
    email: 'dukiretubane@gmail.com',
    mapUrl: '',
    coordinates: { lat: -3.3731, lng: 29.3644 },
  },
  workingHours: {
    weekdays: '08:00 - 18:00',
    saturday: '08:00 - 14:00',
    sunday: 'Fermé (Urgences uniquement)',
    emergencyHours: '24h/24, 7j/7',
  },
  social: {
    facebook: '',
    twitter: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    whatsapp: '',
  },
  features: {
    appointmentsEnabled: true,
    chatEnabled: false,
    newsletterEnabled: true,
    testimonialSubmissionEnabled: true,
  },
  about: {
    description: 'Polyclinique Dukire Tubane is a leading healthcare facility located in Carama, Gahahe, Burundi.',
    descriptionFr: 'La Polyclinique Dukire Tubane est un établissement de santé de référence situé à Carama, Gahahe au Burundi. Nous nous engageons à fournir des soins médicaux de qualité à travers l\'innovation, la compassion et un dévouement sans faille au bien-être de nos patients.',
    mission: 'To provide comprehensive, patient-centered healthcare combining medical excellence and genuine compassion.',
    missionFr: 'Fournir des soins de santé complets et centrés sur le patient, combinant excellence médicale et compassion genuine.',
    vision: 'To be the leading healthcare provider in our region, recognized for innovative treatments and exceptional outcomes.',
    visionFr: 'Être le prestataire de soins de santé de référence dans notre région, reconnu pour nos traitements innovants et nos résultats exceptionnels.',
    promise: 'Every patient will receive the highest quality care in a comfortable and caring environment.',
    promiseFr: 'Chaque patient recevra des soins de la plus haute qualité dans un environnement confortable et bienveillant.',
    highlightTitle: 'Patient-Centered Approach',
    highlightTitleFr: 'Approche Centrée sur le Patient',
    highlightText: 'Every treatment plan is carefully personalized to meet the individual needs of patients and their medical history.',
    highlightTextFr: 'Chaque plan de traitement est soigneusement personnalisé pour répondre aux besoins individuels des patients et à leur historique médical.',
    features: [
      'Advanced diagnostic technology',
      'Qualified and dedicated medical staff',
      'Comprehensive care programs',
      'Emergency services available',
    ],
    featuresFr: [
      'Technologie de diagnostic avancée',
      'Personnel médical qualifié et dévoué',
      'Programmes de soins complets',
      'Services d\'urgence disponibles',
    ],
  },
  sectionImages: {
    heroMain: '/assets/img/health/staff-8.webp',
    aboutFacility: '/assets/img/health/facilities-6.webp',
    aboutConsultation: '/assets/img/health/consultation-3.webp',
    aboutSurgery: '/assets/img/health/surgery-2.webp',
    ctaBanner: '/assets/img/health/showcase-2.webp',
    aboutPageFacility: '/assets/img/health/facilities-3.webp',
    aboutPageStaff: '/assets/img/health/staff-12.webp',
    aboutPageConsultation: '/assets/img/health/consultation-4.webp',
  },
};

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  isLoading: true,
  error: null,
  refreshSettings: async () => {},
});

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider = ({ children }: SettingsProviderProps) => {
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await settingsService.getPublicSettings();
      setSettings(data);
    } catch (err) {
      console.error('Failed to load public settings:', err);
      setError('Failed to load settings');
      // Use default settings on error
      setSettings(defaultSettings);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load settings on mount
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Update favicon when settings change
  useEffect(() => {
    if (settings?.favicon) {
      updateFavicon(settings.favicon);
    }
  }, [settings?.favicon]);

  // Update document title when settings change
  useEffect(() => {
    if (settings?.clinicNameFr) {
      document.title = `${settings.clinicNameFr} - Carama, Gahahe, Burundi`;
    }
  }, [settings?.clinicNameFr]);

  const contextValue = useMemo(() => ({
    settings: settings || defaultSettings,
    isLoading,
    error,
    refreshSettings: fetchSettings,
  }), [settings, isLoading, error, fetchSettings]);

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
};

/**
 * Update the favicon dynamically
 */
function updateFavicon(faviconUrl: string) {
  if (!faviconUrl) return;

  // Remove existing favicon links
  const existingLinks = document.querySelectorAll("link[rel*='icon']");
  existingLinks.forEach(link => link.remove());

  // Create new favicon link
  const link = document.createElement('link');
  link.rel = 'icon';
  link.type = faviconUrl.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
  link.href = faviconUrl;
  document.head.appendChild(link);

  // Also add apple-touch-icon for iOS
  const appleLink = document.createElement('link');
  appleLink.rel = 'apple-touch-icon';
  appleLink.href = faviconUrl;
  document.head.appendChild(appleLink);
}

export default SettingsContext;
