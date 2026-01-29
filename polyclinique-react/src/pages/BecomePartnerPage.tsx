import { useState, useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { partnerService } from '../services';
import { PartnershipApplication, PartnerCategory, PartnershipBenefit } from '../types';

const BecomePartnerPage = () => {
  const [benefits, setBenefits] = useState<PartnershipBenefit[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const [formData, setFormData] = useState<PartnershipApplication>({
    organizationName: '',
    organizationType: 'healthcare',
    contactPerson: '',
    position: '',
    email: '',
    phone: '',
    website: '',
    address: '',
    country: 'Burundi',
    proposedPartnership: '',
    objectives: '',
    expectedBenefits: '',
    previousCollaborations: '',
    additionalInfo: '',
  });

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    loadBenefits();
  }, []);

  const loadBenefits = async () => {
    try {
      const data = await partnerService.getPartnershipBenefits();
      setBenefits(data);
    } catch (error) {
      console.error('Error loading benefits:', error);
    }
  };

  const organizationTypes: { value: PartnerCategory; label: string }[] = [
    { value: 'healthcare', label: 'Organisation de santé' },
    { value: 'insurance', label: 'Compagnie d\'assurance' },
    { value: 'pharmaceutical', label: 'Industrie pharmaceutique' },
    { value: 'equipment', label: 'Fournisseur d\'équipements médicaux' },
    { value: 'ngo', label: 'ONG / Association' },
    { value: 'academic', label: 'Institution académique' },
    { value: 'government', label: 'Organisme gouvernemental' },
    { value: 'corporate', label: 'Entreprise privée' },
    { value: 'other', label: 'Autre' },
  ];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await partnerService.submitApplication(formData);
      if (response.success) {
        setSubmitStatus('success');
        setSubmitMessage(response.message);
        // Reset form
        setFormData({
          organizationName: '',
          organizationType: 'healthcare',
          contactPerson: '',
          position: '',
          email: '',
          phone: '',
          website: '',
          address: '',
          country: 'Burundi',
          proposedPartnership: '',
          objectives: '',
          expectedBenefits: '',
          previousCollaborations: '',
          additionalInfo: '',
        });
      }
    } catch (error) {
      setSubmitStatus('error');
      setSubmitMessage('Une erreur est survenue. Veuillez réessayer plus tard.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Partenaires', path: '/partners' },
    { label: 'Devenir Partenaire' },
  ];

  return (
    <>
      <PageTitle
        title="Devenir Partenaire"
        description="Rejoignez notre réseau de partenaires et contribuez à améliorer la santé de notre communauté."
        breadcrumbs={breadcrumbs}
      />

      {/* Benefits Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12" data-aos="fade-up">
            <h2 className="text-3xl font-bold text-primary mb-4">
              Avantages du partenariat
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              En devenant partenaire de la Polyclinique Dukire Tubane, vous bénéficiez de nombreux avantages 
              tout en contribuant à une cause noble.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <div
                key={benefit.id}
                className="bg-gray-50 rounded-xl p-6 hover:bg-secondary/5 transition-colors"
                data-aos="fade-up"
                data-aos-delay={100 * ((index % 3) + 1)}
              >
                <div className="w-14 h-14 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <i className={`bi ${benefit.icon} text-2xl text-secondary`}></i>
                </div>
                <h3 className="font-semibold text-primary text-lg mb-2">{benefit.titleFr}</h3>
                <p className="text-gray-600 text-sm">{benefit.descriptionFr}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section className="section bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10" data-aos="fade-up">
              <h2 className="text-3xl font-bold text-primary mb-4">
                Formulaire de demande de partenariat
              </h2>
              <p className="text-gray-600">
                Remplissez le formulaire ci-dessous et notre équipe vous contactera sous 48 heures.
              </p>
            </div>

            {submitStatus === 'success' ? (
              <div
                className="bg-green-50 border border-green-200 rounded-xl p-8 text-center"
                data-aos="fade-up"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="bi bi-check-lg text-3xl text-green-600"></i>
                </div>
                <h3 className="text-xl font-semibold text-green-800 mb-2">
                  Demande envoyée avec succès!
                </h3>
                <p className="text-green-700">{submitMessage}</p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-xl shadow-card p-8"
                data-aos="fade-up"
              >
                {/* Organization Info */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4 pb-2 border-b border-gray-200">
                    <i className="bi bi-building mr-2"></i>
                    Informations sur l'organisation
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nom de l'organisation *
                      </label>
                      <input
                        type="text"
                        name="organizationName"
                        value={formData.organizationName}
                        onChange={handleChange}
                        required
                        className="form-control"
                        placeholder="Nom de votre organisation"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Type d'organisation *
                      </label>
                      <select
                        name="organizationType"
                        value={formData.organizationType}
                        onChange={handleChange}
                        required
                        className="form-select"
                      >
                        {organizationTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Site web
                      </label>
                      <input
                        type="url"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="https://www.example.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pays *
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        required
                        className="form-control"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Adresse *
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        className="form-control"
                        placeholder="Adresse complète"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4 pb-2 border-b border-gray-200">
                    <i className="bi bi-person mr-2"></i>
                    Personne de contact
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nom complet *
                      </label>
                      <input
                        type="text"
                        name="contactPerson"
                        value={formData.contactPerson}
                        onChange={handleChange}
                        required
                        className="form-control"
                        placeholder="Prénom et nom"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fonction *
                      </label>
                      <input
                        type="text"
                        name="position"
                        value={formData.position}
                        onChange={handleChange}
                        required
                        className="form-control"
                        placeholder="Votre fonction dans l'organisation"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="form-control"
                        placeholder="email@example.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Téléphone *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className="form-control"
                        placeholder="+257 XX XX XX XX"
                      />
                    </div>
                  </div>
                </div>

                {/* Partnership Details */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4 pb-2 border-b border-gray-200">
                    <i className="bi bi-handshake mr-2"></i>
                    Détails du partenariat
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Type de partenariat proposé *
                      </label>
                      <textarea
                        name="proposedPartnership"
                        value={formData.proposedPartnership}
                        onChange={handleChange}
                        required
                        rows={3}
                        className="form-control"
                        placeholder="Décrivez le type de partenariat que vous souhaitez établir..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Objectifs du partenariat *
                      </label>
                      <textarea
                        name="objectives"
                        value={formData.objectives}
                        onChange={handleChange}
                        required
                        rows={3}
                        className="form-control"
                        placeholder="Quels sont vos objectifs principaux pour ce partenariat?"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Bénéfices attendus *
                      </label>
                      <textarea
                        name="expectedBenefits"
                        value={formData.expectedBenefits}
                        onChange={handleChange}
                        required
                        rows={3}
                        className="form-control"
                        placeholder="Quels bénéfices mutuels attendez-vous de ce partenariat?"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Collaborations précédentes
                      </label>
                      <textarea
                        name="previousCollaborations"
                        value={formData.previousCollaborations}
                        onChange={handleChange}
                        rows={2}
                        className="form-control"
                        placeholder="Avez-vous déjà collaboré avec des établissements de santé? (optionnel)"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Informations complémentaires
                      </label>
                      <textarea
                        name="additionalInfo"
                        value={formData.additionalInfo}
                        onChange={handleChange}
                        rows={2}
                        className="form-control"
                        placeholder="Autres informations pertinentes... (optionnel)"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit */}
                {submitStatus === 'error' && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                    <i className="bi bi-exclamation-circle mr-2"></i>
                    {submitMessage}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></span>
                        Envoi en cours...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send mr-2"></i>
                        Soumettre la demande
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default BecomePartnerPage;
