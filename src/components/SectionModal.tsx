import React from 'react';
import { X, ExternalLink, User, Calendar } from 'lucide-react';
import type { Announcement, FeatureItem } from '../types';
import { SocialEmbedView } from './SocialEmbedView';
import { LandscapeThumbnail } from './LandscapeThumbnail';
import { sanitizeHttpUrl } from '../lib/sanitizeUrl';

interface SectionModalProps {
  selectedAnnouncement: Announcement | null;
  selectedFeature: FeatureItem | null;
  onClose: () => void;
  onOpenAdmin?: () => void;
}

export const SectionModal: React.FC<SectionModalProps> = ({
  selectedAnnouncement,
  selectedFeature,
  onClose,
}) => {
  const isOpen = Boolean(selectedAnnouncement) || Boolean(selectedFeature);
  if (!isOpen) return null;

  // View: Selected Announcement Detail
  if (selectedAnnouncement) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div
          className="modal-card section-detail-modal"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="announcement-modal-title"
        >
          <div className="modal-header">
            <div className="section-modal-heading-group">
              <div className="section-modal-badges">
                <span className="announcement-badge">
                  {selectedAnnouncement.category || 'Announcement'}
                </span>
                {selectedAnnouncement.urgent && <span className="urgent-pill">URGENT</span>}
              </div>
              <h3 id="announcement-modal-title" className="modal-title">
                {selectedAnnouncement.title}
              </h3>
              <div className="section-modal-meta">
                <span className="section-modal-meta-item">
                  <Calendar size={13} />
                  <span>{selectedAnnouncement.date}</span>
                </span>
                {selectedAnnouncement.author?.name && (
                  <span className="section-modal-meta-item">
                    <User size={13} />
                    <span>{selectedAnnouncement.author.name}</span>
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close announcement"
            >
              <X size={20} />
            </button>
          </div>

          {sanitizeHttpUrl(selectedAnnouncement.coverImage, { allowRelative: true }) && (
            <div className="section-modal-cover">
              <img
                src={sanitizeHttpUrl(selectedAnnouncement.coverImage, { allowRelative: true })}
                alt={selectedAnnouncement.title}
                loading="lazy"
                decoding="async"
              />
            </div>
          )}

          <div className="section-modal-body">
            <p>{selectedAnnouncement.content}</p>
          </div>

          <div className="modal-footer section-modal-footer">
            <button type="button" className="primary-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  // View: Selected Feature Detail
  if (selectedFeature) {
    const isSocial = Boolean(
      selectedFeature.originalUrl || selectedFeature.platform || selectedFeature.embedHtml
    );

    return (
      <div className="modal-overlay" onClick={onClose}>
        <div
          className="modal-card section-detail-modal"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="feature-modal-title"
        >
          <div className="modal-header">
            <div className="section-modal-heading-group">
              <div className="section-modal-badges">
                {selectedFeature.category && (
                  <span className="announcement-badge">{selectedFeature.category}</span>
                )}
                {selectedFeature.platform && (
                  <span
                    className={`social-platform-badge ${
                      selectedFeature.platform === 'facebook' ? 'fb' : 'ig'
                    }`}
                  >
                    {selectedFeature.platform.toUpperCase()}
                  </span>
                )}
              </div>
              <h3 id="feature-modal-title" className="modal-title">
                {selectedFeature.displayTitle || selectedFeature.title}
              </h3>
            </div>
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close highlight"
            >
              <X size={20} />
            </button>
          </div>

          {/* Social Embed or Feature Thumbnail */}
          {isSocial ? (
            <SocialEmbedView feature={selectedFeature} />
          ) : (
            <div className="section-modal-cover feature-cover">
              {selectedFeature.imageUrl ? (
                <img
                  src={selectedFeature.imageUrl}
                  alt={selectedFeature.title}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <LandscapeThumbnail alt={selectedFeature.title} />
              )}
            </div>
          )}

          <div className="section-modal-body">
            <p>{selectedFeature.caption || selectedFeature.content}</p>
          </div>

          <div className="modal-footer section-modal-footer between">
            {sanitizeHttpUrl(selectedFeature.originalUrl) ? (
              <a
                href={sanitizeHttpUrl(selectedFeature.originalUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="ghost-btn"
                style={{ textDecoration: 'none' }}
              >
                <ExternalLink size={14} /> Open Original Post
              </a>
            ) : (
              <span />
            )}
            <button type="button" className="primary-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
