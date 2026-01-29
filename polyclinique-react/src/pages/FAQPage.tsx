import { useState, useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { mockFAQs } from '../data/mockData';

const FAQPage = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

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
            <div className="space-y-4" data-aos="fade-up">
              {mockFAQs.map((faq, index) => (
                <div
                  key={faq.id}
                  className={`faq-item bg-white rounded-xl shadow-sm overflow-hidden transition-all ${
                    activeIndex === index ? 'shadow-card' : ''
                  }`}
                >
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="font-semibold text-primary text-lg pr-4">
                      {faq.questionFr}
                    </h3>
                    <i
                      className={`bi bi-chevron-right text-secondary transition-transform duration-300 ${
                        activeIndex === index ? 'rotate-90' : ''
                      }`}
                    ></i>
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      activeIndex === index ? 'max-h-96 pb-6' : 'max-h-0'
                    }`}
                  >
                    <p className="text-gray-600 px-6">{faq.answerFr}</p>
                  </div>
                </div>
              ))}
            </div>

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
