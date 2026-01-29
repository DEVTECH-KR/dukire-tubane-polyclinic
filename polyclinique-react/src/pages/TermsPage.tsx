import { useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';

const TermsPage = () => {
  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Conditions d\'Utilisation' },
  ];

  return (
    <>
      <PageTitle
        title="Conditions d'Utilisation"
        description="Conditions générales d'utilisation de nos services."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto prose prose-lg" data-aos="fade-up">
            <div className="bg-white rounded-xl shadow-card p-8">
              <h2 className="text-2xl font-bold text-primary mb-4">1. Acceptation des Conditions</h2>
              <p className="text-gray-600 mb-6">
                En utilisant les services de la Polyclinique Dukire Tubane, vous acceptez d'être lié 
                par ces conditions d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne 
                pas utiliser nos services.
              </p>

              <h2 className="text-2xl font-bold text-primary mb-4">2. Services Médicaux</h2>
              <p className="text-gray-600 mb-6">
                Nos services médicaux sont fournis par des professionnels de santé qualifiés. Les 
                informations médicales fournies sur ce site ne remplacent pas une consultation médicale 
                professionnelle.
              </p>

              <h2 className="text-2xl font-bold text-primary mb-4">3. Rendez-vous</h2>
              <p className="text-gray-600 mb-6">
                Les rendez-vous doivent être pris à l'avance. En cas d'empêchement, veuillez nous 
                prévenir au moins 24 heures à l'avance. Des frais peuvent s'appliquer pour les 
                rendez-vous manqués sans préavis.
              </p>

              <h2 className="text-2xl font-bold text-primary mb-4">4. Paiements</h2>
              <p className="text-gray-600 mb-6">
                Les paiements sont attendus au moment de la prestation du service, sauf accord 
                préalable avec notre service de comptabilité. Nous acceptons les paiements en espèces 
                et travaillons avec plusieurs assureurs santé.
              </p>

              <h2 className="text-2xl font-bold text-primary mb-4">5. Confidentialité</h2>
              <p className="text-gray-600 mb-6">
                Vos informations médicales sont traitées de manière confidentielle conformément aux 
                lois en vigueur. Pour plus de détails, consultez notre politique de confidentialité.
              </p>

              <h2 className="text-2xl font-bold text-primary mb-4">6. Contact</h2>
              <p className="text-gray-600">
                Pour toute question concernant ces conditions, contactez-nous à:{' '}
                <a href="mailto:dukiretubane@gmail.com" className="text-secondary hover:underline">
                  dukiretubane@gmail.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default TermsPage;
