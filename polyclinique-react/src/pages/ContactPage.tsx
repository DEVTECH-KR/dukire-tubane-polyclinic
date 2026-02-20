import { useState, useEffect, useRef } from 'react';
import AOS from 'aos';
import { PageTitle, useToast } from '../components/common';
import { ContactFormData } from '../types';
import { contactService } from '../services';
import { useSettings } from '../context';
import { clinicInfo } from '../data/mockData';

const initialFormData: ContactFormData = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

const ContactPage = () => {
  const { settings } = useSettings();
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState<ContactFormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  // Auto-hide success message after 10 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(false), 10000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await contactService.submitContactForm(formData);
      if (response.success) {
        // Show success state
        setSuccess(true);
        // Reset form
        setFormData(initialFormData);
        // Show toast notification
        toast.success(
          response.message || 'Votre message a été envoyé avec succès. Nous vous contacterons bientôt!',
          { title: 'Message envoyé', duration: 6000 }
        );
        // Scroll to success message
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue. Veuillez réessayer.';
      setError(errorMessage);
      toast.error(errorMessage, { title: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Contact' },
  ];

  return (
    <>
      <PageTitle
        title="Contact"
        description="Contactez-nous pour toute question ou pour prendre rendez-vous."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          {/* Info Boxes - Dynamic from settings */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <div className="info-box" data-aos="fade-up" data-aos-delay="100">
              <i className="bi bi-geo-alt text-4xl text-secondary mb-4"></i>
              <h3 className="text-xl font-semibold text-primary mb-2">Notre Adresse</h3>
              <p className="text-gray-600">
                {settings?.contact?.addressFr || clinicInfo.address}
              </p>
            </div>

            <div className="info-box" data-aos="fade-up" data-aos-delay="200">
              <i className="bi bi-telephone text-4xl text-secondary mb-4"></i>
              <h3 className="text-xl font-semibold text-primary mb-2">Appelez-nous</h3>
              <p className="text-gray-600">
                <a href={`tel:${settings?.contact?.phone || clinicInfo.phone[0]}`} className="hover:text-secondary">
                  {settings?.contact?.phone || clinicInfo.phone[0]}
                </a>
              </p>
              {settings?.contact?.emergencyPhone && (
                <p className="text-gray-600 mt-1">
                  <span className="text-xs text-red-500 font-medium">Urgences: </span>
                  <a href={`tel:${settings.contact.emergencyPhone}`} className="hover:text-secondary">
                    {settings.contact.emergencyPhone}
                  </a>
                </p>
              )}
            </div>

            <div className="info-box" data-aos="fade-up" data-aos-delay="300">
              <i className="bi bi-envelope text-4xl text-secondary mb-4"></i>
              <h3 className="text-xl font-semibold text-primary mb-2">Email</h3>
              <p className="text-gray-600">
                <a href={`mailto:${settings?.contact?.email || clinicInfo.email[0]}`} className="hover:text-secondary">
                  {settings?.contact?.email || clinicInfo.email[0]}
                </a>
              </p>
            </div>

            <div className="info-box" data-aos="fade-up" data-aos-delay="400">
              <i className="bi bi-clock text-4xl text-secondary mb-4"></i>
              <h3 className="text-xl font-semibold text-primary mb-2">Heures d'Ouverture</h3>
              <div className="text-gray-600 text-sm space-y-1">
                <p><span className="font-medium">Lun-Ven:</span> {settings?.workingHours?.weekdays || clinicInfo.workingHours.weekdays}</p>
                <p><span className="font-medium">Samedi:</span> {settings?.workingHours?.saturday || clinicInfo.workingHours.saturday}</p>
                <p><span className="font-medium">Dimanche:</span> {settings?.workingHours?.sunday || clinicInfo.workingHours.sunday}</p>
                {settings?.workingHours?.emergencyHours && (
                  <p className="text-red-500 font-medium mt-2">
                    <i className="bi bi-exclamation-triangle mr-1"></i>
                    Urgences: {settings.workingHours.emergencyHours}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Map - Dynamic from settings */}
            <div className="rounded-xl overflow-hidden shadow-card h-96 lg:h-auto" data-aos="fade-right">
              {settings?.contact?.mapUrl ? (
                <iframe
                  src={settings.contact.mapUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '400px' }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Localisation de la Polyclinique"
                ></iframe>
              ) : (
                <iframe
                  src={`https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15958.87!2d${settings?.contact?.coordinates?.lng || clinicInfo.coordinates.longitude}!3d${settings?.contact?.coordinates?.lat || clinicInfo.coordinates.latitude}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zM8KwMjInMjMuMCJTIDI5wrAyMSc1Mi4wIkU!5e0!3m2!1sfr!2sbi!4v1234567890`}
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '400px' }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Localisation de la Polyclinique"
                ></iframe>
              )}
            </div>

            {/* Contact Form */}
            <div className="bg-white rounded-xl shadow-card p-8" data-aos="fade-left">
              <h3 className="text-2xl font-bold text-primary mb-6">Envoyez-nous un Message</h3>
              
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-800 px-5 py-4 rounded-xl mb-6 flex items-start gap-3 animate-fade-in">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="bi bi-check-circle-fill text-green-600 text-xl"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-green-900">Message envoyé avec succès!</p>
                    <p className="text-sm mt-1">Merci de nous avoir contacté. Notre équipe vous répondra dans les plus brefs délais.</p>
                  </div>
                  <button 
                    onClick={() => setSuccess(false)}
                    className="flex-shrink-0 text-green-600 hover:text-green-800 transition-colors"
                    aria-label="Fermer"
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-5 py-4 rounded-xl mb-6 flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <i className="bi bi-exclamation-triangle-fill text-red-600 text-xl"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-red-900">Erreur d'envoi</p>
                    <p className="text-sm mt-1">{error}</p>
                  </div>
                  <button 
                    onClick={() => setError('')}
                    className="flex-shrink-0 text-red-600 hover:text-red-800 transition-colors"
                    aria-label="Fermer"
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                </div>
              )}

              <form ref={formRef} onSubmit={handleSubmit} noValidate>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-gray-700 mb-1">
                      Votre Nom <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Ex: Jean Dupont"
                      className="form-control"
                      required
                      aria-required="true"
                      autoComplete="name"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 mb-1">
                      Votre Email <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Ex: jean@exemple.com"
                      className="form-control"
                      required
                      aria-required="true"
                      autoComplete="email"
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-gray-700 mb-1">
                    Sujet <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Ex: Demande de renseignements"
                    className="form-control"
                    required
                    aria-required="true"
                  />
                </div>
                <div className="mb-6">
                  <label htmlFor="contact-message" className="block text-sm font-medium text-gray-700 mb-1">
                    Votre Message <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Décrivez votre demande en détail..."
                    rows={6}
                    className="form-control"
                    required
                    aria-required="true"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full"
                  aria-busy={loading}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true"></span>
                      Envoi en cours...
                    </span>
                  ) : (
                    'Envoyer le Message'
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Social Links - Dynamic from settings */}
          <div className="flex justify-center gap-4 mt-12" data-aos="zoom-in">
            {(settings?.social?.facebook || clinicInfo.socialLinks.facebook) && (
              <a
                href={settings?.social?.facebook || clinicInfo.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
                aria-label="Facebook"
              >
                <i className="bi bi-facebook text-xl"></i>
              </a>
            )}
            {(settings?.social?.whatsapp || clinicInfo.socialLinks.whatsapp) && (
              <a
                href={`https://wa.me/${(settings?.social?.whatsapp || clinicInfo.socialLinks.whatsapp || '').replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
                aria-label="WhatsApp"
              >
                <i className="bi bi-whatsapp text-xl"></i>
              </a>
            )}
            {settings?.social?.instagram && (
              <a
                href={settings.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
                aria-label="Instagram"
              >
                <i className="bi bi-instagram text-xl"></i>
              </a>
            )}
            {settings?.social?.linkedin && (
              <a
                href={settings.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
                aria-label="LinkedIn"
              >
                <i className="bi bi-linkedin text-xl"></i>
              </a>
            )}
            <a
              href={`tel:${settings?.contact?.phone || clinicInfo.phone[0]}`}
              className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
              aria-label="Téléphone"
            >
              <i className="bi bi-telephone text-xl"></i>
            </a>
            <a
              href={`mailto:${settings?.contact?.email || clinicInfo.email[0]}`}
              className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
              aria-label="Email"
            >
              <i className="bi bi-envelope text-xl"></i>
            </a>
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactPage;
