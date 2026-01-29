import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Department } from '../../types';
import { departmentService } from '../../services';
import { SectionTitle } from '../common';

interface DepartmentsSectionProps {
  limit?: number;
  showTitle?: boolean;
}

const DepartmentsSection = ({ limit = 6, showTitle = true }: DepartmentsSectionProps) => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const data = await departmentService.getFeatured(limit);
        setDepartments(data);
      } catch (error) {
        console.error('Error loading departments:', error);
      } finally {
        setLoading(false);
      }
    };
    loadDepartments();
  }, [limit]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  return (
    <section className="section bg-gray-50">
      <div className="container mx-auto px-4">
        {showTitle && (
          <SectionTitle
            title="Nos Départements"
            subtitle="Découvrez nos différents départements médicaux et les services spécialisés que nous offrons"
          />
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept, index) => (
            <div
              key={dept.id}
              className="department-card"
              data-aos="fade-up"
              data-aos-delay={100 * (index + 1)}
            >
              <div className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="card-icon">
                    <i className={dept.icon}></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-primary mb-1">
                      {dept.nameFr}
                    </h3>
                    <span className="text-sm text-gray-500">{dept.categoryFr}</span>
                  </div>
                </div>
                <p className="text-gray-600 mb-4 line-clamp-2">{dept.descriptionFr}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {dept.featuresFr.slice(0, 2).map((feature, idx) => (
                    <span key={idx} className="feature-badge">
                      {feature}
                    </span>
                  ))}
                </div>
                {dept.stats && (
                  <div className="flex gap-6 pt-4 border-t border-gray-100">
                    <div>
                      <span className="font-bold text-secondary">{dept.stats.specialists}+</span>
                      <span className="text-sm text-gray-500 block">Spécialistes</span>
                    </div>
                    <div>
                      <span className="font-bold text-secondary">{dept.stats.procedures}+</span>
                      <span className="text-sm text-gray-500 block">Procédures</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10" data-aos="fade-up">
          <Link to="/departments" className="btn-primary">
            Voir Tous les Départements
            <i className="bi bi-arrow-right ml-2"></i>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default DepartmentsSection;
