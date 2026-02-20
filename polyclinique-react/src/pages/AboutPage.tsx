import { useEffect, useState } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { useSettings } from '../context/SettingsContext';
import { usePublicStats } from '../hooks/usePublicStats';
import { departmentService } from '../services/departmentService';
import { partnerService } from '../services/partnerService';
import { Department } from '../types/department';
import { Partner } from '../types/partner';

/**
 * Helper to format large numbers for display.
 */
const formatStat = (value: number, suffix = '+'): string => {
  if (value >= 1000) {
    const k = Math.floor(value / 1000);
    return `${k}K${suffix}`;
  }
  return `${value}${suffix}`;
};

const AboutPage = () => {
  const { settings } = useSettings();
  const { stats } = usePublicStats();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });

    // Fetch departments and partners concurrently
    departmentService.getFeatured(6).then(setDepartments).catch(console.error);
    partnerService.getFeaturedPartners(6).then(setPartners).catch(console.error);
  }, []);

  const about = settings?.about;

  // Fallback values matching the previous hardcoded content
  const descriptionFr = about?.descriptionFr
    || 'La Polyclinique Dukire Tubane est un établissement de santé de référence situé à Carama, Gahahe au Burundi. Depuis notre création, nous nous efforçons d\'offrir des services médicaux de qualité accessibles à tous.';

  const missionFr = about?.missionFr
    || 'Fournir des soins de santé complets et centrés sur le patient, combinant excellence médicale et compassion genuine.';

  const visionFr = about?.visionFr
    || 'Être le prestataire de soins de santé de référence dans notre région, reconnu pour nos traitements innovants et nos résultats exceptionnels.';

  const promiseFr = about?.promiseFr
    || 'Chaque patient recevra des soins de la plus haute qualité dans un environnement confortable et bienveillant.';

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'À Propos' },
  ];

  const missionVisionPromise = [
    {
      icon: 'bi-heart',
      title: 'Notre Mission',
      content: missionFr,
    },
    {
      icon: 'bi-eye',
      title: 'Notre Vision',
      content: visionFr,
    },
    {
      icon: 'bi-star',
      title: 'Notre Promesse',
      content: promiseFr,
    },
  ];

  return (
    <>
      <PageTitle
        title="À Propos"
        description={`Découvrez ${settings?.clinicNameFr || 'la Polyclinique Dukire Tubane'}, votre partenaire santé à Carama, Gahahe — Burundi.`}
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          {/* Intro */}
          <div className="max-w-3xl mx-auto text-center mb-16" data-aos="fade-up">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
              Excellence en Soins de Santé
            </h2>
            <p className="text-gray-600 text-lg">
              Nous sommes engagés à fournir des soins médicaux de classe mondiale grâce à 
              l'innovation, la compassion et un dévouement sans faille au bien-être et au 
              rétablissement de nos patients.
            </p>
          </div>

          {/* Images and Stats */}
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div data-aos="fade-right">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <img
                    src={settings?.sectionImages?.aboutPageFacility || '/assets/img/health/facilities-3.webp'}
                    alt="Installation médicale"
                    className="w-full rounded-xl shadow-lg mb-4"
                  />
                </div>
                <div className="space-y-4">
                  <img
                    src={settings?.sectionImages?.aboutPageStaff || '/assets/img/health/staff-12.webp'}
                    alt="Équipe médicale"
                    className="w-full rounded-xl shadow-lg"
                  />
                  <img
                    src={settings?.sectionImages?.aboutPageConsultation || '/assets/img/health/consultation-4.webp'}
                    alt="Consultation"
                    className="w-full rounded-xl shadow-lg"
                  />
                </div>
              </div>
            </div>

            <div data-aos="fade-left">
              <h3 className="text-2xl font-bold text-primary mb-4">
                Prestataire de Soins de Confiance
              </h3>
              <p className="text-gray-600 mb-6">
                {descriptionFr}
              </p>

              <div className="space-y-6">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="text-3xl font-bold text-secondary">{formatStat(stats.patients)}</div>
                  <div>
                    <h4 className="font-semibold text-primary">Traitements Réussis</h4>
                    <p className="text-sm text-gray-500">Avec d'excellents résultats pour nos patients</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="text-3xl font-bold text-secondary">{stats.satisfaction}%</div>
                  <div>
                    <h4 className="font-semibold text-primary">Satisfaction Patient</h4>
                    <p className="text-sm text-gray-500">Basé sur les retours de nos patients</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="text-3xl font-bold text-secondary">{formatStat(stats.doctors)}</div>
                  <div>
                    <h4 className="font-semibold text-primary">Professionnels de Santé</h4>
                    <p className="text-sm text-gray-500">Spécialistes dans différents domaines</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mission, Vision, Promise */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {missionVisionPromise.map((item, index) => (
              <div
                key={index}
                className="text-center p-8 bg-white rounded-xl shadow-card"
                data-aos="fade-up"
                data-aos-delay={100 * (index + 1)}
              >
                <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className={`bi ${item.icon} text-secondary text-2xl`}></i>
                </div>
                <h4 className="text-xl font-semibold text-primary mb-3">{item.title}</h4>
                <p className="text-gray-600">{item.content}</p>
              </div>
            ))}
          </div>

          {/* Specialties - Dynamic from API */}
          <div className="text-center mb-12" data-aos="fade-up">
            <h3 className="text-2xl font-bold text-primary mb-4">Domaines d'Excellence</h3>
            <p className="text-gray-600 max-w-2xl mx-auto mb-8">
              Nos départements spécialisés travaillent ensemble pour fournir des soins complets 
              dans plusieurs disciplines médicales.
            </p>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-16">
            {departments.map((dept, index) => (
              <div
                key={dept.id}
                className="text-center p-3 sm:p-4 bg-white rounded-xl shadow-sm hover:shadow-card transition-shadow"
                data-aos="fade-up"
                data-aos-delay={50 * (index + 1)}
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <i className={`${dept.icon} text-secondary`} aria-hidden="true"></i>
                </div>
                <span className="text-xs sm:text-sm font-medium text-primary">{dept.nameFr}</span>
              </div>
            ))}
          </div>

          {/* Partners/Accreditations - Dynamic from API */}
          <div className="text-center" data-aos="fade-up">
            <h3 className="text-2xl font-bold text-primary mb-4">Excellence Reconnue</h3>
            <p className="text-gray-600 max-w-2xl mx-auto mb-8">
              Notre engagement envers la qualité est validé par des organisations de santé prestigieuses.
            </p>
            <div className="flex justify-center gap-8 flex-wrap">
              {partners.map((partner) => (
                <div
                  key={partner.id}
                  className="w-24 h-24 p-4 bg-white rounded-xl shadow-sm flex items-center justify-center grayscale hover:grayscale-0 transition-all"
                  title={partner.name}
                >
                  {partner.logo ? (
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-gray-400 text-center">{partner.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutPage;
