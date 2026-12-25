import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Download,
  ExternalLink,
  FolderOpen,
  FileText,
  FileSpreadsheet,
  Presentation,
  Image as ImageIcon,
  Film,
  Archive,
  RefreshCw,
} from 'lucide-react';
import type {
  LessonItem,
  YearLevel,
  Semester,
  ThemeMode,
  LibraryFolder,
} from '../types';
import { INITIAL_LESSONS } from '../data/libraryData';
import {
  getDriveThumbnailUrl,
  getDrivePreviewUrl,
  getDriveDownloadUrl,
} from '../services/googleDriveService';

interface LibraryPageProps {
  theme: ThemeMode;
  selectedLesson?: LessonItem | null;
  onSelectLesson: (lesson: LessonItem | null) => void;
  searchQuery?: string;
  publishedFolders?: LibraryFolder[];
}

const YEAR_LEVELS: { id: YearLevel; label: string }[] = [
  { id: 'first', label: 'FIRST YEAR' },
  { id: 'second', label: 'SECOND YEAR' },
  { id: 'third', label: 'THIRD YEAR' },
  { id: 'fourth', label: 'FOURTH YEAR' },
];

function isFolderMime(mimeType?: string, ext?: string): boolean {
  return mimeType === 'application/vnd.google-apps.folder' || ext === 'folder';
}

function getFileTypeIcon(mimeType?: string, ext?: string, size = 20) {
  if (isFolderMime(mimeType, ext)) return <FolderOpen size={size} />;
  const e = (ext || '').toLowerCase();
  const m = (mimeType || '').toLowerCase();
  if (e === 'pptx' || e === 'ppt' || m.includes('presentation')) return <Presentation size={size} />;
  if (e === 'xlsx' || e === 'xls' || e === 'csv' || m.includes('spreadsheet')) {
    return <FileSpreadsheet size={size} />;
  }
  if (m.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(e)) {
    return <ImageIcon size={size} />;
  }
  if (m.startsWith('video/') || ['mp4', 'mov', 'webm'].includes(e)) return <Film size={size} />;
  if (['zip', 'rar', '7z'].includes(e) || m.includes('zip')) return <Archive size={size} />;
  return <FileText size={size} />;
}

/**
 * Reliable Google Drive Thumbnail Component.
 * Loads permanent Google Drive thumbnail (referrerPolicy="no-referrer"),
 * falling back to stored Drive API thumbnailLink, then a crisp file-type cover.
 */
const DriveCardThumbnail: React.FC<{
  fileId?: string;
  thumbnailUrl?: string;
  mimeType?: string;
  fileExt?: string;
  alt: string;
}> = ({ fileId, thumbnailUrl, mimeType, fileExt, alt }) => {
  const isSubfolder = isFolderMime(mimeType, fileExt);
  const candidates = useMemo(() => {
    const urls: string[] = [];
    if (fileId && !isSubfolder) {
      urls.push(getDriveThumbnailUrl(fileId, 640));
    }
    if (thumbnailUrl && !urls.includes(thumbnailUrl)) {
      urls.push(thumbnailUrl);
    }
    return urls;
  }, [fileId, thumbnailUrl, isSubfolder]);

  const [candidateIndex, setCandidateIndex] = useState(0);
  const activeUrl = candidates[candidateIndex];
  const extLabel = isSubfolder ? 'FOLDER' : (fileExt || 'FILE').toUpperCase();

  if (activeUrl) {
    return (
      <div className="lesson-thumbnail-box has-drive-thumb">
        <img
          src={activeUrl}
          alt={alt}
          className="lesson-drive-thumb-img"
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setCandidateIndex((idx) => idx + 1)}
        />
        <span className="lesson-thumb-ext-badge">{extLabel}</span>
      </div>
    );
  }

  if (fileId || isSubfolder) {
    return (
      <div className="lesson-thumbnail-box drive-icon-fallback">
        <div className="drive-fallback-icon-wrap">{getFileTypeIcon(mimeType, fileExt, 32)}</div>
        <span className="lesson-thumb-ext-badge">{extLabel}</span>
      </div>
    );
  }

  return (
    <div className="lesson-thumbnail-box">
      <div className="landscape-sun-cloud" />
      <div className="landscape-hills" />
      <div className="landscape-hills-front" />
    </div>
  );
};

export const LibraryPage: React.FC<LibraryPageProps> = ({
  theme: _theme,
  selectedLesson = null,
  onSelectLesson,
  searchQuery: initialSearchQuery = '',
  publishedFolders = [],
}) => {
  const [activeYear, setActiveYear] = useState<YearLevel>('second');
  const [activeSemester, setActiveSemester] = useState<Semester>('first');
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [mobileSubjectIndex, setMobileSubjectIndex] = useState(0);
  const [isPreviewLoading, setIsPreviewLoading] = useState(true);

  // Build lesson cards from live published Google Drive folders (falls back to seed lessons only if none published)
  const allLessons = useMemo(() => {
    const livePublished = (publishedFolders || []).filter((f) => f.status === 'published');

    if (livePublished.length === 0) {
      return INITIAL_LESSONS;
    }

    const list: LessonItem[] = [];
    livePublished.forEach((folder) => {
      if (folder.files && folder.files.length > 0) {
        folder.files.forEach((file, idx) => {
          list.push({
            id: `drive-${folder.id}-${file.id}`,
            lessonNumber: idx + 1,
            title: file.name.replace(/\.[^/.]+$/, ''),
            subjectCode: folder.subjectCode || 'ECE',
            subjectName: folder.subjectName || folder.displayName,
            yearLevel: folder.yearLevel,
            semester: folder.semester,
            description: folder.description,
            fileSize: file.sizeFormatted,
            downloadUrl: file.webContentLink || getDriveDownloadUrl(file.id),
            webViewLink: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
            thumbnailUrl: file.thumbnailLink,
            driveFileId: file.id,
            mimeType: file.mimeType,
            fileType: file.fileExtension,
            driveLink: folder.originalUrl,
            lastSyncedAt: folder.lastSyncedAt,
            driveFolderId: folder.driveFolderId,
          });
        });
      } else {
        list.push({
          id: `drive-folder-${folder.id}`,
          lessonNumber: 1,
          title: folder.displayName,
          subjectCode: folder.subjectCode || 'ECE',
          subjectName: folder.subjectName || folder.displayName,
          yearLevel: folder.yearLevel,
          semester: folder.semester,
          description: folder.description,
          fileSize: 'Google Drive Folder',
          webViewLink: folder.originalUrl,
          driveLink: folder.originalUrl,
          mimeType: 'application/vnd.google-apps.folder',
          fileType: 'folder',
          lastSyncedAt: folder.lastSyncedAt,
          driveFolderId: folder.driveFolderId,
        });
      }
    });

    return list;
  }, [publishedFolders]);

  const filteredLessons = useMemo(() => {
    let list = allLessons;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.subjectCode.toLowerCase().includes(q) ||
          l.subjectName.toLowerCase().includes(q) ||
          l.description?.toLowerCase().includes(q) ||
          l.topics?.some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [allLessons, searchTerm]);

  const yearLessons = useMemo(() => {
    return filteredLessons.filter((l) => l.yearLevel === activeYear);
  }, [filteredLessons, activeYear]);

  const semesterSubjects = useMemo(() => {
    const semLessons = yearLessons.filter((l) => l.semester === activeSemester);
    const map = new Map<string, { code: string; name: string; lessons: LessonItem[] }>();

    for (const l of semLessons) {
      if (!map.has(l.subjectCode)) {
        map.set(l.subjectCode, { code: l.subjectCode, name: l.subjectName, lessons: [] });
      }
      map.get(l.subjectCode)!.lessons.push(l);
    }

    return Array.from(map.values());
  }, [yearLessons, activeSemester]);

  const currentMobileSubject = semesterSubjects[mobileSubjectIndex] || semesterSubjects[0];

  const handleSelectCard = (lesson: LessonItem) => {
    setIsPreviewLoading(true);
    onSelectLesson(lesson);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevMobileSubject = () => {
    if (semesterSubjects.length <= 1) return;
    setMobileSubjectIndex((prev) => (prev - 1 + semesterSubjects.length) % semesterSubjects.length);
  };

  const handleNextMobileSubject = () => {
    if (semesterSubjects.length <= 1) return;
    setMobileSubjectIndex((prev) => (prev + 1) % semesterSubjects.length);
  };

  // ============================================================================
  // CLEAN, SINGLE-FILE GOOGLE DRIVE PREVIEW VIEW (No modal, no folder clutter)
  // ============================================================================
  if (selectedLesson) {
    const isFolder = isFolderMime(selectedLesson.mimeType, selectedLesson.fileType);
    const targetId = selectedLesson.driveFileId || selectedLesson.driveFolderId;
    const previewUrl = targetId
      ? getDrivePreviewUrl(targetId, !selectedLesson.driveFileId || isFolder)
      : null;
    const openDriveUrl =
      selectedLesson.webViewLink ||
      selectedLesson.driveLink ||
      (targetId ? `https://drive.google.com/file/d/${targetId}/view` : undefined);
    const downloadUrl =
      !isFolder && (selectedLesson.downloadUrl || (selectedLesson.driveFileId ? getDriveDownloadUrl(selectedLesson.driveFileId) : undefined));

    return (
      <div className="library-page-container">
        <div className="library-reader-shell glass-card">
          {/* Single Minimal Top Bar */}
          <div className="library-reader-bar">
            <div className="library-reader-left">
              <button
                type="button"
                className="library-reader-back"
                onClick={() => onSelectLesson(null)}
                aria-label="Back to E-Library"
              >
                <ArrowLeft size={16} />
                <span>Back</span>
              </button>

              <div className="library-reader-meta">
                <h1 className="library-reader-title" title={selectedLesson.title}>
                  {selectedLesson.title}
                </h1>
                <span className="library-reader-sub">
                  {selectedLesson.subjectCode} • {selectedLesson.subjectName}
                  {selectedLesson.fileSize ? ` • ${selectedLesson.fileSize}` : ''}
                </span>
              </div>
            </div>

            <div className="library-reader-actions">
              {openDriveUrl && (
                <a
                  href={openDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="library-reader-btn secondary"
                >
                  <ExternalLink size={15} />
                  <span>Open in Drive</span>
                </a>
              )}
              {downloadUrl && (
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="library-reader-btn primary"
                >
                  <Download size={15} />
                  <span>Download</span>
                </a>
              )}
            </div>
          </div>

          {/* Distraction-Free Google Drive Preview Frame */}
          {previewUrl ? (
            <div className="library-reader-viewport">
              {isPreviewLoading && (
                <div className="library-reader-loading">
                  <RefreshCw size={22} className="spin" />
                  <span>Loading preview...</span>
                </div>
              )}
              <iframe
                key={previewUrl}
                src={previewUrl}
                title={selectedLesson.title}
                className="library-reader-iframe"
                allow="autoplay"
                onLoad={() => setIsPreviewLoading(false)}
              />
            </div>
          ) : (
            <div className="library-reader-empty">
              <FileText size={32} style={{ opacity: 0.55 }} />
              <p>
                {selectedLesson.description ||
                  'No Google Drive file is linked to this preview item yet.'}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // DEFAULT E-LIBRARY CATALOG VIEW
  // ============================================================================
  return (
    <div className="library-page-container">
      {/* TOP BADGE PILL & SEARCH BAR */}
      <div className="library-header-center">
        <div className="library-top-badge glass-card">
          <h1 className="library-badge-title">E-LIBRARY</h1>
          <p className="library-badge-sub">Find your engineering lesson</p>
        </div>

        <div className="library-search-wrapper">
          <input
            type="text"
            className="library-search-input"
            placeholder="Search all courses & Google Drive files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search courses and lessons"
          />
          <button type="button" className="library-search-btn" aria-label="Search">
            <Search size={20} />
          </button>
        </div>
      </div>

      {/* YEAR LEVEL SELECTOR */}
      <div className="library-year-bar-container">
        <div className="library-year-bar glass-card">
          {YEAR_LEVELS.map((yr) => {
            const isActive = activeYear === yr.id;
            return (
              <button
                key={yr.id}
                type="button"
                className={`year-tab-btn ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveYear(yr.id);
                  setMobileSubjectIndex(0);
                }}
              >
                {yr.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* DESKTOP VIEW */}
      <div className="library-desktop-view">
        <div className="library-semester-group">
          <div className="semester-divider-pill">
            <span className="semester-bar-divider">|</span>
            <span className="semester-divider-text">FIRST SEMESTER</span>
            <span className="semester-bar-divider">|</span>
          </div>

          {getSemesterSubjectBlocks(yearLessons, 'first', handleSelectCard)}
        </div>

        <div className="library-semester-group">
          <div className="semester-divider-pill">
            <span className="semester-bar-divider">|</span>
            <span className="semester-divider-text">SECOND SEMESTER</span>
            <span className="semester-bar-divider">|</span>
          </div>

          {getSemesterSubjectBlocks(yearLessons, 'second', handleSelectCard)}
        </div>
      </div>

      {/* MOBILE VIEW */}
      <div className="library-mobile-view">
        {currentMobileSubject ? (
          <div className="mobile-subject-switcher glass-card">
            <button
              type="button"
              className="mobile-subject-arrow"
              onClick={handlePrevMobileSubject}
              disabled={semesterSubjects.length <= 1}
              aria-label="Previous Subject"
            >
              <ChevronLeft size={22} />
            </button>
            <div className="mobile-subject-info">
              <span className="mobile-subject-name">
                {currentMobileSubject.name} ({currentMobileSubject.code})
              </span>
            </div>
            <button
              type="button"
              className="mobile-subject-arrow"
              onClick={handleNextMobileSubject}
              disabled={semesterSubjects.length <= 1}
              aria-label="Next Subject"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        ) : (
          <div className="mobile-empty-subject glass-card">
            No subjects found matching your filter.
          </div>
        )}

        {currentMobileSubject && (
          <div className="mobile-lesson-grid">
            {currentMobileSubject.lessons.map((lesson) => (
              <div
                key={lesson.id}
                className="mobile-lesson-card glass-card"
                onClick={() => handleSelectCard(lesson)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectCard(lesson);
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <DriveCardThumbnail
                  fileId={lesson.driveFileId}
                  thumbnailUrl={lesson.thumbnailUrl}
                  mimeType={lesson.mimeType}
                  fileExt={lesson.fileType}
                  alt={lesson.title}
                />
                <div className="lesson-info-box">
                  <span className="lesson-number">
                    {lesson.driveFileId ? `FILE #${lesson.lessonNumber}` : `LESSON #${lesson.lessonNumber}`}
                  </span>
                  <span className="lesson-title">{lesson.title}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mobile-semester-bar-wrapper">
          <div className="mobile-semester-bar glass-card">
            <button
              type="button"
              className={`mobile-semester-btn ${activeSemester === 'first' ? 'active' : ''}`}
              onClick={() => {
                setActiveSemester('first');
                setMobileSubjectIndex(0);
              }}
            >
              FIRST SEMESTER
            </button>
            <button
              type="button"
              className={`mobile-semester-btn ${activeSemester === 'second' ? 'active' : ''}`}
              onClick={() => {
                setActiveSemester('second');
                setMobileSubjectIndex(0);
              }}
            >
              SECOND SEMESTER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper component for Desktop subject row with scroll buttons
const SubjectScrollRow: React.FC<{
  subject: { code: string; name: string; lessons: LessonItem[] };
  onSelectLesson: (lesson: LessonItem) => void;
}> = ({ subject, onSelectLesson }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -320, behavior: 'smooth' });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 320, behavior: 'smooth' });
  };

  return (
    <div className="desktop-subject-block glass-card">
      <div className="subject-block-header">
        <h3 className="subject-heading">
          {subject.name} <span className="subject-code-tag">({subject.code})</span>
        </h3>
        <div className="subject-scroll-controls">
          <button
            type="button"
            className="subject-arrow-btn"
            onClick={scrollLeft}
            aria-label="Scroll left"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="subject-arrow-btn"
            onClick={scrollRight}
            aria-label="Scroll right"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="desktop-cards-track" ref={scrollRef}>
        {subject.lessons.map((lesson) => (
          <div
            key={lesson.id}
            className="desktop-lesson-card"
            onClick={() => onSelectLesson(lesson)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectLesson(lesson);
              }
            }}
            role="button"
            tabIndex={0}
          >
            <DriveCardThumbnail
              fileId={lesson.driveFileId}
              thumbnailUrl={lesson.thumbnailUrl}
              mimeType={lesson.mimeType}
              fileExt={lesson.fileType}
              alt={lesson.title}
            />
            <div className="lesson-info-box">
              <span className="lesson-number">
                {lesson.driveFileId ? `FILE #${lesson.lessonNumber}` : `LESSON #${lesson.lessonNumber}`}
              </span>
              <span className="lesson-title">{lesson.title}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

function getSemesterSubjectBlocks(
  lessons: LessonItem[],
  semester: Semester,
  onSelectLesson: (lesson: LessonItem) => void
) {
  const semLessons = lessons.filter((l) => l.semester === semester);
  if (semLessons.length === 0) {
    return (
      <div className="empty-semester-notice glass-card">
        No modules currently listed for this semester.
      </div>
    );
  }

  const map = new Map<string, { code: string; name: string; lessons: LessonItem[] }>();
  for (const l of semLessons) {
    if (!map.has(l.subjectCode)) {
      map.set(l.subjectCode, { code: l.subjectCode, name: l.subjectName, lessons: [] });
    }
    map.get(l.subjectCode)!.lessons.push(l);
  }

  return (
    <div className="semester-subject-rows">
      {Array.from(map.values()).map((sub) => (
        <SubjectScrollRow key={sub.code} subject={sub} onSelectLesson={onSelectLesson} />
      ))}
    </div>
  );
}
