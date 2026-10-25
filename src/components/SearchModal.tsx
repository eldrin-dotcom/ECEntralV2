import React from 'react';
import { X, Search, Tag } from 'lucide-react';
import type { Announcement, FeatureItem } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  announcements: Announcement[];
  features: FeatureItem[];
  onSelectAnnouncement: (ann: Announcement) => void;
  onSelectFeature: (feat: FeatureItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  searchQuery,
  onSearchChange,
  announcements,
  features,
  onSelectAnnouncement,
  onSelectFeature,
}) => {
  if (!isOpen) return null;

  const query = searchQuery.trim().toLowerCase();

  const filteredAnnouncements = announcements.filter(
    (a) =>
      a.title.toLowerCase().includes(query) ||
      a.content.toLowerCase().includes(query) ||
      (a.category && a.category.toLowerCase().includes(query))
  );

  const filteredFeatures = features.filter(
    (f) =>
      f.title.toLowerCase().includes(query) ||
      f.content.toLowerCase().includes(query) ||
      (f.category && f.category.toLowerCase().includes(query))
  );

  const totalResults = filteredAnnouncements.length + filteredFeatures.length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
        {/* Header Search Field */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
          <Search size={22} style={{ color: 'var(--accent)' }} />
          <input
            type="text"
            className="search-input"
            style={{ fontSize: '1.1rem', flex: 1 }}
            placeholder="Type to search announcements, features, topics..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            autoFocus
          />
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* Results Body */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxHeight: '60vh', overflowY: 'auto' }}>
          {query && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Found {totalResults} result{totalResults === 1 ? '' : 's'} for &ldquo;{searchQuery}&rdquo;
            </div>
          )}

          {/* Announcements Results */}
          {filteredAnnouncements.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--text-cyan)', textTransform: 'uppercase' }}>
                Announcements ({filteredAnnouncements.length})
              </span>
              {filteredAnnouncements.map((ann) => (
                <div
                  key={ann.id}
                  onClick={() => {
                    onSelectAnnouncement(ann);
                    onClose();
                  }}
                  style={{
                    padding: '0.85rem 1.15rem',
                    borderRadius: '14px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid var(--glass-border)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--glass-bg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                    <Tag size={12} /> {ann.category || 'General'} • {ann.date}
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#FFFFFF' }}>{ann.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{ann.content}</div>
                </div>
              ))}
            </div>
          )}

          {/* Features Results */}
          {filteredFeatures.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--text-cyan)', textTransform: 'uppercase' }}>
                Features ({filteredFeatures.length})
              </span>
              {filteredFeatures.map((feat) => (
                <div
                  key={feat.id}
                  onClick={() => {
                    onSelectFeature(feat);
                    onClose();
                  }}
                  style={{
                    padding: '0.85rem 1.15rem',
                    borderRadius: '14px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid var(--glass-border)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--glass-bg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)')}
                >
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                    {feat.category || 'Feature'}
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#FFFFFF' }}>{feat.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{feat.content}</div>
                </div>
              ))}
            </div>
          )}

          {totalResults === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              No matches found for &ldquo;{searchQuery}&rdquo;. Try searching for &ldquo;Board Exam&rdquo;, &ldquo;Assembly&rdquo;, or &ldquo;Circuit&rdquo;.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
