import { useState, useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { partnerService } from '../services';
import { PartnerCategory, PartnershipBenefit } from '../types';

// Form data type for the application form
interface ApplicationFormData {
  // Organization Information
  organizationName: string;
  category: PartnerCategory;
  website: string;
  address: string;
  country: string;
  organizationSize: string;
  // Contact Person
  contactPerson: string;
  position: string;
  email: string;
  phone: string;
  preferredContactMethod: string;
  // Partnership Details
  description: string;
  partnershipGoals: string;
  previousCollaborations: string;
  expectedStartDate: string;
  // Consent
  privacyConsent: boolean;
}

const BecomePartnerPage = () => {
  const [benefits, setBenefits] = useState<PartnershipBenefit[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');

  const [formData, setFormData] = useState<ApplicationFormData>({
    organizationName: '',
    category: 'healthcare',
    website: '',
    address: '',
    country: 'Burundi',
    organizationSize: '',
    contactPerson: '',
    position: '',
    email: '',
    phone: '',
    preferredContactMethod: 'email',
    description: '',
    partnershipGoals: '',
    previousCollaborations: '',
    expectedStartDate: '',
    privacyConsent: false,
  });

  const [charCounts, setCharCounts] = useState({
    description: 0,
    partnershipGoals: 0,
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

  const categoryOptions: { value: PartnerCategory; label: string }[] = [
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

  const organizationSizeOptions = [
    { value: '', label: 'Sélectionnez...' },
    { value: '1-10', label: '1-10 employés' },
    { value: '11-50', label: '11-50 employés' },
    { value: '51-200', label: '51-200 employés' },
    { value: '200+', label: 'Plus de 200 employés' },
  ];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    
    setFormData(prev => ({ ...prev, [name]: newValue }));

    // Update character counts for textareas
    if (name === 'description' || name === 'partnershipGoals') {
      setCharCounts(prev => ({ ...prev, [name]: value.length }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.privacyConsent) {
      setSubmitStatus('error');
      setSubmitMessage('Veuillez accepter la politique de confidentialité pour continuer.');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      // Prepare data for submission (exclude privacyConsent)
      const { privacyConsent, ...submitData } = formData;
      
      const response = await partnerService.submitApplication(submitData);
      if (response.success) {
        setSubmitStatus('success');
        setSubmitMessage(response.message);
        setReferenceNumber(response.referenceNumber || '');
        // Reset form
        setFormData({
          organizationName: '',
          category: 'healthcare',
          website: '',
          address: '',
          country: 'Burundi',
          organizationSize: '',
          contactPerson: '',
          position: '',
          email: '',
          phone: '',
          preferredContactMethod: 'email',
          description: '',
          partnershipGoals: '',
          previousCollaborations: '',
          expectedStartDate: '',
          privacyConsent: false,
        });
        setCharCounts({ description: 0, partnershipGoals: 0 });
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
                Remplissez le formulaire ci-dessous. Notre équipe examinera votre demande dans un délai de 5 à 7 jours ouvrables.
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
                <p className="text-green-700 mb-4">{submitMessage}</p>
                {referenceNumber && (
                  <div className="bg-white rounded-lg p-4 inline-block">
                    <p className="text-sm text-gray-600 mb-1">Votre numéro de référence:</p>
                    <p className="text-2xl font-bold text-primary tracking-wider">{referenceNumber}</p>
                    <p className="text-xs text-gray-500 mt-2">Conservez ce numéro pour le suivi de votre demande.</p>
                  </div>
                )}
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-xl shadow-card p-8"
                data-aos="fade-up"
              >
                {/* Section 1: Organization Information */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4 pb-2 border-b border-gray-200">
                    <i className="bi bi-building mr-2"></i>
                    1. Informations sur l'organisation
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nom de l'organisation <span className="text-red-500">*</span>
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
                        Catégorie <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                        className="form-select"
                      >
                        {categoryOptions.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Taille de l'organisation
                      </label>
                      <select
                        name="organizationSize"
                        value={formData.organizationSize}
                        onChange={handleChange}
                        className="form-select"
                      >
                        {organizationSizeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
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
                        Adresse
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Adresse de l'organisation"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pays
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Burundi"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Contact Person */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4 pb-2 border-b border-gray-200">
                    <i className="bi bi-person mr-2"></i>
                    2. Personne de contact
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nom complet <span className="text-red-500">*</span>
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
                        Fonction / Poste
                      </label>
                      <input
                        type="text"
                        name="position"
                        value={formData.position}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Ex: Directeur, Responsable partenariats..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email <span className="text-red-500">*</span>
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
                        Téléphone <span className="text-red-500">*</span>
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
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mode de contact préféré
                      </label>
                      <div className="flex flex-wrap gap-4">
                        {[
                          { value: 'email', label: 'Email' },
                          { value: 'phone', label: 'Téléphone' },
                          { value: 'both', label: 'Les deux' },
                        ].map((option) => (
                          <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="preferredContactMethod"
                              value={option.value}
                              checked={formData.preferredContactMethod === option.value}
                              onChange={handleChange}
                              className="w-4 h-4 text-secondary focus:ring-secondary"
                            />
                            <span className="text-gray-700">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 3: Partnership Details */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4 pb-2 border-b border-gray-200">
                    <i className="bi bi-handshake mr-2"></i>
                    3. Détails du partenariat
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description de votre organisation <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        rows={4}
                        maxLength={2000}
                        className="form-control"
                        placeholder="Décrivez votre organisation, ses activités et son domaine d'expertise..."
                      />
                      <p className="text-xs text-gray-500 mt-1 text-right">
                        {charCounts.description}/2000 caractères
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Objectifs du partenariat <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="partnershipGoals"
                        value={formData.partnershipGoals}
                        onChange={handleChange}
                        required
                        rows={4}
                        maxLength={2000}
                        className="form-control"
                        placeholder="Quels sont vos objectifs pour ce partenariat? Quels bénéfices mutuels attendez-vous?"
                      />
                      <p className="text-xs text-gray-500 mt-1 text-right">
                        {charCounts.partnershipGoals}/2000 caractères
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Collaborations précédentes
                      </label>
                      <textarea
                        name="previousCollaborations"
                        value={formData.previousCollaborations}
                        onChange={handleChange}
                        rows={3}
                        className="form-control"
                        placeholder="Avez-vous déjà collaboré avec des établissements de santé? Si oui, lesquels?"
                      />
                    </div>
                    <div className="md:w-1/2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date de début souhaitée
                      </label>
                      <input
                        type="date"
                        name="expectedStartDate"
                        value={formData.expectedStartDate}
                        onChange={handleChange}
                        min={new Date().toISOString().split('T')[0]}
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Consent and Expectations */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4 pb-2 border-b border-gray-200">
                    <i className="bi bi-shield-check mr-2"></i>
                    4. Consentement et informations
                  </h3>
                  
                  {/* Processing Time Notice */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex items-start gap-3">
                      <i className="bi bi-info-circle text-blue-600 text-lg mt-0.5"></i>
                      <div>
                        <p className="font-medium text-blue-800">Délai de traitement</p>
                        <p className="text-sm text-blue-700 mt-1">
                          Votre demande sera examinée dans un délai de <strong>5 à 7 jours ouvrables</strong>. 
                          Vous recevrez une notification par email dès qu'une décision sera prise.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Privacy Consent */}
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="privacyConsent"
                      name="privacyConsent"
                      checked={formData.privacyConsent}
                      onChange={handleChange}
                      className="w-5 h-5 mt-0.5 text-secondary focus:ring-secondary rounded"
                    />
                    <label htmlFor="privacyConsent" className="text-sm text-gray-700 cursor-pointer">
                      J'accepte que mes données personnelles soient traitées conformément à la{' '}
                      <a href="/privacy" target="_blank" className="text-secondary hover:underline">
                        politique de confidentialité
                      </a>{' '}
                      de la Polyclinique Dukire Tubane. Je comprends que ces informations seront utilisées 
                      uniquement dans le cadre de l'évaluation de ma demande de partenariat.
                      <span className="text-red-500"> *</span>
                    </label>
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
                    disabled={isSubmitting || !formData.privacyConsent}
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
