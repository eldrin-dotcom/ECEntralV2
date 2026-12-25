import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { FeatureItem } from '../types';
import { LandscapeThumbnail } from './LandscapeThumbnail';

interface FeaturesProps {
  features: FeatureItem[];
  onSelectFeature?: (feature: FeatureItem) => void;
}

export const Features: React.FC<FeaturesProps> = ({
  features,
  onSelectFeature,
}) => {
  const [startIndex, setStartIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 1024
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const visibleCount = 4;
  const canSlide = features.length > visibleCount;

  // Desktop carousel rotation
  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + features.length) % features.length);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % features.length);
  };

  // 4 items on desktop carousel
  const visibleFeatures = Array.from({ length: Math.min(features.length, visibleCount) }).map(
    (_, i) => features[(startIndex + i) % features.length]
  );

  // In mobile vertical scrolling mode, display all features in the responsive 2-column grid.
  // On desktop, display the 4 carousel items.
  const displayFeatures = isMobile ? features : visibleFeatures;

  if (features.length === 0) {
    return (
      <section className="features-module" aria-label="Features">
        <div className="section-header">
          <h2 className="section-title">FEATURES</h2>
        </div>
        <div
          className="glass-card"
          style={{
            padding: '1.5rem 1.75rem',
            borderRadius: '22px',
            textAlign: 'center',
            color: 'var(--text-dim)',
            fontSize: '0.9rem',
          }}
        >
          No featured highlights published yet. Official JIECEP PUP-MC Facebook and Instagram posts will appear here once added.
        </div>
      </section>
    );
  }

  return (
    <section className="features-module" aria-label="Features">
      <div className="section-header">
        <h2 className="section-title">FEATURES</h2>
      </div>

      <div className="features-carousel-container">
        {/* Left Arrow Button (Desktop Only) */}
        <button
          type="button"
          className="carousel-side-nav-btn left-arrow desktop-only"
          onClick={handlePrev}
          title="Previous Features"
          aria-label="Previous Features"
          disabled={!canSlide}
        >
          <ChevronLeft size={34} strokeWidth={1.5} />
        </button>

        {/* Feature Cards Grid (4 columns on PC, 2-column vertical flow on Mobile) */}
        <div className="features-grid">
          {displayFeatures.map((item) => {
            const isFB = item.platform === 'facebook' || item.originalUrl?.includes('facebook');
            const isIG = item.platform === 'instagram' || item.originalUrl?.includes('instagram');
            const title = item.displayTitle || item.title;
            const caption = item.caption || item.content;

            return (
              <article
                key={item.id}
                className="glass-card feature-card"
                role="button"
                tabIndex={0}
                aria-label={`View featured highlight: ${title}`}
                onClick={() => onSelectFeature?.(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectFeature?.(item);
                  }
                }}
              >
                <div className="feature-thumb-wrap">
                  <LandscapeThumbnail imageUrl={item.imageUrl} alt={title} />
                  {(isFB || isIG) && (
                    <span className={`social-platform-badge feature-platform-tag ${isFB ? 'fb' : 'ig'}`}>
                      {isFB ? 'Facebook' : 'Instagram'}
                    </span>
                  )}
                </div>

                <div className="feature-card-content">
                  {item.category && <span className="feature-card-category">{item.category}</span>}
                  <h3 className="feature-card-title">{title}</h3>
                  <p className="feature-card-text">{caption}</p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right Arrow Button (Desktop Only) */}
        <button
          type="button"
          className="carousel-side-nav-btn right-arrow desktop-only"
          onClick={handleNext}
          title="Next Features"
          aria-label="Next Features"
          disabled={!canSlide}
        >
          <ChevronRight size={34} strokeWidth={1.5} />
        </button>
      </div>
    </section>
  );
};
