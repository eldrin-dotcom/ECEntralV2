import React from 'react';
import {
  Heart,
  MessageCircle,
} from 'lucide-react';
import type { ThemeMode, SafeSpaceCategory, VentSubmission } from '../types';
import { SAFE_SPACE_CHANNELS } from '../data/safeSpaceData';
import { sanitizeHttpUrl } from '../lib/sanitizeUrl';

interface SafeSpacePageProps {
  theme: ThemeMode;
  onOpenConcernModal: () => void;
  onOpenAnonymousModal: () => void;
  channels?: SafeSpaceCategory[];
  vents?: VentSubmission[];
  discordUrl?: string;
  safeSpaceFormUrl?: string;
  nglUrl?: string;
  facebookUrl?: string;
}

// Facebook Icon SVG
const FacebookIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

// Form / Document Edit Icon SVG
const DocumentEditIcon = () => (
  <svg
    width="34"
    height="34"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

// Chat Bubble with Dots Icon SVG
const ChatDotsIcon = () => (
  <svg
    width="34"
    height="34"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    <line x1="8" y1="12" x2="8.01" y2="12" strokeWidth="3" />
    <line x1="12" y1="12" x2="12.01" y2="12" strokeWidth="3" />
    <line x1="16" y1="12" x2="16.01" y2="12" strokeWidth="3" />
  </svg>
);

export const SafeSpacePage: React.FC<SafeSpacePageProps> = ({
  theme: _theme,
  onOpenConcernModal,
  onOpenAnonymousModal,
  channels,
  vents,
  discordUrl,
  safeSpaceFormUrl,
  nglUrl,
  facebookUrl,
}) => {
  const activeChannels = channels && channels.length > 0 ? channels : SAFE_SPACE_CHANNELS;
  const activeVents = (vents || []).filter((v) => !v.status || v.status === 'published');

  const isRealExternalUrl = (url?: string) =>
    Boolean(url?.trim()) &&
    /^https?:\/\//i.test(url!.trim()) &&
    !/^https?:\/\/(www\.)?(forms\.gle|docs\.google\.com\/forms|ngl\.link|facebook\.com|instagram\.com)\/?$/i.test(
      url!.trim()
    );

  const handleAction = (type: string, linkUrl?: string) => {
    if (isRealExternalUrl(linkUrl)) {
      window.open(linkUrl!.trim(), '_blank', 'noopener,noreferrer');
      return;
    }
    if (type === 'google-form') {
      if (isRealExternalUrl(safeSpaceFormUrl)) {
        window.open(safeSpaceFormUrl!.trim(), '_blank', 'noopener,noreferrer');
        return;
      }
      onOpenConcernModal();
    } else if (type === 'ngl-anonymous') {
      if (isRealExternalUrl(nglUrl) && !onOpenAnonymousModal) {
        window.open(nglUrl!.trim(), '_blank', 'noopener,noreferrer');
        return;
      }
      onOpenAnonymousModal();
    } else if (type === 'facebook') {
      if (isRealExternalUrl(facebookUrl)) {
        window.open(facebookUrl!.trim(), '_blank', 'noopener,noreferrer');
        return;
      }
      onOpenConcernModal();
    }
  };

  return (
    <div className="safe-space-page-container">
      {/* ======================================================================
          HERO TITLE & MOTTO (Faithfully matching Mockup)
          ====================================================================== */}
      <div className="safe-space-hero-header">
        <h1 className="safe-space-title">
          <span className="title-safe">SAFE</span>
          <span className="title-spaece">SPA-ECE</span>
        </h1>
        <p className="safe-space-motto">EVERY SOUL HAS A STORY. EVERY VOICE MATTERS.</p>
        <p className="safe-space-subtext">
          A safe space to share your thoughts, concerns, and suggestions. We’re here to listen.
        </p>
      </div>

      {/* ======================================================================
          CHANNEL CARDS SECTION (Matching Mockup 3 Glass Cards)
          ====================================================================== */}
      <section className="safe-space-channels-section" aria-label="Listening Channels">
        <h2 className="channels-section-heading">HOW WOULD YOU LIKE TO BE HEARD?</h2>

        <div className="safe-channels-list">
          {activeChannels.map((chan) => (
            <div key={chan.id} className="safe-channel-card glass-card">
              <div className="channel-icon-col">
                {chan.type === 'google-form' && <DocumentEditIcon />}
                {chan.type === 'ngl-anonymous' && <ChatDotsIcon />}
                {chan.type === 'facebook' && <FacebookIcon />}
              </div>
              <div className="channel-info-col">
                <h3 className="channel-title">{chan.title}</h3>
                <p className="channel-desc">{chan.description}</p>
                <button
                  type="button"
                  className="channel-action-btn"
                  onClick={() => handleAction(chan.type, chan.linkUrl)}
                >
                  {chan.actionText}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ======================================================================
          BOTTOM PILL BANNER (Faithfully matching Mockup)
          ====================================================================== */}
      <div className="safe-space-pledge-banner glass-card">
        <div className="pledge-primary-text">
          SPEAK FREELY. SHARE RESPONSIBLY. BE HEARD.
        </div>
        <div className="pledge-secondary-text">
          Please avoid hate messages and sharing sensitive personal information through anonymous channels.
        </div>
      </div>

      {sanitizeHttpUrl(discordUrl) && (
        <div style={{ textAlign: 'center', margin: '1rem 0' }}>
          <a
            href={sanitizeHttpUrl(discordUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="file-link-pill"
            style={{ padding: '0.6rem 1.4rem', borderRadius: '9999px', fontSize: '0.88rem' }}
          >
            <MessageCircle size={16} /> Join the Official Safe SpaECE Discord Lounge
          </a>
        </div>
      )}

      {/* ======================================================================
          SUPPORTIVE COMMUNITY WALL
          ====================================================================== */}
      <section className="safe-community-wall-section">
        <div
          className="community-wall-header"
          style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Heart size={20} className="wall-header-icon" />
            <h3 className="wall-title">Community Encouragement Wall</h3>
          </div>
          <button
            type="button"
            className="channel-action-btn"
            style={{ padding: '0.45rem 1rem', fontSize: '0.78rem' }}
            onClick={onOpenAnonymousModal}
          >
            + SHARE AN ANONYMOUS NOTE
          </button>
        </div>

        {activeVents.length > 0 ? (
          <div className="community-wall-grid">
            {activeVents.map((item) => (
              <div key={item.id} className="wall-card glass-card">
                <div className="wall-card-top">
                  <span className="wall-tag">{item.category}</span>
                  <span className="wall-date">{item.date}</span>
                </div>
                <p className="wall-message">&ldquo;{item.message}&rdquo;</p>
                {item.mood && (
                  <div className="wall-card-bottom">
                    <span className="wall-mood">Mood: {item.mood}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div
            className="glass-card"
            style={{
              padding: '1.5rem',
              borderRadius: '18px',
              textAlign: 'center',
              color: 'var(--text-dim)',
              fontSize: '0.9rem',
            }}
          >
            No community notes have been published yet. Leave the first encouraging note for fellow
            PUP-MC ECE students above.
          </div>
        )}
      </section>
    </div>
  );
};
