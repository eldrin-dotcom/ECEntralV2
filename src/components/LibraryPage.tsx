import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { LessonItem, YearLevel, Semester, ThemeMode } from '../types';
import { INITIAL_LESSONS } from '../data/libraryData';

interface LibraryPageProps {
  theme: ThemeMode;
  onSelectLesson: (lesson: LessonItem) => void;
  searchQuery?: string;
}

const YEAR_LEVELS: { id: YearLevel; label: string }[] = [
  { id: 'first', label: 'FIRST YEAR' },
  { id: 'second', label: 'SECOND YEAR' },
  { id: 'third', label: 'THIRD YEAR' },
  { id: 'fourth', label: 'FOURTH YEAR' },
];

export const LibraryPage: React.FC<LibraryPageProps> = ({
  theme: _theme,
  onSelectLesson,
  searchQuery: initialSearchQuery = '',
}) => {
  const [activeYear, setActiveYear] = useState<YearLevel>('second');
  const [activeSemester, setActiveSemester] = useState<Semester>('first');
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [mobileSubjectIndex, setMobileSubjectIndex] = useState(0);

  // Group lessons by year, semester, and subject code
  const filteredLessons = useMemo(() => {
    let list = INITIAL_LESSONS;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.subjectCode.toLowerCase().includes(q) ||
          l.subjectName.toLowerCase().includes(q) ||
          l.topics?.some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [searchTerm]);

  // Lessons specific to selected year
  const yearLessons = useMemo(() => {
    return filteredLessons.filter((l) => l.yearLevel === activeYear);
  }, [filteredLessons, activeYear]);

  // Subjects in the current year and semester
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

  // Active subject for mobile carousel view
  const currentMobileSubject = semesterSubjects[mobileSubjectIndex] || semesterSubjects[0];

  const handlePrevMobileSubject = () => {
    if (semesterSubjects.length <= 1) return;
    setMobileSubjectIndex((prev) => (prev - 1 + semesterSubjects.length) % semesterSubjects.length);
  };

  const handleNextMobileSubject = () => {
    if (semesterSubjects.length <= 1) return;
    setMobileSubjectIndex((prev) => (prev + 1) % semesterSubjects.length);
  };

  return (
    <div className="library-page-container">
      {/* ======================================================================
          TOP BADGE PILL & SEARCH BAR (Matching Mockup 1.png)
          ====================================================================== */}
      <div className="library-header-center">
        {/* Pill Badge */}
        <div className="library-top-badge glass-card">
          <h1 className="library-badge-title">E-LIBRARY</h1>
          <p className="library-badge-sub">Find your engineering lesson</p>
        </div>

        {/* Global Search Input */}
        <div className="library-search-wrapper">
          <input
            type="text"
            className="library-search-input"
            placeholder="Search all courses file..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search courses and lessons"
          />
          <button type="button" className="library-search-btn" aria-label="Search">
            <Search size={20} />
          </button>
        </div>
      </div>

      {/* ======================================================================
          YEAR LEVEL SELECTOR (Desktop Tabs & Mobile Segmented Bar)
          ====================================================================== */}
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

      {/* ======================================================================
          DESKTOP VIEW: Multi-Subject Rows with Horizontal Carousels
          ====================================================================== */}
      <div className="library-desktop-view">
        {/* Semester 1 Section */}
        <div className="library-semester-group">
          <div className="semester-divider-pill">
            <span className="semester-bar-divider">|</span>
            <span className="semester-divider-text">FIRST SEMESTER</span>
            <span className="semester-bar-divider">|</span>
          </div>

          {getSemesterSubjectBlocks(yearLessons, 'first', onSelectLesson)}
        </div>

        {/* Semester 2 Section */}
        <div className="library-semester-group">
          <div className="semester-divider-pill">
            <span className="semester-bar-divider">|</span>
            <span className="semester-divider-text">SECOND SEMESTER</span>
            <span className="semester-bar-divider">|</span>
          </div>

          {getSemesterSubjectBlocks(yearLessons, 'second', onSelectLesson)}
        </div>
      </div>

      {/* ======================================================================
          MOBILE VIEW: Subject Switcher Arrow + 2-Column Grid + Bottom Semester Bar
          (Faithfully matching Mobile Mockup: (DARK MODE)_20261025_235800_0001.png)
          ====================================================================== */}
      <div className="library-mobile-view">
        {/* Subject Switcher Row */}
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
            No subjects found matching your search.
          </div>
        )}

        {/* 2-Column Lesson Cards Grid */}
        {currentMobileSubject && (
          <div className="mobile-lesson-grid">
            {currentMobileSubject.lessons.map((lesson) => (
              <div
                key={lesson.id}
                className="mobile-lesson-card glass-card"
                onClick={() => onSelectLesson(lesson)}
                role="button"
                tabIndex={0}
              >
                <div className="lesson-thumbnail-box">
                  <div className="landscape-sun-cloud" />
                  <div className="landscape-hills" />
                  <div className="landscape-hills-front" />
                </div>
                <div className="lesson-info-box">
                  <span className="lesson-number">LESSON #{lesson.lessonNumber}</span>
                  <span className="lesson-title">{lesson.title}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Semester Segmented Bar */}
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
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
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
            role="button"
            tabIndex={0}
          >
            <div className="lesson-thumbnail-box">
              <div className="landscape-sun-cloud" />
              <div className="landscape-hills" />
              <div className="landscape-hills-front" />
            </div>
            <div className="lesson-info-box">
              <span className="lesson-number">LESSON #{lesson.lessonNumber}</span>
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
        <SubjectScrollRow
          key={sub.code}
          subject={sub}
          onSelectLesson={onSelectLesson}
        />
      ))}
    </div>
  );
}
