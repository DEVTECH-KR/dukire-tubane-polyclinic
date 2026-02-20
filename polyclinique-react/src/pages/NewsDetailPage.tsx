import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import AOS from 'aos';
import { newsService } from '../services';
import { NewsArticle, NewsCategory } from '../types';
import { sanitizeHtml } from '../utils/sanitize';

const NewsDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    if (slug) {
      loadArticle(slug);
    }
  }, [slug]);

  const loadArticle = async (articleSlug: string) => {
    setLoading(true);
    setNotFound(false);
    try {
      const data = await newsService.getArticleBySlug(articleSlug);
      if (data) {
        setArticle(data);
        // Load related articles
        try {
          const related = await newsService.getRelatedArticles(data.id, 3);
          setRelatedArticles(related || []);
        } catch {
          setRelatedArticles([]);
        }
      } else {
        setNotFound(true);
      }
    } catch (error) {
      console.error('Error loading article:', error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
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

  const categoryIcons: Record<NewsCategory, string> = {
    announcement: 'bi-megaphone',
    event: 'bi-calendar-event',
    health_tips: 'bi-heart-pulse',
    partnership: 'bi-handshake',
    achievement: 'bi-trophy',
    service: 'bi-gear',
    community: 'bi-people',
    press: 'bi-newspaper',
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
      </div>
    );
  }

  if (notFound || !article) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center px-4">
          <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
            <i className="bi bi-newspaper text-4xl text-gray-400"></i>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Article non trouvé</h1>
          <p className="text-gray-600 mb-6">
            L'article que vous recherchez n'existe pas ou a été supprimé.
          </p>
          <Link
            to="/news"
            className="inline-flex items-center gap-2 bg-secondary text-white px-6 py-3 rounded-lg hover:bg-secondary-dark transition-colors"
          >
            <i className="bi bi-arrow-left"></i>
            Retour aux actualités
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Hero Banner */}
      <section className="relative h-[400px] md:h-[500px] mt-20">
        <div className="absolute inset-0">
          <img
            src={article.featuredImage}
            alt={article.titleFr}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/50 to-transparent"></div>
        </div>
        <div className="container mx-auto px-4 h-full flex items-end pb-12 relative z-10">
          <div className="max-w-3xl" data-aos="fade-up">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-secondary text-white text-sm px-3 py-1 rounded-full">
                <i className={`bi ${categoryIcons[article.category]} mr-2`}></i>
                {categoryLabels[article.category]}
              </span>
              {article.featured && (
                <span className="bg-yellow-500 text-white text-sm px-3 py-1 rounded-full">
                  <i className="bi bi-star-fill mr-1"></i>
                  À la une
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              {article.titleFr}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-white/80 text-sm">
              {article.author?.avatar && (
                <img
                  src={article.author.avatar}
                  alt={article.author.name}
                  className="w-10 h-10 rounded-full border-2 border-white/30"
                />
              )}
              {article.author?.name && (
                <>
                  <span>{article.author.name}</span>
                  <span>•</span>
                </>
              )}
              {article.publishedAt && (
                <span>
                  <i className="bi bi-calendar3 mr-1"></i>
                  {formatDate(article.publishedAt)}
                </span>
              )}
              <span>•</span>
              <span>
                <i className="bi bi-clock mr-1"></i>
                {article.readTimeMinutes} min de lecture
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="bg-gray-50 py-3 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-secondary">Accueil</Link>
            <i className="bi bi-chevron-right text-xs"></i>
            <Link to="/news" className="hover:text-secondary">Actualités</Link>
            <i className="bi bi-chevron-right text-xs"></i>
            <span className="text-gray-400 truncate max-w-[200px]">{article.titleFr}</span>
          </nav>
        </div>
      </div>

      {/* Article Content */}
      <section className="section">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Main Content */}
            <article className="lg:w-2/3" data-aos="fade-up">
              <div className="bg-white rounded-xl shadow-card p-6 md:p-10">
                {/* Content - Render HTML safely */}
                <div 
                  className="prose prose-lg max-w-none dark:prose-invert
                    prose-headings:text-primary prose-headings:font-semibold
                    prose-p:text-gray-600 prose-p:leading-relaxed
                    prose-a:text-secondary prose-a:hover:text-secondary-dark
                    prose-strong:text-primary
                    prose-ul:text-gray-600 prose-ol:text-gray-600
                    prose-li:marker:text-secondary"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.contentFr) }}
                />

                {/* Tags */}
                <div className="mt-10 pt-6 border-t border-gray-200">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-gray-600 font-medium">Tags:</span>
                    {article.tags.map((tag) => (
                      <Link
                        key={tag}
                        to={`/news?tag=${tag}`}
                        className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Share */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex items-center gap-4">
                    <span className="text-gray-600 font-medium">Partager:</span>
                    <div className="flex gap-2">
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
                      >
                        <i className="bi bi-facebook"></i>
                      </a>
                      <a
                        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(article.titleFr)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-sky-500 text-white rounded-full flex items-center justify-center hover:bg-sky-600 transition-colors"
                      >
                        <i className="bi bi-twitter-x"></i>
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(article.titleFr + ' ' + window.location.href)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center hover:bg-green-600 transition-colors"
                      >
                        <i className="bi bi-whatsapp"></i>
                      </a>
                      <button
                        onClick={() => navigator.clipboard.writeText(window.location.href)}
                        className="w-10 h-10 bg-gray-500 text-white rounded-full flex items-center justify-center hover:bg-gray-600 transition-colors"
                        title="Copier le lien"
                      >
                        <i className="bi bi-link-45deg"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Author Box */}
              {article.author && (
                <div className="bg-white rounded-xl shadow-card p-6 mt-8" data-aos="fade-up">
                  <div className="flex items-start gap-4">
                    {article.author.avatar ? (
                      <img
                        src={article.author.avatar}
                        alt={article.author.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center">
                        <i className="bi bi-person text-2xl text-secondary"></i>
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold text-primary text-lg">{article.author.name}</h4>
                      {article.author.role && (
                        <p className="text-secondary text-sm mb-2">{article.author.role}</p>
                      )}
                      <p className="text-gray-600 text-sm">
                        Membre de l'équipe de la Polyclinique Dukire Tubane.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </article>

            {/* Sidebar */}
            <aside className="lg:w-1/3" data-aos="fade-left">
              {/* Related Articles */}
              {relatedArticles.length > 0 && (
                <div className="bg-white rounded-xl shadow-card p-6 sticky top-24">
                  <h3 className="font-semibold text-primary text-lg mb-4">
                    <i className="bi bi-newspaper mr-2"></i>
                    Articles similaires
                  </h3>
                  <div className="space-y-4">
                    {relatedArticles.map((related) => (
                      <Link
                        key={related.id}
                        to={`/news/${related.slug}`}
                        className="flex gap-3 group"
                      >
                        <img
                          src={related.featuredImage}
                          alt={related.titleFr}
                          className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                          loading="lazy"
                        />
                        <div>
                          <h4 className="font-medium text-primary text-sm line-clamp-2 group-hover:text-secondary transition-colors">
                            {related.titleFr}
                          </h4>
                          {related.publishedAt && (
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDate(related.publishedAt)}
                            </p>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                  <Link
                    to="/news"
                    className="block text-center mt-6 text-secondary font-medium hover:text-secondary-dark"
                  >
                    Voir toutes les actualités
                    <i className="bi bi-arrow-right ml-2"></i>
                  </Link>
                </div>
              )}

              {/* CTA Box */}
              <div className="bg-secondary/10 rounded-xl p-6 mt-6">
                <h3 className="font-semibold text-primary text-lg mb-2">
                  Besoin de plus d'informations?
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  Contactez-nous pour toute question concernant nos services.
                </p>
                <Link to="/contact" className="btn-secondary w-full text-center">
                  <i className="bi bi-envelope mr-2"></i>
                  Nous contacter
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Back to News */}
      <div className="container mx-auto px-4 pb-12">
        <Link
          to="/news"
          className="inline-flex items-center text-secondary hover:text-secondary-dark font-medium"
        >
          <i className="bi bi-arrow-left mr-2"></i>
          Retour aux actualités
        </Link>
      </div>
    </>
  );
};

export default NewsDetailPage;
