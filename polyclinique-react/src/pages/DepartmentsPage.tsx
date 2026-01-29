import { useEffect, useState } from 'react';
import AOS from 'aos';
import { Link } from 'react-router-dom';
import { PageTitle } from '../components/common';
import { Department } from '../types';
import { departmentService } from '../services';

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const data = await departmentService.getAll();
      setDepartments(data);
    } catch (error) {
      console.error('Error loading departments:', error);
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Départements' },
  ];

  return (
    <>
      <PageTitle
        title="Départements"
        description="Découvrez nos différents départements médicaux et les soins spécialisés que nous offrons."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              {departments.map((dept, index) => (
                <div
                  key={dept.id}
                  id={dept.id}
                  className="department-item bg-white rounded-xl shadow-card overflow-hidden"
                  data-aos="zoom-in"
                  data-aos-delay={100 * ((index % 4) + 1)}
                >
                  <div className="grid md:grid-cols-2">
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 bg-secondary/10 rounded-xl flex items-center justify-center">
                          <i className={`${dept.icon} text-secondary text-2xl`}></i>
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-primary">{dept.nameFr}</h3>
                          <span className="text-sm text-gray-500">{dept.categoryFr}</span>
                        </div>
                      </div>
                      <p className="text-gray-600 mb-4">{dept.descriptionFr}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {dept.featuresFr.map((feature, idx) => (
                          <span key={idx} className="feature-badge">
                            {feature}
                          </span>
                        ))}
                      </div>
                      {dept.stats && dept.stats.specialists > 0 && (
                        <div className="flex gap-6 pt-4 border-t border-gray-100">
                          <div>
                            <span className="font-bold text-secondary">{dept.stats.specialists}+</span>
                            <span className="text-sm text-gray-500 block">Spécialistes</span>
                          </div>
                          {dept.stats.procedures > 0 && (
                            <div>
                              <span className="font-bold text-secondary">{dept.stats.procedures}+</span>
                              <span className="text-sm text-gray-500 block">Procédures</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="relative h-64 md:h-auto">
                      <img
                        src={dept.image}
                        alt={dept.nameFr}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                        <Link
                          to="/appointment"
                          className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-colors"
                        >
                          <i className="bi bi-arrow-right"></i>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default DepartmentsPage;
