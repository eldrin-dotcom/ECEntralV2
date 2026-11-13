import React from 'react';
import { X } from 'lucide-react';
import type { Announcement, FeatureItem } from '../types';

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
        <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
          <div className="modal-header">
            <div>
              <span className="announcement-badge" style={{ marginBottom: '0.4rem', display: 'inline-block' }}>
                {selectedAnnouncement.category || 'Announcement'}
              </span>
              <h3 className="modal-title">{selectedAnnouncement.title}</h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                POSTED: {selectedAnnouncement.date}
              </div>
            </div>
            <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <div style={{ fontSize: '1rem', lineHeight: 1.7, color: 'var(--text-content)', padding: '0.5rem 0' }}>
            <p>{selectedAnnouncement.content}</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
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
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
          <div className="modal-header">
            <div>
              {selectedFeature.category && (
                <span className="announcement-badge" style={{ marginBottom: '0.4rem', display: 'inline-block' }}>
                  {selectedFeature.category}
                </span>
              )}
              <h3 className="modal-title">{selectedFeature.title}</h3>
            </div>
            <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <div className="feature-thumbnail-box" style={{ height: 180 }}>
            {selectedFeature.imageUrl ? (
              <img
                src={selectedFeature.imageUrl}
                alt={selectedFeature.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <>
                <div className="landscape-sun-cloud" />
                <div className="landscape-hills" />
                <div className="landscape-hills-front" />
              </>
            )}
          </div>

          <div style={{ fontSize: '1rem', lineHeight: 1.7, color: 'var(--text-content)' }}>
            <p>{selectedFeature.content}</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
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
