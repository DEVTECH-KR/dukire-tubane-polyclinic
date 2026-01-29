import { useState, useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { AppointmentFormData } from '../types';
import { appointmentService } from '../services';
import { mockDepartments, mockStaff, clinicInfo } from '../data/mockData';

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

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await appointmentService.create(formData);
      setSuccess(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        department: '',
        doctor: '',
        date: '',
        message: '',
      });
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.');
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
                      Appelez <strong>{clinicInfo.emergencyPhone}</strong> pour une assistance médicale urgente
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="bg-white rounded-xl shadow-card p-8" data-aos="fade-left">
              {success && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
                  Votre demande de rendez-vous a été envoyée avec succès. Nous vous contacterons bientôt!
                </div>
              )}

              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Votre Nom Complet"
                    className="form-control"
                    required
                  />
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
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Votre Téléphone"
                    className="form-control"
                    required
                  />
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="form-select"
                    required
                  >
                    <option value="">Sélectionner Département</option>
                    {mockDepartments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.nameFr}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="form-control"
                    required
                  />
                  <select
                    name="doctor"
                    value={formData.doctor}
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="">Sélectionner Médecin (Optionnel)</option>
                    {mockStaff.map((staff) => (
                      <option key={staff.id} value={staff.id}>
                        {staff.name} - {staff.specialtyFr}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-6">
                  <textarea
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
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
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
