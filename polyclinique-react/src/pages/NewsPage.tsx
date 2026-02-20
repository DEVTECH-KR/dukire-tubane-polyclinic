import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { newsService } from '../services';
import { NewsArticle, NewsCategory, CategoryCount } from '../types';
import { truncateText } from '../utils/textUtils';

const NewsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [totalArticles, setTotalArticles] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;

  // Get filter values from URL params
  const selectedCategory = searchParams.get('category') as NewsCategory | null;
  const selectedTag = searchParams.get('tag');

  // Load articles with current filters
  const loadArticles = useCallback(async (category: NewsCategory | null, tag: string | null, page: number) => {
    setLoading(true);
    try {
      const response = await newsService.getArticles({
        category: category || undefined,
        tags: tag ? [tag] : undefined,
        page,
        pageSize,
      });
      
      setArticles(response.articles || []);
      setTotalArticles(response.total || 0);
    } catch (error) {
      console.error('Error loading articles:', error);
      setArticles([]);
      setTotalArticles(0);
    } finally {
      setLoading(false);
    }
  }, [pageSize]);

  // Initial setup
  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
    loadCategories();
    loadTags();
  }, []);

  // Load articles when filters or page change
  useEffect(() => {
    loadArticles(selectedCategory, selectedTag, currentPage);
  }, [selectedCategory, selectedTag, currentPage, loadArticles]);

  const loadCategories = async () => {
    try {
      const data = await newsService.getCategoryCounts();
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
      setCategories([]);
    }
  };

  const loadTags = async () => {
    try {
      const data = await newsService.getAllTags();
      setTags(data || []);
    } catch (error) {
      console.error('Error loading tags:', error);
      setTags([]);
    }
  };

  const handleCategoryFilter = (category: NewsCategory | null) => {
    const params = new URLSearchParams(searchParams);
    if (category) {
      params.set('category', category);
    } else {
      params.delete('category');
    }
    params.delete('tag');
    setSearchParams(params);
    setCurrentPage(1);
  };

  const handleTagFilter = (tag: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (tag) {
      params.set('tag', tag);
    } else {
      params.delete('tag');
    }
    params.delete('category');
    setSearchParams(params);
    setCurrentPage(1);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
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

  const categoryLabels: Record<NewsCategory, string> = {
    announcement: 'Annonces',
    event: 'Événements',
    health_tips: 'Conseils Santé',
    partnership: 'Partenariats',
    achievement: 'Réalisations',
    service: 'Services',
    community: 'Communauté',
    press: 'Presse',
  };

  // Helper to get category label with fallback
  const getCategoryLabel = (category: NewsCategory): string => {
    const cat = categories.find(c => c.category === category);
    return cat?.labelFr || categoryLabels[category] || category;
  };

  const totalPages = Math.ceil(totalArticles / pageSize);

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Actualités' },
  ];

  return (
    <>
      <PageTitle
        title="Actualités & Annonces"
        description="Restez informé des dernières nouvelles, événements et annonces de la Polyclinique Dukire Tubane."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <aside className="lg:w-1/4" data-aos="fade-right">
              {/* Categories */}
              <div className="bg-white rounded-xl shadow-card p-6 mb-6">
                <h3 className="font-semibold text-primary text-lg mb-4">
                  <i className="bi bi-folder mr-2"></i>
                  Catégories
                </h3>
                <ul className="space-y-2">
                  <li>
                    <button
                      onClick={() => handleCategoryFilter(null)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        !selectedCategory
                          ? 'bg-secondary text-white'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      Toutes les actualités
                    </button>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat.category}>
                      <button
                        onClick={() => handleCategoryFilter(cat.category)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between ${
                          selectedCategory === cat.category
                            ? 'bg-secondary text-white'
                            : 'hover:bg-gray-100 text-gray-700'
                        }`}
                      >
                        <span>
                          <i className={`bi ${categoryIcons[cat.category]} mr-2`}></i>
                          {cat.labelFr || categoryLabels[cat.category] || cat.category}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          selectedCategory === cat.category
                            ? 'bg-white/20'
                            : 'bg-gray-200'
                        }`}>
                          {cat.count}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tags */}
              <div className="bg-white rounded-xl shadow-card p-6">
                <h3 className="font-semibold text-primary text-lg mb-4">
                  <i className="bi bi-tags mr-2"></i>
                  Tags populaires
                </h3>
                <div className="flex flex-wrap gap-2">
                  {tags.slice(0, 15).map((tag) => (
                    <button
                      key={tag}
                      onClick={() => handleTagFilter(selectedTag === tag ? null : tag)}
                      className={`text-sm px-3 py-1 rounded-full transition-colors ${
                        selectedTag === tag
                          ? 'bg-secondary text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <main className="lg:w-3/4">
              {/* Active Filters */}
              {(selectedCategory || selectedTag) && (
                <div className="mb-6 flex items-center gap-2 flex-wrap" data-aos="fade-up">
                  <span className="text-gray-600">Filtres actifs:</span>
                  {selectedCategory && (
                    <span className="bg-secondary/10 text-secondary px-3 py-1 rounded-full text-sm flex items-center gap-2">
                      {getCategoryLabel(selectedCategory)}
                      <button
                        onClick={() => handleCategoryFilter(null)}
                        className="hover:text-secondary-dark"
                      >
                        <i className="bi bi-x"></i>
                      </button>
                    </span>
                  )}
                  {selectedTag && (
                    <span className="bg-secondary/10 text-secondary px-3 py-1 rounded-full text-sm flex items-center gap-2">
                      #{selectedTag}
                      <button
                        onClick={() => handleTagFilter(null)}
                        className="hover:text-secondary-dark"
                      >
                        <i className="bi bi-x"></i>
                      </button>
                    </span>
                  )}
                </div>
              )}

              {/* Articles Grid */}
              {loading ? (
                <div className="flex justify-center items-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
                </div>
              ) : (
                <>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {articles.map((article, index) => (
                      <article
                        key={article.id}
                        className="bg-white rounded-xl shadow-card overflow-hidden hover:shadow-lg transition-shadow group"
                        data-aos="fade-up"
                        data-aos-delay={50 * ((index % 6) + 1)}
                      >
                        <Link to={`/news/${article.slug}`} className="block">
                          <div className="relative aspect-video overflow-hidden">
                            <img
                              src={article.featuredImage}
                              alt={article.titleFr}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                            <div className="absolute top-3 left-3">
                              <span className="bg-secondary text-white text-xs px-2 py-1 rounded-full">
                                <i className={`bi ${categoryIcons[article.category]} mr-1`}></i>
                                {getCategoryLabel(article.category)}
                              </span>
                            </div>
                            {article.featured && (
                              <div className="absolute top-3 right-3">
                                <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">
                                  <i className="bi bi-star-fill mr-1"></i>
                                  À la une
                                </span>
                              </div>
                            )}
                          </div>
                        </Link>
                        <div className="p-5">
                          <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                            {article.publishedAt && (
                              <span>
                                <i className="bi bi-calendar3 mr-1"></i>
                                {formatDate(article.publishedAt)}
                              </span>
                            )}
                            <span>
                              <i className="bi bi-clock mr-1"></i>
                              {article.readTimeMinutes} min
                            </span>
                          </div>
                          <Link to={`/news/${article.slug}`}>
                            <h3 className="font-semibold text-primary text-lg mb-2 line-clamp-2 group-hover:text-secondary transition-colors">
                              {article.titleFr}
                            </h3>
                          </Link>
                          <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                            {truncateText(article.contentFr, 150)}
                          </p>
                          <Link
                            to={`/news/${article.slug}`}
                            className="text-secondary font-medium text-sm hover:text-secondary-dark inline-flex items-center"
                          >
                            Lire la suite
                            <i className="bi bi-arrow-right ml-2"></i>
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Empty State */}
                  {articles.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-xl">
                      <i className="bi bi-newspaper text-5xl text-gray-300 mb-4 block"></i>
                      <h3 className="text-xl font-semibold text-gray-600 mb-2">
                        Aucune actualité trouvée
                      </h3>
                      <p className="text-gray-500">
                        Essayez de modifier vos filtres ou revenez plus tard.
                      </p>
                    </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex justify-center items-center gap-2 mt-10">
                      <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <i className="bi bi-chevron-left"></i>
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                            currentPage === page
                              ? 'bg-secondary text-white'
                              : 'border border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <i className="bi bi-chevron-right"></i>
                      </button>
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default NewsPage;
