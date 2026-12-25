import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown, ArrowRight } from 'lucide-react';
import type { Announcement } from '../types';

interface AnnouncementsProps {
  announcements: Announcement[];
  onSelectAnnouncement?: (announcement: Announcement) => void;
}

export const Announcements: React.FC<AnnouncementsProps> = ({
  announcements,
  onSelectAnnouncement,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (announcements.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [announcements.length, isPaused]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + announcements.length) % announcements.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % announcements.length);
  };

  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const diffY = touchStartY - touchEndY;
    if (diffY > 40) {
      // Swiped up -> next announcement
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    } else if (diffY < -40) {
      // Swiped down -> previous announcement
      setCurrentIndex((prev) => (prev - 1 + announcements.length) % announcements.length);
    }
    setTouchStartY(null);
  };

  const active = announcements[currentIndex];

  if (!active) {
    return (
      <section className="announcements-module" aria-label="Announcements">
        <div className="section-header">
          <h2 className="section-title">ANNOUNCEMENTS</h2>
        </div>
        <div className="announcement-row-pc">
          <div className="announcement-pill-pc" style={{ cursor: 'default' }}>
            <div className="announcement-content-area">
              <h3 className="announcement-title">NO ANNOUNCEMENTS POSTED YET</h3>
              <p className="announcement-snippet">
                Official JIECEP PUP-MC memos, event schedules, and chapter advisories will appear here once published.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="announcements-module" aria-label="Announcements">
      <div className="section-header">
        <h2 className="section-title">ANNOUNCEMENTS</h2>
        {announcements.length > 1 && (
          <span className="section-counter-badge" aria-label={`Announcement ${currentIndex + 1} of ${announcements.length}`}>
            {currentIndex + 1} / {announcements.length}
          </span>
        )}
      </div>

      {/* Single Pill + Up / Down Navigation matching desktop layout on both PC and mobile */}
      <div className="announcement-row-pc">
        <div
          className="announcement-pill-pc"
          role="button"
          tabIndex={0}
          aria-label={`Read announcement: ${active.title}`}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={() => onSelectAnnouncement?.(active)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectAnnouncement?.(active);
            }
          }}
        >
          <div className="announcement-content-area">
            {(active.category || active.date) && (
              <div className="announcement-meta-row">
                {active.urgent && <span className="urgent-pill announcement-urgent-tag">URGENT</span>}
                {active.category && <span className="announcement-meta-cat">{active.category}</span>}
                {active.category && active.date && <span className="announcement-meta-dot" aria-hidden="true">•</span>}
                {active.date && <span className="announcement-meta-date">{active.date}</span>}
              </div>
            )}
            <h3 className="announcement-title">{active.title}</h3>
            <p className="announcement-snippet">{active.description || active.content}</p>
          </div>
          <span className="announcement-read-cue" aria-hidden="true">
            <span className="announcement-read-label">Read</span>
            <ArrowRight size={16} />
          </span>
        </div>

        {/* Up / Down Navigation Chevrons */}
        <div className="announcement-vertical-nav">
          <button
            type="button"
            className="announcement-arrow-btn"
            onClick={handlePrev}
            disabled={announcements.length <= 1}
            title="Previous Announcement"
            aria-label="Previous Announcement"
          >
            <ChevronUp size={30} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="announcement-arrow-btn"
            onClick={handleNext}
            disabled={announcements.length <= 1}
            title="Next Announcement"
            aria-label="Next Announcement"
          >
            <ChevronDown size={30} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </section>
  );
};
