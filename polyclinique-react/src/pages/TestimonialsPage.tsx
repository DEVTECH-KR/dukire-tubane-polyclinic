import { useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { mockTestimonials } from '../data/mockData';

const TestimonialsPage = () => {
  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Témoignages' },
  ];

  return (
    <>
      <PageTitle
        title="Témoignages"
        description="Découvrez ce que nos patients disent de leur expérience à la Polyclinique Dukire Tubane."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            {mockTestimonials.map((testimonial, index) => (
              <div
                key={testimonial.id}
                className="testimonial-item bg-white rounded-xl shadow-card p-8"
                data-aos="fade-up"
                data-aos-delay={100 * ((index % 4) + 1)}
              >
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-20 h-20 rounded-full object-cover border-4 border-secondary/20"
                    loading="lazy"
                  />
                  <div>
                    <h4 className="text-xl font-semibold text-primary">{testimonial.name}</h4>
                    <p className="text-gray-500">{testimonial.roleFr}</p>
                  </div>
                </div>
                <div className="flex text-yellow-400 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <i key={i} className="bi bi-star-fill"></i>
                  ))}
                </div>
                <p className="text-gray-600 italic relative pl-8">
                  <i className="bi bi-quote absolute left-0 top-0 text-secondary/30 text-3xl"></i>
                  {testimonial.contentFr}
                  <i className="bi bi-quote text-secondary/30 text-xl ml-1 inline-block rotate-180"></i>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default TestimonialsPage;
