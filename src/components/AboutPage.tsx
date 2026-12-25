import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Mail,
} from 'lucide-react';
import { ABOUT_DATA } from '../data/aboutData';
import type { ThemeMode, OfficerRecord, OrgInfoRecord } from '../types';
import { sanitizeHttpUrl } from '../lib/sanitizeUrl';

interface AboutPageProps {
  theme: ThemeMode;
  onNavigateHome: () => void;
  orgInfo?: OrgInfoRecord;
  officers?: OfficerRecord[];
  contacts?: {
    email: string;
    facebook: string;
    facebookUrl: string;
    instagram: string;
    instagramUrl: string;
  };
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

export const AboutPage: React.FC<AboutPageProps> = ({
  orgInfo,
  officers,
  contacts: propContacts,
}) => {
  const currentOrg = orgInfo || {
    orgNameLine1: ABOUT_DATA.orgNameLine1,
    orgHighlight: ABOUT_DATA.orgHighlight,
    orgChapter: ABOUT_DATA.orgChapter,
    motto: ABOUT_DATA.motto,
    mission: ABOUT_DATA.mission,
    vision: ABOUT_DATA.vision,
    officersTerm: ABOUT_DATA.officersTerm,
    committeeTerm: ABOUT_DATA.committeeTerm,
  };

  const currentContacts = propContacts || ABOUT_DATA.contacts;

  // Split officers into executive and committee
  const execList = officers && officers.length > 0
    ? officers.filter((o) => o.unit === 'executive')
    : ABOUT_DATA.officers;

  const commList = officers && officers.length > 0
    ? officers.filter((o) => o.unit === 'committee')
    : ABOUT_DATA.committeeMembers;

  // Responsive visible card count synchronized with CSS grid columns
  // Desktop (>1024): 7 | Tablet (768-1024): 4 | Small Tablet/Large Mobile (480-767): 3 | Mobile (<480): 2
  const getVisibleCardCount = (width: number) => {
    if (width > 1024) return 7;
    if (width >= 768) return 4;
    if (width >= 480) return 3;
    return 2;
  };

  const [cardsPerView, setCardsPerView] = useState<number>(() =>
    typeof window !== 'undefined' ? getVisibleCardCount(window.innerWidth) : 7
  );

  const isMobile = cardsPerView < 7;

  useEffect(() => {
    const handleResize = () => {
      setCardsPerView(getVisibleCardCount(window.innerWidth));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Officer Carousel Index
  const [officerIndex, setOfficerIndex] = useState(0);
  const officersCount = cardsPerView;

  // Committee Carousel Index
  const [committeeIndex, setCommitteeIndex] = useState(0);
  const committeeCount = cardsPerView;

  const handlePrevOfficers = () => {
    if (execList.length === 0) return;
    setOfficerIndex((prev) => (prev - 1 + execList.length) % execList.length);
  };

  const handleNextOfficers = () => {
    if (execList.length === 0) return;
    setOfficerIndex((prev) => (prev + 1) % execList.length);
  };

  const handlePrevCommittee = () => {
    if (commList.length === 0) return;
    setCommitteeIndex((prev) => (prev - 1 + commList.length) % commList.length);
  };

  const handleNextCommittee = () => {
    if (commList.length === 0) return;
    setCommitteeIndex((prev) => (prev + 1) % commList.length);
  };

  // Sliced items for carousels
  const visibleOfficers = Array.from({
    length: Math.min(execList.length, officersCount),
  }).map((_, i) => execList[(officerIndex + i) % execList.length]);

  const visibleCommittee = Array.from({
    length: Math.min(commList.length, committeeCount),
  }).map((_, i) => commList[(committeeIndex + i) % commList.length]);

  return (
    <div className="about-page-container">
      {/* SECTION 1: HERO & MISSION / VISION */}
      <section
        className="about-section about-overview-section"
        aria-label="Organization Overview"
      >
        {/* Large Hero Glass Card */}
        <div className="about-hero-card glass-card">
          <h1 className="about-org-title">
            <span className="about-title-line1">{currentOrg.orgNameLine1}</span>
            <span className="about-title-highlight">{currentOrg.orgHighlight}</span>
            <span className="about-title-line2">{currentOrg.orgChapter}</span>
          </h1>
          <p className="about-motto">{currentOrg.motto}</p>
        </div>

        {/* Mission & Vision Side-by-Side Cards */}
        <div className="about-mv-grid">
          {/* Mission Card */}
          <article className="about-mv-card glass-card mission-card">
            <h2 className="about-mv-title">MISSION</h2>
            <p className="about-mv-text">{currentOrg.mission}</p>
          </article>

          {/* Vision Card */}
          <article className="about-mv-card glass-card vision-card">
            <h2 className="about-mv-title">VISION</h2>
            <p className="about-mv-text">{currentOrg.vision}</p>
          </article>
        </div>
      </section>

      {/* SECTION 2: OFFICERS, COMMITTEE & CONTACT */}
      <section
        className="about-section about-people-section"
        aria-label="Leadership & Contact"
      >
        {/* Executive Officers Carousel */}
        <div className="about-group-module">
          <div className="about-group-header">
            <h2 className="about-group-title">EXECUTIVE OFFICERS</h2>
            <span className="about-group-term">{currentOrg.officersTerm}</span>
          </div>

            {execList.length > 0 ? (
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
                          width={68}
                          height={68}
                          loading="lazy"
                          decoding="async"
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
            ) : (
              <div
                className="glass-card"
                style={{
                  padding: '1.5rem',
                  textAlign: 'center',
                  color: 'var(--text-dim)',
                  fontSize: '0.9rem',
                  borderRadius: '18px',
                }}
              >
                Executive Officer roster for {currentOrg.officersTerm} will be published soon.
              </div>
            )}
          </div>

          {/* IC Unit Committee Carousel */}
          <div className="about-group-module">
            <div className="about-group-header">
              <h2 className="about-group-title">IC UNIT COMMITTEE</h2>
              <span className="about-group-term">{currentOrg.committeeTerm}</span>
            </div>

            {commList.length > 0 ? (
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
                          width={68}
                          height={68}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                      <div className="member-info">
                        <span className="member-name">{member.name}</span>
                        <span className="member-role">{(member as any).committeeName || (member as any).committee || 'Committee'}</span>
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
            ) : (
              <div
                className="glass-card"
                style={{
                  padding: '1.5rem',
                  textAlign: 'center',
                  color: 'var(--text-dim)',
                  fontSize: '0.9rem',
                  borderRadius: '18px',
                }}
              >
                Committee roster for {currentOrg.committeeTerm} will be published soon.
              </div>
            )}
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
                href={`mailto:${currentContacts.email}`}
                className="contact-pill glass-card"
                title={`Email: ${currentContacts.email}`}
              >
                <div className="contact-pill-icon">
                  <Mail size={18} />
                </div>
                <div className="contact-pill-text">
                  <span className="contact-label">OFFICIAL EMAIL</span>
                  <span className="contact-value">{currentContacts.email}</span>
                </div>
              </a>

              {/* Facebook */}
              {(() => {
                const safeFb = sanitizeHttpUrl(currentContacts.facebookUrl);
                const isConfiguredFb =
                  Boolean(safeFb) && !/^https?:\/\/(www\.)?facebook\.com\/?$/i.test(safeFb!);
                if (isConfiguredFb && safeFb) {
                  return (
                    <a
                      href={safeFb}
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
                        <span className="contact-value">{currentContacts.facebook}</span>
                      </div>
                    </a>
                  );
                }
                return (
                  <div className="contact-pill glass-card" style={{ cursor: 'default' }}>
                    <div className="contact-pill-icon">
                      <FacebookIcon />
                    </div>
                    <div className="contact-pill-text">
                      <span className="contact-label">FACEBOOK</span>
                      <span className="contact-value">{currentContacts.facebook}</span>
                    </div>
                  </div>
                );
              })()}

              {/* Instagram */}
              {(() => {
                const safeIg = sanitizeHttpUrl(currentContacts.instagramUrl);
                const isConfiguredIg =
                  Boolean(safeIg) && !/^https?:\/\/(www\.)?instagram\.com\/?$/i.test(safeIg!);
                if (isConfiguredIg && safeIg) {
                  return (
                    <a
                      href={safeIg}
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
                        <span className="contact-value">{currentContacts.instagram}</span>
                      </div>
                    </a>
                  );
                }
                return (
                  <div className="contact-pill glass-card" style={{ cursor: 'default' }}>
                    <div className="contact-pill-icon">
                      <InstagramIcon />
                    </div>
                    <div className="contact-pill-text">
                      <span className="contact-label">INSTAGRAM</span>
                      <span className="contact-value">{currentContacts.instagram}</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </section>
    </div>
  );
};
