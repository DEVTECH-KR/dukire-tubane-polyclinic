import { useState, useEffect, useCallback } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { testimonialService, TestimonialPublicStats } from '../services';
import { Testimonial } from '../types';

/**
 * Testimonials Page
 * Displays all active testimonials from the backend
 * with statistics and professional layout
 */

const TestimonialsPage = () => {
  // State
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [stats, setStats] = useState<TestimonialPublicStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize AOS
  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  // Fetch testimonials
  const fetchTestimonials = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [testimonialsData, statsData] = await Promise.all([
        testimonialService.getAll(),
        testimonialService.getStats(),
      ]);
      
      // Sort by order then by rating (highest first)
      const sortedData = [...testimonialsData].sort((a, b) => {
        if ((a.order ?? 0) !== (b.order ?? 0)) {
          return (a.order ?? 0) - (b.order ?? 0);
        }
        return b.rating - a.rating;
      });
      
      setTestimonials(sortedData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to fetch testimonials:', err);
      setError('Impossible de charger les témoignages.');
      setTestimonials([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTestimonials();
  }, [fetchTestimonials]);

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

      {/* Statistics Section */}
      {stats && !loading && (
        <section className="py-8 bg-gradient-to-r from-secondary/5 to-primary/5">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-3xl mx-auto" data-aos="fade-up">
              <div className="text-center p-4 sm:p-0">
                <div className="text-3xl sm:text-4xl font-bold text-primary mb-1">{stats.total}</div>
                <div className="text-gray-600 text-sm">Témoignages</div>
              </div>
              <div className="text-center p-4 sm:p-0 border-y sm:border-y-0 sm:border-x border-gray-200">
                <div className="text-3xl sm:text-4xl font-bold text-secondary mb-1 flex items-center justify-center gap-2">
                  {stats.averageRating.toFixed(1)}
                  <i className="bi bi-star-fill text-yellow-400 text-xl sm:text-2xl" aria-hidden="true"></i>
                </div>
                <div className="text-gray-600 text-sm">Note moyenne</div>
              </div>
              <div className="text-center p-4 sm:p-0">
                <div className="text-3xl sm:text-4xl font-bold text-green-600 mb-1">{stats.fiveStarCount}</div>
                <div className="text-gray-600 text-sm">Avis 5 étoiles</div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container mx-auto px-4">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="text-center py-20">
              <i className="bi bi-exclamation-circle text-4xl text-red-500 mb-4"></i>
              <p className="text-gray-600 mb-4">{error}</p>
              <button
                onClick={fetchTestimonials}
                className="px-6 py-2 bg-secondary text-white rounded-full hover:bg-secondary/90 transition-colors"
              >
                Réessayer
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && testimonials.length === 0 && (
            <div className="text-center py-20" data-aos="fade-up">
              <i className="bi bi-chat-quote text-5xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">Aucun témoignage disponible pour le moment.</p>
            </div>
          )}

          {/* Testimonials Grid */}
          {!loading && !error && testimonials.length > 0 && (
            <div className="grid md:grid-cols-2 gap-8">
              {testimonials.map((testimonial, index) => (
                <div
                  key={testimonial.id}
                  className="testimonial-item bg-white rounded-xl shadow-card p-8 hover:shadow-lg transition-shadow"
                  data-aos="fade-up"
                  data-aos-delay={100 * ((index % 4) + 1)}
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-secondary/20 flex-shrink-0 bg-gray-100">
                      {testimonial.image ? (
                        <img
                          src={testimonial.image}
                          alt={testimonial.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-secondary/10 text-secondary text-2xl font-bold">
                          {testimonial.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="text-xl font-semibold text-primary">{testimonial.name}</h4>
                      <p className="text-gray-500">{testimonial.roleFr || testimonial.role}</p>
                      {testimonial.date && (
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(testimonial.date).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    {renderStars(testimonial.rating)}
                  </div>
                  
                  <p className="text-gray-600 italic relative pl-8 leading-relaxed">
                    <i className="bi bi-quote absolute left-0 top-0 text-secondary/30 text-3xl"></i>
                    {testimonial.contentFr || testimonial.content}
                    <i className="bi bi-quote text-secondary/30 text-xl ml-1 inline-block rotate-180"></i>
                  </p>

                  {/* Featured badge */}
                  {testimonial.isFeatured && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        <i className="bi bi-star-fill mr-1"></i>
                        Témoignage mis en avant
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Results count */}
          {!loading && !error && testimonials.length > 0 && (
            <div className="text-center mt-10 text-gray-500" data-aos="fade-up">
              {testimonials.length} témoignage{testimonials.length > 1 ? 's' : ''} de nos patients
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      {!loading && !error && testimonials.length > 0 && (
        <section className="py-16 bg-gradient-to-r from-primary to-secondary text-white">
          <div className="container mx-auto px-4 text-center" data-aos="fade-up">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              Rejoignez nos patients satisfaits
            </h3>
            <p className="text-white/80 mb-8 max-w-2xl mx-auto">
              Prenez rendez-vous dès aujourd'hui et découvrez pourquoi nos patients nous font confiance pour leurs soins de santé.
            </p>
            <a
              href="/rendez-vous"
              className="inline-flex items-center px-8 py-3 bg-white text-primary rounded-full font-semibold hover:bg-gray-100 transition-colors"
            >
              <i className="bi bi-calendar-check mr-2"></i>
              Prendre rendez-vous
            </a>
          </div>
        </section>
      )}
    </>
  );
};

export default TestimonialsPage;
