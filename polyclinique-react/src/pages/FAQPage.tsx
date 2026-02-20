import { useState, useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { faqService } from '../services';
import { FAQ, FAQCategory } from '../types/faq';

const categoryLabels: Record<FAQCategory, string> = {
  'general': 'Général',
  'appointments': 'Rendez-vous',
  'services': 'Services',
  'insurance': 'Assurance',
  'emergency': 'Urgences',
  'visiting': 'Visites',
};

const FAQPage = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const [selectedCategory, setSelectedCategory] = useState<FAQCategory | 'all'>('all');
  const [categories, setCategories] = useState<{ category: FAQCategory; count: number }[]>([]);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  // Fetch categories once on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoriesData = await faqService.getCategories();
        setCategories(categoriesData);
      } catch {
        // Categories endpoint might fail, will calculate from FAQs later
        console.log('Could not fetch categories, will calculate from FAQs');
      }
    };
    fetchCategories();
  }, []);

  // Fetch FAQs when category filter changes
  useEffect(() => {
    const fetchFAQs = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch FAQs (optionally filtered by category)
        const category = selectedCategory !== 'all' ? selectedCategory : undefined;
        const data = await faqService.getAll(category);
        
        // Sort by order
        const sortedData = [...data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFaqs(sortedData);

        // If categories weren't fetched, calculate from all FAQs
        if (categories.length === 0 && selectedCategory === 'all') {
          const categoryCount: Record<string, number> = {};
          data.forEach(faq => {
            categoryCount[faq.category] = (categoryCount[faq.category] || 0) + 1;
          });
          setCategories(
            Object.entries(categoryCount).map(([cat, count]) => ({
              category: cat as FAQCategory,
              count,
            }))
          );
        }
      } catch (err) {
        console.error('Failed to fetch FAQs:', err);
        setError('Impossible de charger les questions fréquentes. Veuillez réessayer plus tard.');
      } finally {
        setLoading(false);
      }
    };

    fetchFAQs();
  }, [selectedCategory, categories.length]);

  const toggleFAQ = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'FAQ' },
  ];

  return (
    <>
      <PageTitle
        title="Questions Fréquentes"
        description="Trouvez les réponses aux questions les plus courantes sur nos services."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            {/* Category Filter Tabs */}
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8 justify-center" data-aos="fade-up">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedCategory === 'all'
                      ? 'bg-secondary text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Toutes ({categories.reduce((sum, cat) => sum + cat.count, 0)})
                </button>
                {categories.map(({ category, count }) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedCategory === category
                        ? 'bg-secondary text-white shadow-md'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {categoryLabels[category] || category} ({count})
                  </button>
                ))}
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-secondary"></div>
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="text-center py-12 bg-red-50 rounded-xl">
                <i className="bi bi-exclamation-triangle text-4xl text-red-500 mb-3"></i>
                <p className="text-red-600">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                >
                  Réessayer
                </button>
              </div>
            )}

            {/* FAQ List */}
            {!loading && !error && faqs.length > 0 && (
              <div className="space-y-4" data-aos="fade-up">
                {faqs.map((faq, index) => (
                  <div
                    key={faq.id}
                    className={`faq-item bg-white rounded-xl shadow-sm overflow-hidden transition-all ${
                      activeIndex === index ? 'shadow-card ring-1 ring-secondary/20' : ''
                    }`}
                  >
                    <button
                      onClick={() => toggleFAQ(index)}
                      className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1 pr-4">
                        {/* Category Badge */}
                        <span className="inline-block px-2 py-0.5 text-xs font-medium bg-secondary/10 text-secondary rounded-full mb-2">
                          {categoryLabels[faq.category] || faq.category}
                        </span>
                        <h3 className="font-semibold text-primary text-lg">
                          {faq.questionFr}
                        </h3>
                      </div>
                      <i
                        className={`bi bi-chevron-right text-secondary text-xl transition-transform duration-300 flex-shrink-0 ${
                          activeIndex === index ? 'rotate-90' : ''
                        }`}
                      ></i>
                    </button>
                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        activeIndex === index ? 'max-h-[500px] pb-6' : 'max-h-0'
                      }`}
                    >
                      <div className="px-6">
                        <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">
                          {faq.answerFr}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && faqs.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-xl" data-aos="fade-up">
                <i className="bi bi-question-circle text-4xl text-gray-300 mb-3"></i>
                <p className="text-gray-500">
                  {selectedCategory !== 'all'
                    ? 'Aucune question dans cette catégorie.'
                    : 'Aucune question fréquente disponible pour le moment.'}
                </p>
                {selectedCategory !== 'all' && (
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className="mt-4 text-secondary hover:underline"
                  >
                    Voir toutes les questions
                  </button>
                )}
              </div>
            )}

            {/* Contact CTA */}
            <div
              className="mt-12 text-center bg-secondary/10 rounded-xl p-8"
              data-aos="fade-up"
            >
              <h3 className="text-xl font-semibold text-primary mb-2">
                Vous n'avez pas trouvé votre réponse?
              </h3>
              <p className="text-gray-600 mb-4">
                N'hésitez pas à nous contacter pour plus d'informations.
              </p>
              <a
                href="/contact"
                className="btn-primary inline-flex items-center"
              >
                <i className="bi bi-envelope mr-2"></i>
                Nous Contacter
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default FAQPage;
