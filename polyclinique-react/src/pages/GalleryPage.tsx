import { useState, useEffect } from 'react';
import AOS from 'aos';
import { PageTitle } from '../components/common';
import { mockGalleryItems } from '../data/mockData';
import { GalleryCategory } from '../types';

const GalleryPage = () => {
  const [filter, setFilter] = useState<GalleryCategory | 'all'>('all');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    AOS.init({ duration: 600, easing: 'ease-in-out', once: true });
  }, []);

  const filters = [
    { value: 'all' as const, label: 'Tout' },
    { value: 'facilities' as GalleryCategory, label: 'Installations' },
    { value: 'staff' as GalleryCategory, label: 'Personnel' },
    { value: 'equipment' as GalleryCategory, label: 'Équipement' },
  ];

  const filteredItems =
    filter === 'all'
      ? mockGalleryItems
      : mockGalleryItems.filter((item) => item.category === filter);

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
          {/* Filters */}
          <div className="flex flex-wrap justify-center gap-3 mb-10" data-aos="fade-up">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-5 py-2 rounded-full font-medium transition-colors ${
                  filter === f.value
                    ? 'bg-secondary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredItems.map((item, index) => (
              <div
                key={item.id}
                className="gallery-card relative rounded-xl overflow-hidden group cursor-pointer"
                data-aos="fade-up"
                data-aos-delay={50 * ((index % 8) + 1)}
                onClick={() => setSelectedImage(item.image)}
              >
                <div className="aspect-square">
                  <img
                    src={item.image}
                    alt={item.titleFr}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                <div className="gallery-overlay absolute inset-0 bg-primary/80 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4">
                  <h4 className="font-semibold text-center mb-2">{item.titleFr}</h4>
                  {item.descriptionFr && (
                    <p className="text-sm text-center text-white/80">{item.descriptionFr}</p>
                  )}
                  <div className="flex gap-3 mt-4">
                    <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors">
                      <i className="bi bi-eye"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            className="absolute top-4 right-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            onClick={() => setSelectedImage(null)}
          >
            <i className="bi bi-x-lg text-2xl"></i>
          </button>
          <img
            src={selectedImage}
            alt="Gallery"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};

export default GalleryPage;
