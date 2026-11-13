import React from 'react';
import { X, Search, Tag, BookOpen, Eye, Users, FileText } from 'lucide-react';
import type {
  Announcement,
  FeatureItem,
  LessonItem,
  TransparencyReportItem,
  EceShareItem,
  NavTabId,
} from '../types';
import { INITIAL_LESSONS } from '../data/libraryData';
import { INITIAL_TRANSPARENCY_REPORTS } from '../data/transparencyData';
import { INITIAL_ECE_SHARE_ITEMS } from '../data/eceShareData';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  announcements: Announcement[];
  features: FeatureItem[];
  onSelectAnnouncement: (ann: Announcement) => void;
  onSelectFeature: (feat: FeatureItem) => void;
  onSelectLesson?: (lesson: LessonItem) => void;
  onSelectReport?: (report: TransparencyReportItem) => void;
  onSelectItem?: (item: EceShareItem) => void;
  onNavigateTab?: (tab: NavTabId) => void;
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
  onSelectLesson,
  onSelectReport,
  onSelectItem,
  onNavigateTab,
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

  const filteredLessons = INITIAL_LESSONS.filter(
    (l) =>
      l.title.toLowerCase().includes(query) ||
      l.subjectCode.toLowerCase().includes(query) ||
      l.subjectName.toLowerCase().includes(query) ||
      (l.description && l.description.toLowerCase().includes(query))
  );

  const filteredReports = INITIAL_TRANSPARENCY_REPORTS.filter(
    (r) =>
      r.title.toLowerCase().includes(query) ||
      r.summary.toLowerCase().includes(query) ||
      r.period.toLowerCase().includes(query)
  );

  const filteredShareItems = INITIAL_ECE_SHARE_ITEMS.filter(
    (i) =>
      i.name.toLowerCase().includes(query) ||
      i.code.toLowerCase().includes(query) ||
      i.category.toLowerCase().includes(query)
  );

  const totalResults =
    filteredAnnouncements.length +
    filteredFeatures.length +
    filteredLessons.length +
    filteredReports.length +
    filteredShareItems.length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card search-modal-box"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-modal-heading"
      >
        {/* Header Search Field */}
        <div className="search-modal-header">
          <Search size={22} className="search-icon-active" />
          <input
            id="search-modal-heading"
            type="text"
            className="search-input modal-search-input"
            placeholder="Search across all modules, lessons, reports & inventory..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            autoFocus
          />
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* Results Body */}
        <div className="search-modal-results">
          {query && (
            <div className="search-result-count">
              Found {totalResults} result{totalResults === 1 ? '' : 's'} across ECentral for &ldquo;{searchQuery}&rdquo;
            </div>
          )}

          {/* E-Library Lessons */}
          {filteredLessons.length > 0 && (
            <div className="search-result-category">
              <span className="category-title">
                <BookOpen size={15} /> E-Library Lessons ({filteredLessons.length})
              </span>
              {filteredLessons.slice(0, 4).map((lesson) => (
                <div
                  key={lesson.id}
                  className="search-result-row glass-card"
                  onClick={() => {
                    onNavigateTab?.('library');
                    onSelectLesson?.(lesson);
                    onClose();
                  }}
                >
                  <div className="result-meta">
                    {lesson.subjectCode} • {lesson.subjectName} (Lesson #{lesson.lessonNumber})
                  </div>
                  <div className="result-title">{lesson.title}</div>
                </div>
              ))}
            </div>
          )}

          {/* ECE-Share Inventory */}
          {filteredShareItems.length > 0 && (
            <div className="search-result-category">
              <span className="category-title">
                <Users size={15} /> ECE-Share Equipment ({filteredShareItems.length})
              </span>
              {filteredShareItems.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="search-result-row glass-card"
                  onClick={() => {
                    onNavigateTab?.('ece-share');
                    onSelectItem?.(item);
                    onClose();
                  }}
                >
                  <div className="result-meta">
                    {item.category} • {item.code} • Status: {item.status.toUpperCase()}
                  </div>
                  <div className="result-title">{item.name}</div>
                </div>
              ))}
            </div>
          )}

          {/* Transparency Reports */}
          {filteredReports.length > 0 && (
            <div className="search-result-category">
              <span className="category-title">
                <Eye size={15} /> Transparency Reports ({filteredReports.length})
              </span>
              {filteredReports.slice(0, 4).map((rep) => (
                <div
                  key={rep.id}
                  className="search-result-row glass-card"
                  onClick={() => {
                    onNavigateTab?.('transparence');
                    onSelectReport?.(rep);
                    onClose();
                  }}
                >
                  <div className="result-meta">
                    {rep.type === 'financial' ? 'Financial Audit' : 'Accomplishment'} • {rep.period}
                  </div>
                  <div className="result-title">{rep.title}</div>
                </div>
              ))}
            </div>
          )}

          {/* Announcements Results */}
          {filteredAnnouncements.length > 0 && (
            <div className="search-result-category">
              <span className="category-title">
                <Tag size={15} /> Announcements ({filteredAnnouncements.length})
              </span>
              {filteredAnnouncements.slice(0, 3).map((ann) => (
                <div
                  key={ann.id}
                  className="search-result-row glass-card"
                  onClick={() => {
                    onSelectAnnouncement(ann);
                    onClose();
                  }}
                >
                  <div className="result-meta">
                    {ann.category || 'General'} • {ann.date}
                  </div>
                  <div className="result-title">{ann.title}</div>
                </div>
              ))}
            </div>
          )}

          {/* Features Results */}
          {filteredFeatures.length > 0 && (
            <div className="search-result-category">
              <span className="category-title">
                <FileText size={15} /> Features ({filteredFeatures.length})
              </span>
              {filteredFeatures.slice(0, 3).map((feat) => (
                <div
                  key={feat.id}
                  className="search-result-row glass-card"
                  onClick={() => {
                    onSelectFeature(feat);
                    onClose();
                  }}
                >
                  <div className="result-meta">{feat.category || 'Feature'}</div>
                  <div className="result-title">{feat.title}</div>
                </div>
              ))}
            </div>
          )}

          {totalResults === 0 && (
            <div className="search-empty-notice glass-card">
              No matches found for &ldquo;{searchQuery}&rdquo;. Try searching for &ldquo;Electronics&rdquo;, &ldquo;Calculus&rdquo;, &ldquo;Arduino&rdquo;, or &ldquo;Audit&rdquo;.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
