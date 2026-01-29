import { SectionTitle } from '../common';
import { mockTestimonials } from '../../data/mockData';

const TestimonialsSection = () => {
  return (
    <section className="section">
      <div className="container mx-auto px-4">
        <SectionTitle
          title="Témoignages"
          subtitle="Découvrez ce que nos patients disent de nous"
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockTestimonials.slice(0, 6).map((testimonial, index) => (
            <div
              key={testimonial.id}
              className="testimonial-item"
              data-aos="fade-up"
              data-aos-delay={100 * (index + 1)}
            >
              <div className="flex items-center gap-4 mb-4">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="testimonial-img"
                  loading="lazy"
                />
                <div>
                  <h4 className="font-semibold text-primary">{testimonial.name}</h4>
                  <p className="text-sm text-gray-500">{testimonial.roleFr}</p>
                </div>
              </div>
              <div className="flex text-yellow-400 mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <i key={i} className="bi bi-star-fill"></i>
                ))}
              </div>
              <p className="text-gray-600 italic">
                <i className="bi bi-quote text-secondary/30 text-4xl"></i>
                {testimonial.contentFr}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
