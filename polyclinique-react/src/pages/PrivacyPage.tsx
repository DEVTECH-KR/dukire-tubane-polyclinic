import { useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';

const PrivacyPage = () => {
  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Politique de Confidentialité' },
  ];

  return (
    <>
      <PageTitle
        title="Politique de Confidentialité"
        description="Comment nous protégeons vos données personnelles."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto" data-aos="fade-up">
            <div className="bg-white rounded-xl shadow-card p-8">
              <h2 className="text-2xl font-bold text-primary mb-4">Introduction</h2>
              <p className="text-gray-600 mb-6">
                La Polyclinique Dukire Tubane s'engage à protéger la confidentialité de vos données 
                personnelles. Cette politique explique comment nous collectons, utilisons et protégeons 
                vos informations.
              </p>

              <h2 className="text-2xl font-bold text-primary mb-4">Données Collectées</h2>
              <p className="text-gray-600 mb-4">Nous collectons les informations suivantes:</p>
              <ul className="list-disc list-inside text-gray-600 mb-6 space-y-2">
                <li>Informations d'identification (nom, prénom, date de naissance)</li>
                <li>Coordonnées (adresse, téléphone, email)</li>
                <li>Informations médicales nécessaires aux soins</li>
                <li>Informations de paiement et d'assurance</li>
              </ul>

              <h2 className="text-2xl font-bold text-primary mb-4">Utilisation des Données</h2>
              <p className="text-gray-600 mb-4">Vos données sont utilisées pour:</p>
              <ul className="list-disc list-inside text-gray-600 mb-6 space-y-2">
                <li>Fournir des soins médicaux appropriés</li>
                <li>Gérer vos rendez-vous</li>
                <li>Traiter les paiements et assurances</li>
                <li>Améliorer nos services</li>
                <li>Respecter nos obligations légales</li>
              </ul>

              <h2 className="text-2xl font-bold text-primary mb-4">Protection des Données</h2>
              <p className="text-gray-600 mb-6">
                Nous mettons en œuvre des mesures de sécurité appropriées pour protéger vos données 
                contre tout accès, modification, divulgation ou destruction non autorisés.
              </p>

              <h2 className="text-2xl font-bold text-primary mb-4">Vos Droits</h2>
              <p className="text-gray-600 mb-4">Vous avez le droit de:</p>
              <ul className="list-disc list-inside text-gray-600 mb-6 space-y-2">
                <li>Accéder à vos données personnelles</li>
                <li>Demander la correction de données inexactes</li>
                <li>Demander la suppression de vos données</li>
                <li>Retirer votre consentement</li>
              </ul>

              <h2 className="text-2xl font-bold text-primary mb-4">Contact</h2>
              <p className="text-gray-600">
                Pour exercer vos droits ou pour toute question relative à cette politique, contactez-nous 
                à:{' '}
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

export default PrivacyPage;
