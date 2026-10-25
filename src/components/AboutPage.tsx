import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { ABOUT_DATA } from '../data/aboutData';
import type { ThemeMode } from '../types';

interface AboutPageProps {
  theme: ThemeMode;
  onNavigateHome: () => void;
}

// Custom Facebook and Instagram SVG icons matching mockup styling
const FacebookIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const InstagramIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

export const AboutPage: React.FC<AboutPageProps> = () => {
  // Screen state for PC mode (Screen 1 = Mission/Vision, Screen 2 = Officers/Contact)
  const [pcScreen, setPcScreen] = useState<1 | 2>(1);

  // Responsive screen detection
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

  // Keyboard navigation between Screen 1 and Screen 2 on PC
  useEffect(() => {
    if (isMobile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowRight' && pcScreen === 1) {
        setPcScreen(2);
      } else if (e.key === 'ArrowLeft' && pcScreen === 2) {
        setPcScreen(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobile, pcScreen]);

  // Officer Carousel Index
  const [officerIndex, setOfficerIndex] = useState(0);
  const officersCount = isMobile ? 4 : 7;

  // Committee Carousel Index
  const [committeeIndex, setCommitteeIndex] = useState(0);
  const committeeCount = isMobile ? 4 : 7;

  const handlePrevOfficers = () => {
    setOfficerIndex(
      (prev) => (prev - 1 + ABOUT_DATA.officers.length) % ABOUT_DATA.officers.length
    );
  };

  const handleNextOfficers = () => {
    setOfficerIndex((prev) => (prev + 1) % ABOUT_DATA.officers.length);
  };

  const handlePrevCommittee = () => {
    setCommitteeIndex(
      (prev) =>
        (prev - 1 + ABOUT_DATA.committeeMembers.length) %
        ABOUT_DATA.committeeMembers.length
    );
  };

  const handleNextCommittee = () => {
    setCommitteeIndex((prev) => (prev + 1) % ABOUT_DATA.committeeMembers.length);
  };

  // Sliced items for carousels
  const visibleOfficers = Array.from({
    length: Math.min(ABOUT_DATA.officers.length, officersCount),
  }).map(
    (_, i) => ABOUT_DATA.officers[(officerIndex + i) % ABOUT_DATA.officers.length]
  );

  const visibleCommittee = Array.from({
    length: Math.min(ABOUT_DATA.committeeMembers.length, committeeCount),
  }).map(
    (_, i) =>
      ABOUT_DATA.committeeMembers[
        (committeeIndex + i) % ABOUT_DATA.committeeMembers.length
      ]
  );

  return (
    <div className="about-page-container">
      {/* PC Screen Navigation Switcher / Directory */}
      {!isMobile && (
        <nav className="pc-screen-switcher" role="tablist" aria-label="About Page Directory">
          <button
            type="button"
            className={`screen-switch-btn ${pcScreen === 1 ? 'active' : ''}`}
            onClick={() => setPcScreen(1)}
            aria-selected={pcScreen === 1}
            role="tab"
            aria-controls="about-overview-panel"
            id="tab-about-overview"
          >
            <span>Overview</span>
          </button>
          <button
            type="button"
            className={`screen-switch-btn ${pcScreen === 2 ? 'active' : ''}`}
            onClick={() => setPcScreen(2)}
            aria-selected={pcScreen === 2}
            role="tab"
            aria-controls="about-people-panel"
            id="tab-about-people"
          >
            <span>Officers & Contact</span>
          </button>

          {/* Quick Arrow to Next Screen */}
          <button
            type="button"
            className="screen-switch-arrow"
            onClick={() => setPcScreen((prev) => (prev === 1 ? 2 : 1))}
            title={pcScreen === 1 ? 'Go to Officers & Contact' : 'Go to Overview'}
            aria-label={pcScreen === 1 ? 'Go to Officers & Contact' : 'Go to Overview'}
          >
            {pcScreen === 1 ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
          </button>
        </nav>
      )}

      {/* ======================================================================
          SECTION 1: HERO & MISSION / VISION (Screen 1 in PC, Top in Mobile)
          ====================================================================== */}
      {(isMobile || pcScreen === 1) && (
        <section
          className="about-section about-overview-section"
          aria-label="Organization Overview"
          id="about-overview-panel"
          role={isMobile ? undefined : 'tabpanel'}
          aria-labelledby={isMobile ? undefined : 'tab-about-overview'}
        >
          {/* Large Hero Glass Card */}
          <div className="about-hero-card glass-card">
            <h1 className="about-org-title">
              <span className="about-title-line1">{ABOUT_DATA.orgNameLine1}</span>
              <span className="about-title-highlight">{ABOUT_DATA.orgHighlight}</span>
              <span className="about-title-line2">{ABOUT_DATA.orgChapter}</span>
            </h1>
            <p className="about-motto">{ABOUT_DATA.motto}</p>
          </div>

          {/* Mission & Vision Side-by-Side Cards */}
          <div className="about-mv-grid">
            {/* Mission Card */}
            <article className="about-mv-card glass-card mission-card">
              <h2 className="about-mv-title">MISSION</h2>
              <p className="about-mv-text">{ABOUT_DATA.mission}</p>
            </article>

            {/* Vision Card */}
            <article className="about-mv-card glass-card vision-card">
              <h2 className="about-mv-title">VISION</h2>
              <p className="about-mv-text">{ABOUT_DATA.vision}</p>
            </article>
          </div>
        </section>
      )}

      {/* ======================================================================
          SECTION 2: OFFICERS, COMMITTEE & CONTACT (Screen 2 in PC, Flow in Mobile)
          ====================================================================== */}
      {(isMobile || pcScreen === 2) && (
        <section
          className="about-section about-people-section"
          aria-label="Leadership & Contact"
          id="about-people-panel"
          role={isMobile ? undefined : 'tabpanel'}
          aria-labelledby={isMobile ? undefined : 'tab-about-people'}
        >
          {/* Executive Officers Carousel */}
          <div className="about-group-module">
            <div className="about-group-header">
              <h2 className="about-group-title">EXECUTIVE OFFICERS</h2>
              <span className="about-group-term">{ABOUT_DATA.officersTerm}</span>
            </div>

            <div className="about-carousel-container">
              {/* Left Arrow Button */}
              <button
                type="button"
                className="about-nav-arrow left"
                onClick={handlePrevOfficers}
                title="Previous Officers"
                aria-label="Previous Officers"
              >
                <ChevronLeft size={isMobile ? 26 : 34} strokeWidth={1.5} />
              </button>

              {/* Officers Cards Track */}
              <div className="about-cards-row">
                {visibleOfficers.map((officer, idx) => (
                  <div key={`${officer.id}-${idx}`} className="about-member-card glass-card">
                    <div className="member-avatar-box">
                      <img
                        src={officer.imageUrl || '/LogoJIECEP.png'}
                        alt={officer.name}
                        className="member-avatar-img"
                      />
                    </div>
                    <div className="member-info">
                      <span className="member-name">{officer.name}</span>
                      <span className="member-role">{officer.position}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Arrow Button */}
              <button
                type="button"
                className="about-nav-arrow right"
                onClick={handleNextOfficers}
                title="Next Officers"
                aria-label="Next Officers"
              >
                <ChevronRight size={isMobile ? 26 : 34} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* IC Unit Committee Carousel */}
          <div className="about-group-module">
            <div className="about-group-header">
              <h2 className="about-group-title">IC UNIT COMMITTEE</h2>
              <span className="about-group-term">{ABOUT_DATA.committeeTerm}</span>
            </div>

            <div className="about-carousel-container">
              {/* Left Arrow Button */}
              <button
                type="button"
                className="about-nav-arrow left"
                onClick={handlePrevCommittee}
                title="Previous Committee"
                aria-label="Previous Committee"
              >
                <ChevronLeft size={isMobile ? 26 : 34} strokeWidth={1.5} />
              </button>

              {/* Committee Cards Track */}
              <div className="about-cards-row">
                {visibleCommittee.map((member, idx) => (
                  <div key={`${member.id}-${idx}`} className="about-member-card glass-card">
                    <div className="member-avatar-box">
                      <img
                        src={member.imageUrl || '/LogoJIECEP.png'}
                        alt={member.name}
                        className="member-avatar-img"
                      />
                    </div>
                    <div className="member-info">
                      <span className="member-name">{member.name}</span>
                      <span className="member-role">{member.committee}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Arrow Button */}
              <button
                type="button"
                className="about-nav-arrow right"
                onClick={handleNextCommittee}
                title="Next Committee"
                aria-label="Next Committee"
              >
                <ChevronRight size={isMobile ? 26 : 34} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Contact Us Section */}
          <div className="about-contact-module">
            <div className="about-group-header contact-header">
              <h2 className="about-group-title">CONTACT US</h2>
              <span className="about-group-term">OFFICIAL PAGE</span>
            </div>

            <div className="about-contact-pills">
              {/* Official Email */}
              <a
                href={`mailto:${ABOUT_DATA.contacts.email}`}
                className="contact-pill glass-card"
                title={`Email: ${ABOUT_DATA.contacts.email}`}
              >
                <div className="contact-pill-icon">
                  <Mail size={18} />
                </div>
                <div className="contact-pill-text">
                  <span className="contact-label">OFFICIAL EMAIL</span>
                  <span className="contact-value">{ABOUT_DATA.contacts.email}</span>
                </div>
              </a>

              {/* Facebook */}
              <a
                href={ABOUT_DATA.contacts.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-pill glass-card"
                title="Facebook Official Page"
              >
                <div className="contact-pill-icon">
                  <FacebookIcon />
                </div>
                <div className="contact-pill-text">
                  <span className="contact-label">FACEBOOK</span>
                  <span className="contact-value">{ABOUT_DATA.contacts.facebook}</span>
                </div>
              </a>

              {/* Instagram */}
              <a
                href={ABOUT_DATA.contacts.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-pill glass-card"
                title="Instagram Official Page"
              >
                <div className="contact-pill-icon">
                  <InstagramIcon />
                </div>
                <div className="contact-pill-text">
                  <span className="contact-label">INSTAGRAM</span>
                  <span className="contact-value">{ABOUT_DATA.contacts.instagram}</span>
                </div>
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
