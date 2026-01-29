import { useState, useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { ContactFormData } from '../types';
import { contactService } from '../services';
import { clinicInfo } from '../data/mockData';

const ContactPage = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await contactService.submitContactForm(formData);
      if (response.success) {
        setSuccess(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
      }
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.');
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
          {/* Info Boxes */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="info-box" data-aos="fade-up" data-aos-delay="100">
              <i className="bi bi-geo-alt text-4xl text-secondary mb-4"></i>
              <h3 className="text-xl font-semibold text-primary mb-2">Notre Adresse</h3>
              <p className="text-gray-600">
                {clinicInfo.address}
                <br />
                {clinicInfo.city}, {clinicInfo.country}
              </p>
            </div>

            <div className="info-box" data-aos="fade-up" data-aos-delay="200">
              <i className="bi bi-telephone text-4xl text-secondary mb-4"></i>
              <h3 className="text-xl font-semibold text-primary mb-2">Appelez-nous</h3>
              {clinicInfo.phone.map((phone, index) => (
                <p key={index} className="text-gray-600">
                  <a href={`tel:${phone}`} className="hover:text-secondary">
                    {phone}
                  </a>
                </p>
              ))}
            </div>

            <div className="info-box" data-aos="fade-up" data-aos-delay="300">
              <i className="bi bi-envelope text-4xl text-secondary mb-4"></i>
              <h3 className="text-xl font-semibold text-primary mb-2">Email</h3>
              {clinicInfo.email.map((email, index) => (
                <p key={index} className="text-gray-600">
                  <a href={`mailto:${email}`} className="hover:text-secondary">
                    {email}
                  </a>
                </p>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Map */}
            <div className="rounded-xl overflow-hidden shadow-card h-96 lg:h-auto" data-aos="fade-right">
              <iframe
                src={`https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15958.87!2d${clinicInfo.coordinates.longitude}!3d${clinicInfo.coordinates.latitude}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zM8KwMjInMjMuMCJTIDI5wrAyMSc1Mi4wIkU!5e0!3m2!1sfr!2sbi!4v1234567890`}
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: '400px' }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Localisation de la Polyclinique"
              ></iframe>
            </div>

            {/* Contact Form */}
            <div className="bg-white rounded-xl shadow-card p-8" data-aos="fade-left">
              <h3 className="text-2xl font-bold text-primary mb-6">Envoyez-nous un Message</h3>
              
              {success && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
                  Votre message a été envoyé avec succès. Nous vous contacterons bientôt!
                </div>
              )}

              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Votre Nom"
                      className="form-control"
                      required
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Votre Email"
                      className="form-control"
                      required
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Sujet"
                    className="form-control"
                    required
                  />
                </div>
                <div className="mb-6">
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Votre Message"
                    rows={6}
                    className="form-control"
                    required
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Envoi en cours...
                    </span>
                  ) : (
                    'Envoyer le Message'
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Social Links */}
          <div className="flex justify-center gap-4 mt-12" data-aos="zoom-in">
            {clinicInfo.socialLinks.facebook && (
              <a
                href={clinicInfo.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
              >
                <i className="bi bi-facebook text-xl"></i>
              </a>
            )}
            {clinicInfo.socialLinks.whatsapp && (
              <a
                href={`https://wa.me/${clinicInfo.socialLinks.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
              >
                <i className="bi bi-whatsapp text-xl"></i>
              </a>
            )}
            <a
              href={`tel:${clinicInfo.phone[0]}`}
              className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
            >
              <i className="bi bi-telephone text-xl"></i>
            </a>
            <a
              href={`mailto:${clinicInfo.email[0]}`}
              className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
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
