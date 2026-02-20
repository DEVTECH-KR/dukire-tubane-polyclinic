import { useState, useEffect, useCallback } from 'react';
import { Button, CloudinaryImageUpload } from '../components/ui';
import { settingsService } from '../../services/admin';
import { Settings, UpdateSettingsDto } from '../../types/settings';
import { useApiError } from '../../hooks/useApiError';
import { useToast } from '../../components/common';

/**
 * Settings Page - Site configuration management
 * - General info (name, tagline, logo, favicon)
 * - Contact details (address, phone, email, map)
 * - Working hours
 * - Social media links
 */
const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const { handleError } = useApiError();
  const toast = useToast();

  // Form state for each section
  const [generalForm, setGeneralForm] = useState({
    clinicName: '',
    clinicNameFr: '',
    tagline: '',
    taglineFr: '',
    logo: '',
    favicon: '',
    primaryColor: '#0d5c63',
    secondaryColor: '#00a99d',
  });

  const [contactForm, setContactForm] = useState({
    address: '',
    addressFr: '',
    phone: '',
    emergencyPhone: '',
    email: '',
    mapUrl: '',
    lat: '',
    lng: '',
  });

  const [hoursForm, setHoursForm] = useState({
    weekdays: '',
    saturday: '',
    sunday: '',
    emergencyHours: '24h/24',
  });

  const [socialForm, setSocialForm] = useState({
    facebook: '',
    twitter: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    whatsapp: '',
  });

  const [aboutForm, setAboutForm] = useState({
    description: '',
    descriptionFr: '',
    mission: '',
    missionFr: '',
    vision: '',
    visionFr: '',
    promise: '',
    promiseFr: '',
    highlightTitle: '',
    highlightTitleFr: '',
    highlightText: '',
    highlightTextFr: '',
    features: [''],
    featuresFr: [''],
  });

  const [sectionImagesForm, setSectionImagesForm] = useState({
    heroMain: '',
    aboutFacility: '',
    aboutConsultation: '',
    aboutSurgery: '',
    ctaBanner: '',
    aboutPageFacility: '',
    aboutPageStaff: '',
    aboutPageConsultation: '',
  });

  const tabs = [
    { id: 'general', label: 'Informations Générales', icon: 'bi-info-circle' },
    { id: 'contact', label: 'Contact & Localisation', icon: 'bi-geo-alt' },
    { id: 'hours', label: 'Heures d\'Ouverture', icon: 'bi-clock' },
    { id: 'social', label: 'Réseaux Sociaux', icon: 'bi-share' },
    { id: 'about', label: 'À Propos', icon: 'bi-building' },
    { id: 'images', label: 'Images du Site', icon: 'bi-images' },
  ];

  // Load settings on mount
  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await settingsService.getSettings();
      setSettings(data);

      // Populate forms with loaded data
      if (data.general) {
        setGeneralForm({
          clinicName: data.general.clinicName || '',
          clinicNameFr: data.general.clinicNameFr || '',
          tagline: data.general.tagline || '',
          taglineFr: data.general.taglineFr || '',
          logo: data.general.logo || '',
          favicon: data.general.favicon || '',
          primaryColor: data.general.primaryColor || '#0d5c63',
          secondaryColor: data.general.secondaryColor || '#00a99d',
        });
      }

      if (data.contact) {
        setContactForm({
          address: data.contact.address || '',
          addressFr: data.contact.addressFr || '',
          phone: data.contact.phone || '',
          emergencyPhone: data.contact.emergencyPhone || '',
          email: data.contact.email || '',
          mapUrl: data.contact.mapUrl || '',
          lat: data.contact.coordinates?.lat?.toString() || '',
          lng: data.contact.coordinates?.lng?.toString() || '',
        });
      }

      if (data.workingHours) {
        setHoursForm({
          weekdays: data.workingHours.weekdays || '',
          saturday: data.workingHours.saturday || '',
          sunday: data.workingHours.sunday || '',
          emergencyHours: data.workingHours.emergencyHours || '24h/24',
        });
      }

      if (data.social) {
        setSocialForm({
          facebook: data.social.facebook || '',
          twitter: data.social.twitter || '',
          instagram: data.social.instagram || '',
          linkedin: data.social.linkedin || '',
          youtube: data.social.youtube || '',
          whatsapp: data.social.whatsapp || '',
        });
      }

      if (data.about) {
        setAboutForm({
          description: data.about.description || '',
          descriptionFr: data.about.descriptionFr || '',
          mission: data.about.mission || '',
          missionFr: data.about.missionFr || '',
          vision: data.about.vision || '',
          visionFr: data.about.visionFr || '',
          promise: data.about.promise || '',
          promiseFr: data.about.promiseFr || '',
          highlightTitle: data.about.highlightTitle || '',
          highlightTitleFr: data.about.highlightTitleFr || '',
          highlightText: data.about.highlightText || '',
          highlightTextFr: data.about.highlightTextFr || '',
          features: data.about.features?.length ? data.about.features : [''],
          featuresFr: data.about.featuresFr?.length ? data.about.featuresFr : [''],
        });
      }

      if (data.sectionImages) {
        setSectionImagesForm({
          heroMain: data.sectionImages.heroMain || '',
          aboutFacility: data.sectionImages.aboutFacility || '',
          aboutConsultation: data.sectionImages.aboutConsultation || '',
          aboutSurgery: data.sectionImages.aboutSurgery || '',
          ctaBanner: data.sectionImages.ctaBanner || '',
          aboutPageFacility: data.sectionImages.aboutPageFacility || '',
          aboutPageStaff: data.sectionImages.aboutPageStaff || '',
          aboutPageConsultation: data.sectionImages.aboutPageConsultation || '',
        });
      }
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Save all settings
  const handleSave = async () => {
    setSaving(true);
    try {
      const updateData: UpdateSettingsDto = {
        general: {
          clinicName: generalForm.clinicName,
          clinicNameFr: generalForm.clinicNameFr,
          tagline: generalForm.tagline,
          taglineFr: generalForm.taglineFr,
          logo: generalForm.logo,
          favicon: generalForm.favicon,
          primaryColor: generalForm.primaryColor,
          secondaryColor: generalForm.secondaryColor,
        },
        contact: {
          address: contactForm.address,
          addressFr: contactForm.addressFr,
          phone: contactForm.phone,
          emergencyPhone: contactForm.emergencyPhone,
          email: contactForm.email,
          mapUrl: contactForm.mapUrl,
          coordinates: {
            lat: parseFloat(contactForm.lat) || 0,
            lng: parseFloat(contactForm.lng) || 0,
          },
        },
        workingHours: {
          weekdays: hoursForm.weekdays,
          saturday: hoursForm.saturday,
          sunday: hoursForm.sunday,
          emergencyHours: hoursForm.emergencyHours,
        },
        social: {
          facebook: socialForm.facebook,
          twitter: socialForm.twitter,
          instagram: socialForm.instagram,
          linkedin: socialForm.linkedin,
          youtube: socialForm.youtube,
          whatsapp: socialForm.whatsapp,
        },
        about: {
          description: aboutForm.description,
          descriptionFr: aboutForm.descriptionFr,
          mission: aboutForm.mission,
          missionFr: aboutForm.missionFr,
          vision: aboutForm.vision,
          visionFr: aboutForm.visionFr,
          promise: aboutForm.promise,
          promiseFr: aboutForm.promiseFr,
          highlightTitle: aboutForm.highlightTitle,
          highlightTitleFr: aboutForm.highlightTitleFr,
          highlightText: aboutForm.highlightText,
          highlightTextFr: aboutForm.highlightTextFr,
          features: aboutForm.features.filter((f) => f.trim() !== ''),
          featuresFr: aboutForm.featuresFr.filter((f) => f.trim() !== ''),
        },
        sectionImages: { ...sectionImagesForm },
      };

      const updated = await settingsService.updateSettings(updateData);
      setSettings(updated);
      toast.success('Paramètres enregistrés avec succès');
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mx-auto"></div>
          <p className="mt-4 text-gray-500">Chargement des paramètres...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 w-full max-w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Paramètres du Site</h1>
          <p className="text-gray-500 mt-1">Gérez les informations publiques affichées sur le site</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            icon="bi-arrow-clockwise" 
            variant="outline" 
            onClick={loadSettings}
            disabled={loading || saving}
          >
            Actualiser
          </Button>
          <Button 
            icon="bi-check-lg" 
            variant="secondary" 
            loading={saving} 
            onClick={handleSave}
            disabled={loading}
          >
            Enregistrer
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6 min-w-0 w-full">
        {/* Sidebar - Horizontal scroll on mobile */}
        <div className="lg:col-span-1 min-w-0">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-2">
            {/* Mobile: Horizontal scrollable tabs */}
            <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 -mx-2 px-2 lg:mx-0 lg:px-0 scrollbar-hide">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 lg:gap-3 px-3 lg:px-4 py-2.5 lg:py-3 rounded-lg text-left transition-colors whitespace-nowrap flex-shrink-0 lg:flex-shrink lg:w-full ${
                    activeTab === tab.id
                      ? 'bg-secondary text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <i className={`bi ${tab.icon}`}></i>
                  <span className="font-medium text-sm">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Last updated info */}
          {settings?.updatedAt && (
            <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
              <p className="text-xs text-gray-500">
                Dernière modification:<br />
                {new Date(settings.updatedAt).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          )}

          {/* Preview Link */}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl text-gray-600 dark:text-gray-400 hover:text-secondary transition-colors"
          >
            <i className="bi bi-box-arrow-up-right"></i>
            <span className="text-sm">Voir le site</span>
          </a>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 min-w-0 overflow-hidden">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-3 sm:p-4 lg:p-6 min-w-0">
            
            {/* General Tab */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white pb-4 border-b border-gray-200 dark:border-gray-700">
                  Informations Générales
                </h2>
                
                <div className="grid gap-4 sm:gap-6 min-w-0">
                  {/* Clinic Name - Bilingual */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Nom de la clinique (Français)
                      </label>
                      <input
                        type="text"
                        value={generalForm.clinicNameFr}
                        onChange={(e) => setGeneralForm({ ...generalForm, clinicNameFr: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Polyclinique Dukire Tubane"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Clinic Name (English)
                      </label>
                      <input
                        type="text"
                        value={generalForm.clinicName}
                        onChange={(e) => setGeneralForm({ ...generalForm, clinicName: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Dukire Tubane Polyclinic"
                      />
                    </div>
                  </div>
                  
                  {/* Tagline - Bilingual */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Slogan (Français)
                      </label>
                      <input
                        type="text"
                        value={generalForm.taglineFr}
                        onChange={(e) => setGeneralForm({ ...generalForm, taglineFr: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Votre santé, notre priorité"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tagline (English)
                      </label>
                      <input
                        type="text"
                        value={generalForm.tagline}
                        onChange={(e) => setGeneralForm({ ...generalForm, tagline: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Your health, our priority"
                      />
                    </div>
                  </div>

                  {/* Colors */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Couleur principale
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={generalForm.primaryColor}
                          onChange={(e) => setGeneralForm({ ...generalForm, primaryColor: e.target.value })}
                          className="w-12 h-12 rounded-lg border border-gray-300 cursor-pointer flex-shrink-0"
                        />
                        <input
                          type="text"
                          value={generalForm.primaryColor}
                          onChange={(e) => setGeneralForm({ ...generalForm, primaryColor: e.target.value })}
                          className="flex-1 min-w-0 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                          placeholder="#0d5c63"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Couleur secondaire
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={generalForm.secondaryColor}
                          onChange={(e) => setGeneralForm({ ...generalForm, secondaryColor: e.target.value })}
                          className="w-12 h-12 rounded-lg border border-gray-300 cursor-pointer flex-shrink-0"
                        />
                        <input
                          type="text"
                          value={generalForm.secondaryColor}
                          onChange={(e) => setGeneralForm({ ...generalForm, secondaryColor: e.target.value })}
                          className="flex-1 min-w-0 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                          placeholder="#00a99d"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Logo & Favicon */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Logo
                      </label>
                      <CloudinaryImageUpload
                        value={generalForm.logo}
                        onChange={(url) => setGeneralForm({ ...generalForm, logo: url || '' })}
                        folder="misc"
                        placeholder="Télécharger le logo (PNG ou SVG)"
                        accept="image/png,image/svg+xml,image/jpeg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Favicon
                      </label>
                      <CloudinaryImageUpload
                        value={generalForm.favicon}
                        onChange={(url) => setGeneralForm({ ...generalForm, favicon: url || '' })}
                        folder="misc"
                        placeholder="Télécharger le favicon (32x32 ICO/PNG)"
                        accept="image/x-icon,image/png,image/ico"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Contact Tab */}
            {activeTab === 'contact' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white pb-4 border-b border-gray-200 dark:border-gray-700">
                  Contact & Localisation
                </h2>
                
                <div className="grid gap-4 sm:gap-6 min-w-0">
                  {/* Address - Bilingual */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Adresse (Français)
                      </label>
                      <input
                        type="text"
                        value={contactForm.addressFr}
                        onChange={(e) => setContactForm({ ...contactForm, addressFr: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Carama, Gahahe - Burundi"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Address (English)
                      </label>
                      <input
                        type="text"
                        value={contactForm.address}
                        onChange={(e) => setContactForm({ ...contactForm, address: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Carama, Gahahe - Burundi"
                      />
                    </div>
                  </div>

                  {/* Phone Numbers */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Téléphone principal
                      </label>
                      <input
                        type="tel"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="+257 61 24 90 34"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Téléphone urgences
                      </label>
                      <input
                        type="tel"
                        value={contactForm.emergencyPhone}
                        onChange={(e) => setContactForm({ ...contactForm, emergencyPhone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="+257 61 24 90 34"
                      />
                      <p className="mt-1 text-xs text-gray-500">Affiché comme numéro d'urgence 24/7</p>
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                      placeholder="dukiretubane@gmail.com"
                    />
                  </div>

                  {/* Map URL */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Lien Google Maps
                    </label>
                    <input
                      type="url"
                      value={contactForm.mapUrl}
                      onChange={(e) => setContactForm({ ...contactForm, mapUrl: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                      placeholder="https://maps.google.com/..."
                    />
                    <p className="mt-1 text-xs text-gray-500">Lien vers la localisation sur Google Maps</p>
                  </div>

                  {/* Coordinates */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Coordonnées GPS (pour la carte intégrée)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={contactForm.lat}
                        onChange={(e) => setContactForm({ ...contactForm, lat: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Latitude (ex: -3.3731)"
                      />
                      <input
                        type="text"
                        value={contactForm.lng}
                        onChange={(e) => setContactForm({ ...contactForm, lng: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Longitude (ex: 29.3644)"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Hours Tab */}
            {activeTab === 'hours' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white pb-4 border-b border-gray-200 dark:border-gray-700">
                  Heures d'Ouverture
                </h2>
                
                <p className="text-sm text-gray-500">
                  Définissez les heures d'ouverture affichées sur le site. Ces informations apparaissent dans le pied de page et sur la page Contact.
                </p>

                <div className="grid gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <span className="sm:w-40 font-medium text-gray-900 dark:text-white text-sm sm:text-base">Lundi - Vendredi</span>
                    <input
                      type="text"
                      value={hoursForm.weekdays}
                      onChange={(e) => setHoursForm({ ...hoursForm, weekdays: e.target.value })}
                      className="w-full sm:flex-1 px-3 sm:px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 focus:ring-2 focus:ring-secondary focus:border-transparent text-sm sm:text-base"
                      placeholder="8h00 - 20h00"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <span className="sm:w-40 font-medium text-gray-900 dark:text-white text-sm sm:text-base">Samedi</span>
                    <input
                      type="text"
                      value={hoursForm.saturday}
                      onChange={(e) => setHoursForm({ ...hoursForm, saturday: e.target.value })}
                      className="w-full sm:flex-1 px-3 sm:px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 focus:ring-2 focus:ring-secondary focus:border-transparent text-sm sm:text-base"
                      placeholder="8h00 - 16h00"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <span className="sm:w-40 font-medium text-gray-900 dark:text-white text-sm sm:text-base">Dimanche</span>
                    <input
                      type="text"
                      value={hoursForm.sunday}
                      onChange={(e) => setHoursForm({ ...hoursForm, sunday: e.target.value })}
                      className="w-full sm:flex-1 px-3 sm:px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 focus:ring-2 focus:ring-secondary focus:border-transparent text-sm sm:text-base"
                      placeholder="Urgences uniquement"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                    <span className="sm:w-40 font-medium text-green-800 dark:text-green-300 text-sm sm:text-base">
                      <i className="bi bi-heart-pulse mr-2"></i>
                      Urgences
                    </span>
                    <input
                      type="text"
                      value={hoursForm.emergencyHours}
                      onChange={(e) => setHoursForm({ ...hoursForm, emergencyHours: e.target.value })}
                      className="w-full sm:flex-1 px-3 sm:px-4 py-2 border border-green-300 dark:border-green-600 rounded-lg bg-white dark:bg-gray-900 focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="24h/24"
                    />
                  </div>
                </div>

                <div className="p-3 sm:p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <i className="bi bi-info-circle text-blue-500 mt-0.5 flex-shrink-0"></i>
                    <div>
                      <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">Format flexible</p>
                      <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-400 mt-1">
                        Vous pouvez utiliser n'importe quel format de texte (ex: "8h00 - 20h00", "08:00 - 20:00", "Fermé", "Sur rendez-vous").
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Social Tab */}
            {activeTab === 'social' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white pb-4 border-b border-gray-200 dark:border-gray-700">
                  Réseaux Sociaux
                </h2>
                
                <p className="text-sm text-gray-500">
                  Les liens vers vos réseaux sociaux apparaissent dans le pied de page et permettent aux visiteurs de vous suivre.
                </p>

                <div className="grid gap-4">
                  {[
                    { key: 'facebook', name: 'Facebook', icon: 'bi-facebook', color: 'text-blue-600 bg-blue-100', placeholder: 'https://facebook.com/dukiretubane' },
                    { key: 'whatsapp', name: 'WhatsApp', icon: 'bi-whatsapp', color: 'text-green-600 bg-green-100', placeholder: '+257 61 24 90 34' },
                    { key: 'instagram', name: 'Instagram', icon: 'bi-instagram', color: 'text-pink-600 bg-pink-100', placeholder: 'https://instagram.com/dukiretubane' },
                    { key: 'twitter', name: 'Twitter/X', icon: 'bi-twitter-x', color: 'text-gray-900 bg-gray-100', placeholder: 'https://x.com/dukiretubane' },
                    { key: 'linkedin', name: 'LinkedIn', icon: 'bi-linkedin', color: 'text-blue-700 bg-blue-100', placeholder: 'https://linkedin.com/company/dukiretubane' },
                    { key: 'youtube', name: 'YouTube', icon: 'bi-youtube', color: 'text-red-600 bg-red-100', placeholder: 'https://youtube.com/@dukiretubane' },
                  ].map((social) => (
                    <div key={social.key} className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${social.color}`}>
                        <i className={`bi ${social.icon} text-xl`}></i>
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {social.name}
                        </label>
                        <input
                          type="text"
                          value={socialForm[social.key as keyof typeof socialForm]}
                          onChange={(e) => setSocialForm({ ...socialForm, [social.key]: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                          placeholder={social.placeholder}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <i className="bi bi-lightbulb text-yellow-600 mt-0.5"></i>
                    <div>
                      <p className="text-sm text-yellow-800 dark:text-yellow-300 font-medium">Conseil</p>
                      <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                        Laissez vide les champs des réseaux que vous n'utilisez pas. Seuls les réseaux avec un lien valide seront affichés sur le site.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* About Tab */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white pb-4 border-b border-gray-200 dark:border-gray-700">
                  À Propos de la Clinique
                </h2>

                <p className="text-sm text-gray-500">
                  Ces informations sont affichées sur la page &laquo;&nbsp;À Propos&nbsp;&raquo; et dans certaines sections de la page d'accueil.
                </p>

                {/* Description - Bilingual */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Description
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description (Français)
                      </label>
                      <textarea
                        value={aboutForm.descriptionFr}
                        onChange={(e) => setAboutForm({ ...aboutForm, descriptionFr: e.target.value })}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Description de la clinique en français..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description (English)
                      </label>
                      <textarea
                        value={aboutForm.description}
                        onChange={(e) => setAboutForm({ ...aboutForm, description: e.target.value })}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Clinic description in English..."
                      />
                    </div>
                  </div>
                </div>

                {/* Mission / Vision / Promise */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Mission, Vision & Promesse
                  </h3>

                  {/* Mission */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <i className="bi bi-heart text-secondary mr-1"></i>
                        Mission (Français)
                      </label>
                      <textarea
                        value={aboutForm.missionFr}
                        onChange={(e) => setAboutForm({ ...aboutForm, missionFr: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Notre mission..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <i className="bi bi-heart text-secondary mr-1"></i>
                        Mission (English)
                      </label>
                      <textarea
                        value={aboutForm.mission}
                        onChange={(e) => setAboutForm({ ...aboutForm, mission: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Our mission..."
                      />
                    </div>
                  </div>

                  {/* Vision */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <i className="bi bi-eye text-secondary mr-1"></i>
                        Vision (Français)
                      </label>
                      <textarea
                        value={aboutForm.visionFr}
                        onChange={(e) => setAboutForm({ ...aboutForm, visionFr: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Notre vision..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <i className="bi bi-eye text-secondary mr-1"></i>
                        Vision (English)
                      </label>
                      <textarea
                        value={aboutForm.vision}
                        onChange={(e) => setAboutForm({ ...aboutForm, vision: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Our vision..."
                      />
                    </div>
                  </div>

                  {/* Promise */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <i className="bi bi-star text-secondary mr-1"></i>
                        Promesse (Français)
                      </label>
                      <textarea
                        value={aboutForm.promiseFr}
                        onChange={(e) => setAboutForm({ ...aboutForm, promiseFr: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Notre promesse..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <i className="bi bi-star text-secondary mr-1"></i>
                        Promise (English)
                      </label>
                      <textarea
                        value={aboutForm.promise}
                        onChange={(e) => setAboutForm({ ...aboutForm, promise: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Our promise..."
                      />
                    </div>
                  </div>
                </div>

                {/* Highlight Box */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Encadré Mis en Avant
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Titre (Français)
                      </label>
                      <input
                        type="text"
                        value={aboutForm.highlightTitleFr}
                        onChange={(e) => setAboutForm({ ...aboutForm, highlightTitleFr: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Approche Centrée sur le Patient"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Title (English)
                      </label>
                      <input
                        type="text"
                        value={aboutForm.highlightTitle}
                        onChange={(e) => setAboutForm({ ...aboutForm, highlightTitle: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Patient-Centered Approach"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Texte (Français)
                      </label>
                      <textarea
                        value={aboutForm.highlightTextFr}
                        onChange={(e) => setAboutForm({ ...aboutForm, highlightTextFr: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Description de l'encadré..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Text (English)
                      </label>
                      <textarea
                        value={aboutForm.highlightText}
                        onChange={(e) => setAboutForm({ ...aboutForm, highlightText: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                        placeholder="Highlight box description..."
                      />
                    </div>
                  </div>
                </div>

                {/* Features List */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Points Forts
                  </h3>

                  <div className="grid sm:grid-cols-2 gap-6">
                    {/* French features */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Points forts (Français)
                      </label>
                      <div className="space-y-2">
                        {aboutForm.featuresFr.map((feature, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <i className="bi bi-check-circle-fill text-secondary flex-shrink-0"></i>
                            <input
                              type="text"
                              value={feature}
                              onChange={(e) => {
                                const updated = [...aboutForm.featuresFr];
                                updated[index] = e.target.value;
                                setAboutForm({ ...aboutForm, featuresFr: updated });
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent text-sm"
                              placeholder={`Point fort ${index + 1}`}
                            />
                            {aboutForm.featuresFr.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = aboutForm.featuresFr.filter((_, i) => i !== index);
                                  setAboutForm({ ...aboutForm, featuresFr: updated });
                                }}
                                className="text-red-400 hover:text-red-600 flex-shrink-0"
                              >
                                <i className="bi bi-x-circle"></i>
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => setAboutForm({ ...aboutForm, featuresFr: [...aboutForm.featuresFr, ''] })}
                          className="text-sm text-secondary hover:text-secondary/80 flex items-center gap-1 mt-1"
                        >
                          <i className="bi bi-plus-circle"></i>
                          Ajouter un point
                        </button>
                      </div>
                    </div>

                    {/* English features */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Features (English)
                      </label>
                      <div className="space-y-2">
                        {aboutForm.features.map((feature, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <i className="bi bi-check-circle-fill text-secondary flex-shrink-0"></i>
                            <input
                              type="text"
                              value={feature}
                              onChange={(e) => {
                                const updated = [...aboutForm.features];
                                updated[index] = e.target.value;
                                setAboutForm({ ...aboutForm, features: updated });
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent text-sm"
                              placeholder={`Feature ${index + 1}`}
                            />
                            {aboutForm.features.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = aboutForm.features.filter((_, i) => i !== index);
                                  setAboutForm({ ...aboutForm, features: updated });
                                }}
                                className="text-red-400 hover:text-red-600 flex-shrink-0"
                              >
                                <i className="bi bi-x-circle"></i>
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => setAboutForm({ ...aboutForm, features: [...aboutForm.features, ''] })}
                          className="text-sm text-secondary hover:text-secondary/80 flex items-center gap-1 mt-1"
                        >
                          <i className="bi bi-plus-circle"></i>
                          Add feature
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <i className="bi bi-info-circle text-blue-500 mt-0.5 flex-shrink-0"></i>
                    <div>
                      <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">Contenu du site</p>
                      <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-400 mt-1">
                        Ces informations sont utilisées dans la section &laquo;&nbsp;À Propos&nbsp;&raquo; de la page d'accueil et sur la page &laquo;&nbsp;À Propos&nbsp;&raquo; dédiée. Les statistiques (nombre de patients, médecins, etc.) sont calculées automatiquement.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Section Images Tab */}
            {activeTab === 'images' && (
              <div className="space-y-8">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white pb-4 border-b border-gray-200 dark:border-gray-700">
                  <i className="bi bi-images mr-2"></i>
                  Images du Site
                </h2>

                {/* HomePage — Hero Section */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-primary dark:text-secondary">
                    <i className="bi bi-house mr-2"></i>
                    Page d'Accueil — Section Hero
                  </h3>
                  <div className="grid sm:grid-cols-1 gap-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Image principale du Hero
                      </label>
                      <CloudinaryImageUpload
                        value={sectionImagesForm.heroMain}
                        onChange={(url) => setSectionImagesForm({ ...sectionImagesForm, heroMain: url || '' })}
                        folder="site-sections"
                        placeholder="Image principale de la bannière (recommandé : 800x600)"
                      />
                    </div>
                  </div>
                </div>

                {/* HomePage — About Section */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-primary dark:text-secondary">
                    <i className="bi bi-house mr-2"></i>
                    Page d'Accueil — Section À Propos
                  </h3>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Installation médicale
                      </label>
                      <CloudinaryImageUpload
                        value={sectionImagesForm.aboutFacility}
                        onChange={(url) => setSectionImagesForm({ ...sectionImagesForm, aboutFacility: url || '' })}
                        folder="site-sections"
                        placeholder="Image de l'installation (carré)"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Consultation
                      </label>
                      <CloudinaryImageUpload
                        value={sectionImagesForm.aboutConsultation}
                        onChange={(url) => setSectionImagesForm({ ...sectionImagesForm, aboutConsultation: url || '' })}
                        folder="site-sections"
                        placeholder="Image de consultation"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Chirurgie / Soins
                      </label>
                      <CloudinaryImageUpload
                        value={sectionImagesForm.aboutSurgery}
                        onChange={(url) => setSectionImagesForm({ ...sectionImagesForm, aboutSurgery: url || '' })}
                        folder="site-sections"
                        placeholder="Image de chirurgie ou soins"
                      />
                    </div>
                  </div>
                </div>

                {/* HomePage — CTA Section */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-primary dark:text-secondary">
                    <i className="bi bi-megaphone mr-2"></i>
                    Page d'Accueil — Section Appel à l'Action
                  </h3>
                  <div className="grid sm:grid-cols-1 gap-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Bannière CTA
                      </label>
                      <CloudinaryImageUpload
                        value={sectionImagesForm.ctaBanner}
                        onChange={(url) => setSectionImagesForm({ ...sectionImagesForm, ctaBanner: url || '' })}
                        folder="site-sections"
                        placeholder="Image de la bannière CTA (recommandé : 600x400)"
                      />
                    </div>
                  </div>
                </div>

                {/* About Page */}
                <div className="space-y-4">
                  <h3 className="text-md font-semibold text-primary dark:text-secondary">
                    <i className="bi bi-building mr-2"></i>
                    Page À Propos
                  </h3>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Installation médicale
                      </label>
                      <CloudinaryImageUpload
                        value={sectionImagesForm.aboutPageFacility}
                        onChange={(url) => setSectionImagesForm({ ...sectionImagesForm, aboutPageFacility: url || '' })}
                        folder="site-sections"
                        placeholder="Image de l'installation"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Équipe médicale
                      </label>
                      <CloudinaryImageUpload
                        value={sectionImagesForm.aboutPageStaff}
                        onChange={(url) => setSectionImagesForm({ ...sectionImagesForm, aboutPageStaff: url || '' })}
                        folder="site-sections"
                        placeholder="Image de l'équipe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Consultation
                      </label>
                      <CloudinaryImageUpload
                        value={sectionImagesForm.aboutPageConsultation}
                        onChange={(url) => setSectionImagesForm({ ...sectionImagesForm, aboutPageConsultation: url || '' })}
                        folder="site-sections"
                        placeholder="Image de consultation"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <i className="bi bi-info-circle text-blue-500 mt-0.5 flex-shrink-0"></i>
                    <div>
                      <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">Gestion des images</p>
                      <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-400 mt-1">
                        Ces images sont affichées dans les différentes sections du site vitrine. Si aucune image n'est définie, une image par défaut sera utilisée. Les images sont hébergées sur Cloudinary pour des performances optimales.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
