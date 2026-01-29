import { useState } from 'react';
import { Button } from '../components/ui';

/**
 * Settings Page - Focused on public information management
 * - General info (name, tagline, description)
 * - Contact details (address, phone, email)
 * - Working hours
 * - Social media links
 * - Google Maps location
 */
const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');

  const tabs = [
    { id: 'general', label: 'Informations Générales', icon: 'bi-info-circle' },
    { id: 'contact', label: 'Contact & Localisation', icon: 'bi-geo-alt' },
    { id: 'hours', label: 'Heures d\'Ouverture', icon: 'bi-clock' },
    { id: 'social', label: 'Réseaux Sociaux', icon: 'bi-share' },
  ];

  const handleSave = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    setSavedMessage('Modifications enregistrées avec succès!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Paramètres du Site</h1>
          <p className="text-gray-500 mt-1">Gérez les informations publiques affichées sur le site</p>
        </div>
        <div className="flex items-center gap-3">
          {savedMessage && (
            <span className="text-green-600 text-sm flex items-center gap-1">
              <i className="bi bi-check-circle"></i>
              {savedMessage}
            </span>
          )}
          <Button icon="bi-check-lg" variant="secondary" loading={saving} onClick={handleSave}>
            Enregistrer
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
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

          {/* Preview Link */}
          <a
            href="/"
            target="_blank"
            className="mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl text-gray-600 dark:text-gray-400 hover:text-secondary transition-colors"
          >
            <i className="bi bi-box-arrow-up-right"></i>
            <span className="text-sm">Voir le site</span>
          </a>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
            
            {/* General Tab */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white pb-4 border-b border-gray-200 dark:border-gray-700">
                  Informations Générales
                </h2>
                
                <div className="grid gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nom de la clinique
                    </label>
                    <input
                      type="text"
                      defaultValue="Polyclinique Dukire Tubane"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Slogan
                    </label>
                    <input
                      type="text"
                      defaultValue="Votre santé, notre priorité"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                    />
                    <p className="mt-1 text-xs text-gray-500">Affiché dans l'en-tête et la section héro</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Description
                    </label>
                    <textarea
                      rows={4}
                      defaultValue="La Polyclinique Dukire Tubane est un établissement de santé moderne situé à Carama, Gahahe au Burundi. Nous offrons une gamme complète de services médicaux avec une équipe de professionnels dévoués."
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                    />
                    <p className="mt-1 text-xs text-gray-500">Utilisée sur la page d'accueil et pour le SEO</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Logo
                      </label>
                      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-secondary transition-colors cursor-pointer">
                        <i className="bi bi-cloud-upload text-3xl text-gray-400 mb-2"></i>
                        <p className="text-sm text-gray-500">Cliquez pour télécharger</p>
                        <p className="text-xs text-gray-400 mt-1">PNG ou SVG recommandé</p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Favicon
                      </label>
                      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-secondary transition-colors cursor-pointer">
                        <i className="bi bi-cloud-upload text-3xl text-gray-400 mb-2"></i>
                        <p className="text-sm text-gray-500">Cliquez pour télécharger</p>
                        <p className="text-xs text-gray-400 mt-1">32x32 pixels, ICO ou PNG</p>
                      </div>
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
                
                <div className="grid gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Adresse
                    </label>
                    <input
                      type="text"
                      defaultValue="Carama, Gahahe"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                    />
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Ville
                      </label>
                      <input
                        type="text"
                        defaultValue="Bujumbura"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Pays
                      </label>
                      <input
                        type="text"
                        defaultValue="Burundi"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Téléphone principal
                      </label>
                      <input
                        type="text"
                        defaultValue="+257 79 123 456"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Téléphone urgences
                      </label>
                      <input
                        type="text"
                        defaultValue="+257 79 999 999"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                      />
                      <p className="mt-1 text-xs text-gray-500">Affiché comme numéro d'urgence 24/7</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      defaultValue="contact@dukiretubane.bi"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Lien Google Maps
                    </label>
                    <input
                      type="url"
                      placeholder="https://maps.google.com/..."
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                    />
                    <p className="mt-1 text-xs text-gray-500">Lien vers la localisation sur Google Maps</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Coordonnées GPS (pour la carte intégrée)
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Latitude"
                        defaultValue="-3.3731"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                      />
                      <input
                        type="text"
                        placeholder="Longitude"
                        defaultValue="29.3644"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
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
                  {[
                    { day: 'Lundi', open: '07:00', close: '18:00', isOpen: true },
                    { day: 'Mardi', open: '07:00', close: '18:00', isOpen: true },
                    { day: 'Mercredi', open: '07:00', close: '18:00', isOpen: true },
                    { day: 'Jeudi', open: '07:00', close: '18:00', isOpen: true },
                    { day: 'Vendredi', open: '07:00', close: '18:00', isOpen: true },
                    { day: 'Samedi', open: '08:00', close: '14:00', isOpen: true },
                    { day: 'Dimanche', open: '09:00', close: '12:00', isOpen: false },
                  ].map((schedule) => (
                    <div key={schedule.day} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <span className="w-28 font-medium text-gray-900 dark:text-white">{schedule.day}</span>
                      <input
                        type="time"
                        defaultValue={schedule.open}
                        disabled={!schedule.isOpen}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 disabled:opacity-50"
                      />
                      <span className="text-gray-400">à</span>
                      <input
                        type="time"
                        defaultValue={schedule.close}
                        disabled={!schedule.isOpen}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 disabled:opacity-50"
                      />
                      <label className="flex items-center gap-2 ml-auto cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked={schedule.isOpen}
                          className="w-4 h-4 rounded text-secondary focus:ring-secondary"
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-400">Ouvert</span>
                      </label>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <i className="bi bi-info-circle text-blue-500 mt-0.5"></i>
                    <div>
                      <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">Note sur les urgences</p>
                      <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                        Le service d'urgence est affiché comme disponible 24/7 sur le site, indépendamment de ces heures d'ouverture.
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
                    { name: 'Facebook', icon: 'bi-facebook', color: 'text-blue-600 bg-blue-100', placeholder: 'https://facebook.com/dukiretubane' },
                    { name: 'WhatsApp', icon: 'bi-whatsapp', color: 'text-green-600 bg-green-100', placeholder: '+257 79 123 456' },
                    { name: 'Instagram', icon: 'bi-instagram', color: 'text-pink-600 bg-pink-100', placeholder: 'https://instagram.com/dukiretubane' },
                    { name: 'Twitter/X', icon: 'bi-twitter-x', color: 'text-gray-900 bg-gray-100', placeholder: 'https://x.com/dukiretubane' },
                    { name: 'LinkedIn', icon: 'bi-linkedin', color: 'text-blue-700 bg-blue-100', placeholder: 'https://linkedin.com/company/dukiretubane' },
                    { name: 'YouTube', icon: 'bi-youtube', color: 'text-red-600 bg-red-100', placeholder: 'https://youtube.com/@dukiretubane' },
                  ].map((social) => (
                    <div key={social.name} className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${social.color}`}>
                        <i className={`bi ${social.icon} text-xl`}></i>
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {social.name}
                        </label>
                        <input
                          type="text"
                          placeholder={social.placeholder}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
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
                        Laissez vide les champs des réseaux que vous n'utilisez pas. Seuls les réseaux avec un lien valide seront affichés.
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
