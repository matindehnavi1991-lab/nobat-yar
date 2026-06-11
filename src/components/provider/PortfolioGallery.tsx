'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { X, ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import type { PortfolioImage } from '@/types';

interface PortfolioGalleryProps {
  images: PortfolioImage[];
}

export default function PortfolioGallery({ images }: PortfolioGalleryProps) {
  const t = useTranslations('providers');
  const [lightbox, setLightbox] = useState<number | null>(null);

  if (!images || images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-muted-foreground gap-3">
        <ImageOff className="w-8 h-8 opacity-40" />
        <p className="text-sm">{t('noPortfolio')}</p>
      </div>
    );
  }

  const prev = () => setLightbox((i) => (i !== null ? (i - 1 + images.length) % images.length : null));
  const next = () => setLightbox((i) => (i !== null ? (i + 1) % images.length : null));

  return (
    <>
      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {images.map((img, i) => (
          <button
            key={i}
            onClick={() => setLightbox(i)}
            className="group relative aspect-square rounded-xl overflow-hidden glass border border-border/40 hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10"
          >
            <img
              src={img.url}
              alt={img.caption ?? `Portfolio ${i + 1}`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            {img.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white text-xs font-medium truncate">{img.caption}</p>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-2xl w-full glass rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[lightbox].url}
              alt={images[lightbox].caption ?? ''}
              className="w-full h-auto max-h-[70vh] object-contain"
            />
            {images[lightbox].caption && (
              <div className="p-3 text-sm text-center text-muted-foreground">
                {images[lightbox].caption}
              </div>
            )}
            {/* Controls */}
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-3 end-3 p-2 rounded-full glass hover:bg-white/20 transition-colors"
            >
              <X className="w-4 h-4 text-white" />
            </button>
            {images.length > 1 && (
              <>
                <button
                  onClick={prev}
                  className="absolute start-3 top-1/2 -translate-y-1/2 p-2 rounded-full glass hover:bg-white/20 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-white" />
                </button>
                <button
                  onClick={next}
                  className="absolute end-12 top-1/2 -translate-y-1/2 p-2 rounded-full glass hover:bg-white/20 transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-white" />
                </button>
              </>
            )}
            {/* Dots */}
            <div className="absolute bottom-12 inset-x-0 flex justify-center gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setLightbox(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === lightbox ? 'bg-white scale-125' : 'bg-white/40'}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
