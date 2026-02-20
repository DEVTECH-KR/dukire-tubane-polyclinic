import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SectionTitle } from '../common';
import { testimonialService } from '../../services';
import { Testimonial } from '../../types';

/**
 * Testimonials Section
 * Displays featured testimonials on the homepage
 * Fetches only testimonials marked as featured from the backend
 */

const TestimonialsSection = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchFeaturedTestimonials = async () => {
      try {
        // Fetch featured testimonials (limited to 6 for homepage display)
        const data = await testimonialService.getFeatured(6);
        setTestimonials(data);
        setError(false);
      } catch (err) {
        console.error('Failed to fetch featured testimonials:', err);
        setError(true);
        setTestimonials([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedTestimonials();
  }, []);

  /**
   * Render star rating
   */
  const renderStars = (rating: number) => (
    <div className="flex text-yellow-400 gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <i
          key={star}
          className={`bi ${star <= rating ? 'bi-star-fill' : 'bi-star'}`}
        ></i>
      ))}
    </div>
  );

  // Don't render section if loading, error, or no testimonials
  if (loading) {
    return (
      <section className="section">
        <div className="container mx-auto px-4">
          <SectionTitle
            title="Témoignages"
            subtitle="Découvrez ce que nos patients disent de nous"
          />
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-secondary"></div>
          </div>
        </div>
      </section>
    );
  }

  // Don't show section if there's an error or no featured testimonials
  if (error || testimonials.length === 0) {
    return null;
  }

  return (
    <section className="section">
      <div className="container mx-auto px-4">
        <SectionTitle
          title="Témoignages"
          subtitle="Découvrez ce que nos patients disent de nous"
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.id}
              className="testimonial-item bg-white rounded-xl shadow-card p-6 hover:shadow-lg transition-shadow"
              data-aos="fade-up"
              data-aos-delay={100 * ((index % 3) + 1)}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-3 border-secondary/20 flex-shrink-0 bg-gray-100">
                  {testimonial.image ? (
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary/10 text-secondary text-xl font-bold">
                      {testimonial.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-primary">{testimonial.name}</h4>
                  <p className="text-sm text-gray-500">{testimonial.roleFr || testimonial.role}</p>
                </div>
              </div>
              
              <div className="mb-3">
                {renderStars(testimonial.rating)}
              </div>
              
              <p className="text-gray-600 italic text-sm leading-relaxed line-clamp-4">
                <i className="bi bi-quote text-secondary/30 text-3xl mr-1"></i>
                {testimonial.contentFr || testimonial.content}
              </p>
            </div>
          ))}
        </div>

        {/* View All Link */}
        <div className="text-center mt-10" data-aos="fade-up">
          <Link
            to="/testimonials"
            className="inline-flex items-center px-6 py-3 bg-secondary text-white rounded-full font-medium hover:bg-secondary/90 transition-colors"
          >
            Voir tous les témoignages
            <i className="bi bi-arrow-right ml-2"></i>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
