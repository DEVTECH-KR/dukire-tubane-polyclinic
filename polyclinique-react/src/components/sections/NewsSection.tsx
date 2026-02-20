import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { newsService } from '../../services';
import { NewsArticle, NewsCategory } from '../../types';
import { truncateText } from '../../utils/textUtils';

const NewsSection = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const data = await newsService.getLatestArticles(3);
      setArticles(data || []);
    } catch (error) {
      console.error('Error loading articles:', error);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const categoryLabels: Record<NewsCategory, string> = {
    announcement: 'Annonce',
    event: 'Événement',
    health_tips: 'Conseils Santé',
    partnership: 'Partenariat',
    achievement: 'Réalisation',
    service: 'Service',
    community: 'Communauté',
    press: 'Presse',
  };

  const categoryColors: Record<NewsCategory, string> = {
    announcement: 'bg-blue-500',
    event: 'bg-purple-500',
    health_tips: 'bg-green-500',
    partnership: 'bg-secondary',
    achievement: 'bg-yellow-500',
    service: 'bg-indigo-500',
    community: 'bg-pink-500',
    press: 'bg-gray-500',
  };

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-secondary"></div>
          </div>
        </div>
      </section>
    );
  }

  if (articles.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12" data-aos="fade-up">
          <span className="text-secondary font-semibold text-sm uppercase tracking-wider">
            Actualités
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-primary mt-2 mb-4">
            Dernières nouvelles
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Restez informé des dernières actualités, événements et annonces de notre polyclinique.
          </p>
        </div>

        {/* Articles Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map((article, index) => (
            <article
              key={article.id}
              className="bg-white rounded-xl shadow-card overflow-hidden group hover:shadow-lg transition-all duration-300"
              data-aos="fade-up"
              data-aos-delay={100 * (index + 1)}
            >
              <Link to={`/news/${article.slug}`} className="block relative">
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={article.featuredImage}
                    alt={article.titleFr}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  
                  {/* Category Badge */}
                  <span className={`absolute top-4 left-4 ${categoryColors[article.category]} text-white text-xs font-semibold px-3 py-1 rounded-full`}>
                    {categoryLabels[article.category]}
                  </span>

                  {/* Date */}
                  {article.publishedAt && (
                    <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white text-sm">
                      <i className="bi bi-calendar3"></i>
                      <span>{formatDate(article.publishedAt)}</span>
                    </div>
                  )}
                </div>
              </Link>

              <div className="p-6">
                <Link to={`/news/${article.slug}`}>
                  <h3 className="text-xl font-semibold text-primary mb-3 line-clamp-2 group-hover:text-secondary transition-colors">
                    {article.titleFr}
                  </h3>
                </Link>
                <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                  {truncateText(article.contentFr, 150)}
                </p>

                {/* Author & Read Time */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    {article.author?.avatar ? (
                      <img
                        src={article.author.avatar}
                        alt={article.author.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center">
                        <i className="bi bi-person text-secondary text-sm"></i>
                      </div>
                    )}
                    <span className="text-sm text-gray-600">{article.author?.name || 'Équipe Polyclinique'}</span>
                  </div>
                  <span className="text-xs text-gray-500">
                    <i className="bi bi-clock mr-1"></i>
                    {article.readTimeMinutes} min
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-10" data-aos="fade-up">
          <Link to="/news" className="btn-primary">
            <i className="bi bi-newspaper mr-2"></i>
            Voir toutes les actualités
          </Link>
        </div>
      </div>
    </section>
  );
};

export default NewsSection;
