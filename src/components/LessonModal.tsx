import React, { useState } from 'react';
import {
  X,
  Download,
  CheckCircle,
  FileText,
  Clock,
  Sparkles,
  Share2,
} from 'lucide-react';
import type { LessonItem } from '../types';

interface LessonModalProps {
  lesson: LessonItem | null;
  onClose: () => void;
}

export const LessonModal: React.FC<LessonModalProps> = ({ lesson, onClose }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadComplete, setDownloadComplete] = useState(false);

  if (!lesson) return null;

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      setDownloadComplete(true);
      setTimeout(() => setDownloadComplete(false), 3000);
    }, 1200);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card lesson-detail-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lesson-modal-title"
      >
        {/* Header */}
        <div className="modal-header">
          <div>
            <div className="lesson-badge-row">
              <span className="announcement-badge">
                {lesson.subjectCode} • {lesson.subjectName}
              </span>
              <span className="lesson-sem-pill">
                {lesson.yearLevel.toUpperCase()} YEAR • {lesson.semester.toUpperCase()} SEM
              </span>
            </div>
            <h3 id="lesson-modal-title" className="modal-title" style={{ marginTop: '0.4rem' }}>
              Lesson {lesson.lessonNumber}: {lesson.title}
            </h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Thumbnail Hero Graphic */}
        <div className="lesson-modal-hero">
          <div className="landscape-sun-cloud" />
          <div className="landscape-hills" />
          <div className="landscape-hills-front" />
          <div className="lesson-hero-overlay">
            <span className="lesson-hero-tag">MODULE #{lesson.lessonNumber}</span>
          </div>
        </div>

        {/* Body content */}
        <div className="lesson-modal-body">
          <h4 className="lesson-section-subtitle">Overview & Description</h4>
          <p className="lesson-desc-text">
            {lesson.description ||
              'This module presents fundamental principles, circuit derivations, and practical design methodologies in electronics engineering.'}
          </p>

          {lesson.topics && lesson.topics.length > 0 && (
            <>
              <h4 className="lesson-section-subtitle" style={{ marginTop: '1rem' }}>
                Key Syllabus Topics Covered
              </h4>
              <ul className="lesson-topics-list">
                {lesson.topics.map((t, idx) => (
                  <li key={idx} className="lesson-topic-item">
                    <CheckCircle size={16} className="topic-icon" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <div className="lesson-specs-row">
            <div className="spec-pill">
              <FileText size={14} />
              <span>Format: PDF / Lecture Slides</span>
            </div>
            <div className="spec-pill">
              <Clock size={14} />
              <span>Est. Study Time: 2.5 Hours</span>
            </div>
            <div className="spec-pill">
              <Sparkles size={14} />
              <span>Size: {lesson.fileSize || '4.5 MB'}</span>
            </div>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            Curated by JIECEP PUP-MC Academic Affairs
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Lesson link copied to clipboard!');
                }
              }}
            >
              <Share2 size={16} /> Share
            </button>
            <button
              type="button"
              className="primary-btn"
              onClick={handleDownload}
              disabled={downloading}
            >
              <Download size={16} />
              {downloading
                ? 'Preparing Download...'
                : downloadComplete
                ? 'Downloaded ✓'
                : `Download Lesson (${lesson.fileSize || 'PDF'})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
