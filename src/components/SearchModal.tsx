import React, { useEffect, useState, useRef } from 'react';
import { X, Search, Tag, BookOpen, Eye, Users, FileText } from 'lucide-react';
import type {
  Announcement,
  FeatureItem,
  LessonItem,
  LibraryFolder,
  TransparencyReportItem,
  EceShareItem,
  NavTabId,
} from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  announcements: Announcement[];
  features: FeatureItem[];
  libraryFolders?: LibraryFolder[];
  transparencyReports?: TransparencyReportItem[];
  eceShareItems?: EceShareItem[];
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
  libraryFolders = [],
  transparencyReports = [],
  eceShareItems = [],
  onSelectAnnouncement,
  onSelectFeature,
  onSelectLesson,
  onSelectReport,
  onSelectItem,
  onNavigateTab,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  // Track live mobile visualViewport (shrinks above on-screen keyboard on iOS & Android)
  const [vvBounds, setVvBounds] = useState<{ height: number; offsetTop: number } | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const updateViewport = () => {
      if (window.innerWidth > 1024) {
        setVvBounds(null);
        return;
      }
      const vv = window.visualViewport;
      if (vv) {
        setVvBounds({
          height: Math.round(vv.height),
          offsetTop: Math.max(0, Math.round(vv.offsetTop)),
        });
      } else {
        setVvBounds({
          height: window.innerHeight,
          offsetTop: 0,
        });
      }
    };

    updateViewport();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateViewport);
    vv?.addEventListener('scroll', updateViewport);
    window.addEventListener('resize', updateViewport);

    return () => {
      document.body.style.overflow = prevOverflow;
      vv?.removeEventListener('resize', updateViewport);
      vv?.removeEventListener('scroll', updateViewport);
      window.removeEventListener('resize', updateViewport);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const query = searchQuery.trim().toLowerCase();

  // Map live published Google Drive library files individually so clicking opens that exact file preview
  const liveLessons: LessonItem[] =
    libraryFolders.length > 0
      ? libraryFolders.flatMap((folder): LessonItem[] =>
          folder.files && folder.files.length > 0
            ? folder.files.map((file, idx) => ({
                id: `drive-${folder.id}-${file.id}`,
                yearLevel: folder.yearLevel,
                semester: folder.semester,
                subjectCode: folder.subjectCode || 'ECE',
                subjectName: folder.subjectName || folder.displayName,
                lessonNumber: idx + 1,
                title: file.name.replace(/\.[^/.]+$/, ''),
                description: folder.description,
                fileSize: file.sizeFormatted,
                downloadUrl: file.webContentLink || `https://drive.google.com/uc?export=download&id=${file.id}`,
                webViewLink: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
                thumbnailUrl: file.thumbnailLink,
                driveFileId: file.id,
                mimeType: file.mimeType,
                fileType: file.fileExtension,
                driveLink: folder.originalUrl,
                driveFolderId: folder.driveFolderId,
              }))
            : [
                {
                  id: `drive-folder-${folder.id}`,
                  yearLevel: folder.yearLevel,
                  semester: folder.semester,
                  subjectCode: folder.subjectCode || 'ECE',
                  subjectName: folder.subjectName || folder.displayName,
                  lessonNumber: 1,
                  title: folder.displayName,
                  description: folder.description,
                  driveLink: folder.originalUrl,
                  webViewLink: folder.originalUrl,
                  driveFolderId: folder.driveFolderId,
                  mimeType: 'application/vnd.google-apps.folder',
                  fileType: 'folder',
                },
              ]
        )
      : [];

  const activeReports = transparencyReports;
  const activeShareItems = eceShareItems;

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

  const filteredLessons = liveLessons.filter(
    (l) =>
      l.title.toLowerCase().includes(query) ||
      l.subjectCode.toLowerCase().includes(query) ||
      l.subjectName.toLowerCase().includes(query) ||
      (l.description && l.description.toLowerCase().includes(query)) ||
      (l.driveFiles && l.driveFiles.some((f) => f.name.toLowerCase().includes(query)))
  );

  const filteredReports = activeReports.filter(
    (r) =>
      r.title.toLowerCase().includes(query) ||
      r.summary.toLowerCase().includes(query) ||
      r.period.toLowerCase().includes(query)
  );

  const filteredShareItems = activeShareItems.filter(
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

  const overlayStyle: React.CSSProperties | undefined = vvBounds
    ? {
        top: `${vvBounds.offsetTop}px`,
        height: `${vvBounds.height}px`,
        bottom: 'auto',
      }
    : undefined;

  const boxStyle: React.CSSProperties | undefined = vvBounds
    ? {
        maxHeight: `${Math.max(220, vvBounds.height - 20)}px`,
      }
    : undefined;

  return (
    <div
      className="modal-overlay search-modal-overlay"
      style={overlayStyle}
      onClick={onClose}
    >
      <div
        className="modal-card search-modal-box"
        style={boxStyle}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-modal-heading"
      >
        {/* Header Search Field (Pinned at Top like Google Search) */}
        <div className="search-modal-header">
          <Search size={20} className="search-icon-active" />
          <input
            ref={inputRef}
            id="search-modal-heading"
            type="search"
            inputMode="search"
            enterKeyHint="search"
            className="search-input modal-search-input"
            placeholder="Search lessons, reports, equipment..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                inputRef.current?.blur();
              }
            }}
            autoFocus
          />
          {searchQuery.trim() && (
            <button
              type="button"
              className="search-clear-query-btn"
              onClick={() => {
                onSearchChange('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              title="Clear"
            >
              <X size={16} />
            </button>
          )}
          <kbd className="search-kbd-hint" aria-hidden="true">ESC</kbd>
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
                <button
                  key={lesson.id}
                  type="button"
                  className="search-result-row glass-card"
                  onClick={() => {
                    onNavigateTab?.('library');
                    onSelectLesson?.(lesson);
                    onClose();
                  }}
                >
                  <div className="result-meta">
                    {lesson.subjectCode} • {lesson.subjectName}
                  </div>
                  <div className="result-title">{lesson.title}</div>
                </button>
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
                <button
                  key={item.id}
                  type="button"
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
                </button>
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
                <button
                  key={rep.id}
                  type="button"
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
                </button>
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
                <button
                  key={ann.id}
                  type="button"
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
                </button>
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
                <button
                  key={feat.id}
                  type="button"
                  className="search-result-row glass-card"
                  onClick={() => {
                    onSelectFeature(feat);
                    onClose();
                  }}
                >
                  <div className="result-meta">{feat.category || 'Feature'}</div>
                  <div className="result-title">{feat.title}</div>
                </button>
              ))}
            </div>
          )}

          {totalResults === 0 && (
            <div className="search-empty-notice glass-card">
              No matches found for &ldquo;{searchQuery}&rdquo;. Try a different keyword or browse sections from the navigation menu.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
