import { useState, useEffect, useRef } from 'react';
import AOS from 'aos';
import { PageTitle, useToast } from '../components/common';
import { AppointmentFormData, Department, Staff } from '../types';
import { appointmentService, departmentService, staffService } from '../services';
import { useSettings } from '../context/SettingsContext';

const AppointmentPage = () => {
  const [formData, setFormData] = useState<AppointmentFormData>({
    name: '',
    email: '',
    phone: '',
    department: '',
    doctor: '',
    date: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  // Dynamic data
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  
  const formRef = useRef<HTMLFormElement>(null);
  const toast = useToast();
  const { settings } = useSettings();

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    
    // Load departments and doctors
    const loadData = async () => {
      setLoadingData(true);
      try {
        const [deptData, staffData] = await Promise.all([
          departmentService.getAll(),
          staffService.getAll(),
        ]);
        setDepartments(deptData || []);
        setDoctors(staffData || []);
      } catch (err) {
        console.error('Failed to load form data:', err);
      } finally {
        setLoadingData(false);
      }
    };
    
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await appointmentService.create(formData);
      setSuccess(true);
      toast.success('Votre demande de rendez-vous a été envoyée avec succès!');
      setFormData({
        name: '',
        email: '',
        phone: '',
        department: '',
        doctor: '',
        date: '',
        message: '',
      });
      // Scroll to form to show success message
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue. Veuillez réessayer.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Rendez-vous' },
  ];

  const steps = [
    { icon: 'bi-person-fill', title: 'Remplir les Détails', description: 'Fournissez vos informations personnelles' },
    { icon: 'bi-calendar-event', title: 'Choisir la Date', description: 'Sélectionnez votre date préférée' },
    { icon: 'bi-check-circle', title: 'Confirmation', description: 'Recevez une confirmation par email/SMS' },
    { icon: 'bi-heart-pulse', title: 'Traitement', description: 'Visitez la clinique à l\'heure prévue' },
  ];

  return (
    <>
      <PageTitle
        title="Rendez-vous"
        description="Prenez rendez-vous en quelques étapes simples avec nos professionnels de santé."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Info */}
            <div data-aos="fade-right">
              <h2 className="text-3xl font-bold text-primary mb-4">
                Réservation Rapide & Facile
              </h2>
              <p className="text-gray-600 mb-8">
                Prenez rendez-vous en quelques étapes simples. Nos professionnels de santé 
                sont prêts à vous fournir les meilleurs soins adaptés à vos besoins.
              </p>

              <div className="space-y-4 mb-8">
                {[
                  { icon: 'bi-calendar-check', title: 'Planification Flexible', desc: 'Choisissez parmi les créneaux disponibles' },
                  { icon: 'bi-stopwatch', title: 'Réponse Rapide', desc: 'Confirmation dans les 15 minutes' },
                  { icon: 'bi-shield-check', title: 'Soins Experts', desc: 'Médecins certifiés à votre service' },
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-4" data-aos="fade-up" data-aos-delay={100 * (index + 1)}>
                    <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center text-secondary flex-shrink-0">
                      <i className={`bi ${item.icon} text-xl`}></i>
                    </div>
                    <div>
                      <h4 className="font-semibold text-primary">{item.title}</h4>
                      <p className="text-gray-600 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-secondary/10 rounded-xl p-6" data-aos="fade-up" data-aos-delay="400">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-white">
                    <i className="bi bi-telephone-fill"></i>
                  </div>
                  <div>
                    <h4 className="font-semibold text-primary">Ligne d'Urgence</h4>
                    <p className="text-gray-600">
                      Appelez <strong>{settings?.phone || '+257 61 24 90 34'}</strong> pour une assistance médicale urgente
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="bg-white rounded-xl shadow-card p-8" data-aos="fade-left">
              {success && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 animate-fade-in">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <i className="bi bi-check-lg text-green-600"></i>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-green-800">Demande envoyée avec succès!</h4>
                      <p className="text-sm text-green-700 mt-1">
                        Votre demande de rendez-vous a été reçue. Nous vous contacterons dans les plus brefs délais pour confirmer votre rendez-vous.
                      </p>
                    </div>
                    <button
                      onClick={() => setSuccess(false)}
                      className="text-green-500 hover:text-green-700"
                    >
                      <i className="bi bi-x-lg"></i>
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <i className="bi bi-exclamation-lg text-red-600"></i>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-red-800">Erreur</h4>
                      <p className="text-sm text-red-700 mt-1">{error}</p>
                    </div>
                    <button
                      onClick={() => setError('')}
                      className="text-red-500 hover:text-red-700"
                    >
                      <i className="bi bi-x-lg"></i>
                    </button>
                  </div>
                </div>
              )}

              <form ref={formRef} onSubmit={handleSubmit} noValidate>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="appointment-name" className="block text-sm font-medium text-gray-700 mb-1">
                      Nom Complet <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="appointment-name"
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
                    <label htmlFor="appointment-email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="appointment-email"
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
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="appointment-phone" className="block text-sm font-medium text-gray-700 mb-1">
                      Téléphone <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="appointment-phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Ex: +257 61 XX XX XX"
                      className="form-control"
                      required
                      aria-required="true"
                      autoComplete="tel"
                    />
                  </div>
                  <div>
                    <label htmlFor="appointment-department" className="block text-sm font-medium text-gray-700 mb-1">
                      Département
                    </label>
                    <select
                      id="appointment-department"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      className="form-select"
                      disabled={loadingData}
                      aria-busy={loadingData}
                    >
                      <option value="">
                        {loadingData ? 'Chargement...' : 'Sélectionner (Optionnel)'}
                      </option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.nameFr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="appointment-date" className="block text-sm font-medium text-gray-700 mb-1">
                      Date souhaitée <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="appointment-date"
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      className="form-control"
                      required
                      aria-required="true"
                    />
                  </div>
                  <div>
                    <label htmlFor="appointment-doctor" className="block text-sm font-medium text-gray-700 mb-1">
                      Médecin
                    </label>
                    <select
                      id="appointment-doctor"
                      name="doctor"
                      value={formData.doctor}
                      onChange={handleChange}
                      className="form-select"
                      disabled={loadingData}
                      aria-busy={loadingData}
                    >
                      <option value="">
                        {loadingData ? 'Chargement...' : 'Sélectionner (Optionnel)'}
                      </option>
                      {doctors.map((staff) => (
                        <option key={staff.id} value={staff.id}>
                          {staff.name} {staff.specialtyFr ? `- ${staff.specialtyFr}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mb-6">
                  <label htmlFor="appointment-message" className="block text-sm font-medium text-gray-700 mb-1">
                    Motif de la consultation
                  </label>
                  <textarea
                    id="appointment-message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Décrivez vos symptômes ou la raison de la visite (optionnel)"
                    rows={4}
                    className="form-control"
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
                    <>
                      <i className="bi bi-calendar-plus mr-2"></i>
                      Prendre Rendez-vous
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Process Steps */}
          <div className="mt-16" data-aos="fade-up">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {steps.map((step, index) => (
                <div key={index} className="text-center">
                  <div className="relative inline-block mb-4">
                    <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto">
                      <i className={`bi ${step.icon} text-secondary text-2xl`}></i>
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-secondary text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                  </div>
                  <h4 className="font-semibold text-primary mb-2">{step.title}</h4>
                  <p className="text-gray-600 text-sm">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AppointmentPage;
