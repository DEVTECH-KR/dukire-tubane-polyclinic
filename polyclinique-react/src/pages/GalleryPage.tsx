import { useState, useEffect, useCallback } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { galleryService, GalleryCategoryCount } from '../services';
import { GalleryItem, GalleryCategory } from '../types';

/**
 * Gallery Page
 * Displays all active gallery images from the backend
 * with category filtering and lightbox functionality
 */

const categoryLabels: Record<GalleryCategory, string> = {
  facilities: 'Installations',
  staff: 'Personnel',
  equipment: 'Équipements',
  events: 'Événements',
  patients: 'Patients',
};

const GalleryPage = () => {
  // State
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<GalleryCategoryCount[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory | 'all'>('all');
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize AOS
  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await galleryService.getCategories();
        setCategories(data);
      } catch (err) {
        console.error('Failed to fetch gallery categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch gallery items when category changes
  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const category = selectedCategory === 'all' ? undefined : selectedCategory;
      const data = await galleryService.getAll(category);
      // Sort by order
      const sortedData = [...data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setItems(sortedData);
    } catch (err) {
      console.error('Failed to fetch gallery items:', err);
      setError('Impossible de charger les images de la galerie.');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Calculate total count from categories (ensure count is parsed as number)
  const totalCount = categories.reduce((sum, cat) => sum + (parseInt(String(cat.count), 10) || 0), 0);

  // Handle category filter change
  const handleCategoryChange = (category: GalleryCategory | 'all') => {
    setSelectedCategory(category);
  };

  // Handle image click for lightbox
  const handleImageClick = (item: GalleryItem) => {
    setSelectedImage(item);
  };

  // Close lightbox
  const closeLightbox = () => {
    setSelectedImage(null);
  };

  // Navigate to previous/next image in lightbox
  const navigateLightbox = (direction: 'prev' | 'next') => {
    if (!selectedImage) return;
    const currentIndex = items.findIndex(item => item.id === selectedImage.id);
    let newIndex: number;
    
    if (direction === 'prev') {
      newIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
    } else {
      newIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
    }
    
    setSelectedImage(items[newIndex]);
  };

  // Handle keyboard navigation in lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedImage) return;
      
      switch (e.key) {
        case 'Escape':
          closeLightbox();
          break;
        case 'ArrowLeft':
          navigateLightbox('prev');
          break;
        case 'ArrowRight':
          navigateLightbox('next');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage, items]);

  const breadcrumbs = [
    { label: 'Accueil', path: '/' },
    { label: 'Galerie' },
  ];

  return (
    <>
      <PageTitle
        title="Galerie"
        description="Découvrez nos installations modernes et notre équipe dévouée en images."
        breadcrumbs={breadcrumbs}
      />

      <section className="section">
        <div className="container mx-auto px-4">
          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-3 mb-10" data-aos="fade-up">
            <button
              onClick={() => handleCategoryChange('all')}
              className={`px-5 py-2 rounded-full font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-secondary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Tout ({totalCount})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.category}
                onClick={() => handleCategoryChange(cat.category)}
                className={`px-5 py-2 rounded-full font-medium transition-colors ${
                  selectedCategory === cat.category
                    ? 'bg-secondary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {categoryLabels[cat.category] || cat.category} ({cat.count})
              </button>
            ))}
          </div>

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
              <p className="text-gray-600">{error}</p>
              <button
                onClick={fetchItems}
                className="mt-4 px-6 py-2 bg-secondary text-white rounded-full hover:bg-secondary/90 transition-colors"
              >
                Réessayer
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && items.length === 0 && (
            <div className="text-center py-20" data-aos="fade-up">
              <i className="bi bi-images text-5xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">
                {selectedCategory === 'all'
                  ? 'Aucune image disponible pour le moment.'
                  : `Aucune image dans la catégorie "${categoryLabels[selectedCategory]}".`}
              </p>
              {selectedCategory !== 'all' && (
                <button
                  onClick={() => handleCategoryChange('all')}
                  className="mt-4 px-6 py-2 bg-secondary text-white rounded-full hover:bg-secondary/90 transition-colors"
                >
                  Voir toutes les images
                </button>
              )}
            </div>
          )}

          {/* Gallery Grid */}
          {!loading && !error && items.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="gallery-card relative rounded-xl overflow-hidden group cursor-pointer shadow-md hover:shadow-xl transition-shadow"
                  data-aos="fade-up"
                  data-aos-delay={50 * ((index % 8) + 1)}
                  onClick={() => handleImageClick(item)}
                >
                  <div className="aspect-square bg-gray-200">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.titleFr || item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <i className="bi bi-image text-4xl"></i>
                      </div>
                    )}
                  </div>
                  <div className="gallery-overlay absolute inset-0 bg-primary/80 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4">
                    <h4 className="font-semibold text-center mb-2">{item.titleFr || item.title}</h4>
                    {item.descriptionFr && (
                      <p className="text-sm text-center text-white/80 line-clamp-2">{item.descriptionFr}</p>
                    )}
                    <div className="flex gap-3 mt-4">
                      <span className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors">
                        <i className="bi bi-eye"></i>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Results count */}
          {!loading && !error && items.length > 0 && (
            <div className="text-center mt-8 text-gray-500" data-aos="fade-up">
              {items.length} image{items.length > 1 ? 's' : ''} affichée{items.length > 1 ? 's' : ''}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            className="absolute top-4 right-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
            onClick={closeLightbox}
            aria-label="Fermer"
          >
            <i className="bi bi-x-lg text-2xl"></i>
          </button>

          {/* Navigation buttons */}
          {items.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
                onClick={(e) => { e.stopPropagation(); navigateLightbox('prev'); }}
                aria-label="Image précédente"
              >
                <i className="bi bi-chevron-left text-2xl"></i>
              </button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
                onClick={(e) => { e.stopPropagation(); navigateLightbox('next'); }}
                aria-label="Image suivante"
              >
                <i className="bi bi-chevron-right text-2xl"></i>
              </button>
            </>
          )}

          {/* Image container */}
          <div
            className="max-w-[90vw] max-h-[85vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage.image}
              alt={selectedImage.titleFr || selectedImage.title}
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl"
            />
            {/* Image info */}
            <div className="mt-4 text-center text-white">
              <h3 className="text-xl font-semibold">{selectedImage.titleFr || selectedImage.title}</h3>
              {selectedImage.descriptionFr && (
                <p className="text-white/70 mt-2 max-w-lg">{selectedImage.descriptionFr}</p>
              )}
              <p className="text-white/50 text-sm mt-2">
                {categoryLabels[selectedImage.category] || selectedImage.category}
              </p>
            </div>
          </div>

          {/* Image counter */}
          {items.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
              {items.findIndex(item => item.id === selectedImage.id) + 1} / {items.length}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default GalleryPage;
