import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import type { TransparencyReportItem, ThemeMode } from '../types';
import { INITIAL_TRANSPARENCY_REPORTS } from '../data/transparencyData';

interface TransparencyPageProps {
  theme: ThemeMode;
  onSelectReport: (report: TransparencyReportItem) => void;
  searchQuery?: string;
}

// Custom Magnifying Glass with Eye Icon inside matching the exact design mockup
export const MagnifyingEyeIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 54,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`magnifying-eye-svg ${className}`}
    aria-hidden="true"
  >
    {/* Outer magnifying lens rim */}
    <circle
      cx="42"
      cy="42"
      r="32"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      fill="rgba(255, 255, 255, 0.04)"
    />
    {/* Magnifier handle */}
    <path
      d="M65 65 L88 88"
      stroke="currentColor"
      strokeWidth="8"
      strokeLinecap="round"
    />
    {/* Stylized Eye inside lens */}
    <path
      d="M26 42 Q42 27 58 42 Q42 57 26 42 Z"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Pupil */}
    <circle
      cx="42"
      cy="42"
      r="6"
      fill="currentColor"
    />
  </svg>
);

export const TransparencyPage: React.FC<TransparencyPageProps> = ({
  theme: _theme,
  onSelectReport,
  searchQuery = '',
}) => {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 1024
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const query = searchQuery.trim().toLowerCase();

  const filteredReports = INITIAL_TRANSPARENCY_REPORTS.filter((r) => {
    if (!query) return true;
    return (
      r.title.toLowerCase().includes(query) ||
      r.summary.toLowerCase().includes(query) ||
      r.period.toLowerCase().includes(query)
    );
  });

  const accomplishmentReports = filteredReports.filter(
    (r) => r.type === 'accomplishment'
  );
  const financialReports = filteredReports.filter(
    (r) => r.type === 'financial'
  );

  // Carousel Indices
  const [accIndex, setAccIndex] = useState(0);
  const [finIndex, setFinIndex] = useState(0);

  const visibleCount = isMobile ? 2 : 5;

  const handlePrevAcc = () => {
    if (accomplishmentReports.length === 0) return;
    setAccIndex((prev) => (prev - 1 + accomplishmentReports.length) % accomplishmentReports.length);
  };
  const handleNextAcc = () => {
    if (accomplishmentReports.length === 0) return;
    setAccIndex((prev) => (prev + 1) % accomplishmentReports.length);
  };

  const handlePrevFin = () => {
    if (financialReports.length === 0) return;
    setFinIndex((prev) => (prev - 1 + financialReports.length) % financialReports.length);
  };
  const handleNextFin = () => {
    if (financialReports.length === 0) return;
    setFinIndex((prev) => (prev + 1) % financialReports.length);
  };

  // Slice visible items
  const visibleAccomplishments = Array.from({
    length: Math.min(accomplishmentReports.length, visibleCount),
  }).map((_, i) => accomplishmentReports[(accIndex + i) % accomplishmentReports.length]);

  const visibleFinancials = Array.from({
    length: Math.min(financialReports.length, visibleCount),
  }).map((_, i) => financialReports[(finIndex + i) % financialReports.length]);

  return (
    <div className="transparency-page-container">
      {/* ======================================================================
          SECTION 1: ACCOMPLISHMENT REPORTS (Matching Mockup)
          ====================================================================== */}
      <section className="transparency-section" aria-label="Accomplishment Reports">
        {/* Glass Header Pill */}
        <div className="transparency-header-pill glass-card">
          <h2 className="transparency-pill-title">ACCOMPLISHMENT REPORT</h2>
        </div>

        {/* Carousel Container */}
        <div className="transparency-carousel-wrapper">
          {/* Left Arrow */}
          <button
            type="button"
            className="transparency-nav-arrow left"
            onClick={handlePrevAcc}
            title="Previous Accomplishments"
            aria-label="Previous Accomplishments"
          >
            <ChevronLeft size={isMobile ? 32 : 44} strokeWidth={1.5} />
          </button>

          {/* Cards Track */}
          <div className="transparency-cards-row">
            {visibleAccomplishments.map((report, idx) => (
              <div
                key={`${report.id}-${idx}`}
                className="transparency-card-unit"
                onClick={() => onSelectReport(report)}
                role="button"
                tabIndex={0}
                aria-label={`View ${report.title}`}
              >
                {/* Rounded Glass Icon Card */}
                <div className="transparency-icon-box glass-card">
                  <MagnifyingEyeIcon size={isMobile ? 48 : 64} />
                </div>
                {/* Pill Title Tag Underneath */}
                <div className="transparency-card-title-pill glass-card">
                  <span className="title-text" title={report.title}>
                    {report.title}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            className="transparency-nav-arrow right"
            onClick={handleNextAcc}
            title="Next Accomplishments"
            aria-label="Next Accomplishments"
          >
            <ChevronRight size={isMobile ? 32 : 44} strokeWidth={1.5} />
          </button>
        </div>
      </section>

      {/* ======================================================================
          SECTION 2: FINANCIAL REPORTS (Matching Mockup)
          ====================================================================== */}
      <section className="transparency-section" aria-label="Financial Reports">
        {/* Glass Header Pill */}
        <div className="transparency-header-pill glass-card">
          <h2 className="transparency-pill-title">FINANCIAL REPORTS</h2>
        </div>

        {/* Carousel Container */}
        <div className="transparency-carousel-wrapper">
          {/* Left Arrow */}
          <button
            type="button"
            className="transparency-nav-arrow left"
            onClick={handlePrevFin}
            title="Previous Financial Reports"
            aria-label="Previous Financial Reports"
          >
            <ChevronLeft size={isMobile ? 32 : 44} strokeWidth={1.5} />
          </button>

          {/* Cards Track */}
          <div className="transparency-cards-row">
            {visibleFinancials.map((report, idx) => (
              <div
                key={`${report.id}-${idx}`}
                className="transparency-card-unit"
                onClick={() => onSelectReport(report)}
                role="button"
                tabIndex={0}
                aria-label={`View ${report.title}`}
              >
                {/* Rounded Glass Icon Card */}
                <div className="transparency-icon-box glass-card">
                  <MagnifyingEyeIcon size={isMobile ? 48 : 64} />
                </div>
                {/* Pill Title Tag Underneath */}
                <div className="transparency-card-title-pill glass-card">
                  <span className="title-text" title={report.title}>
                    {report.title}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            className="transparency-nav-arrow right"
            onClick={handleNextFin}
            title="Next Financial Reports"
            aria-label="Next Financial Reports"
          >
            <ChevronRight size={isMobile ? 32 : 44} strokeWidth={1.5} />
          </button>
        </div>
      </section>

      {/* Public Accountability Pledge Sub-Banner */}
      <div className="transparency-footer-pledge glass-card">
        <ShieldCheck size={20} className="pledge-icon" />
        <p className="pledge-text">
          TransparEnCE is our public commitment to zero fiscal opacity. Every financial statement,
          liquidation voucher, and activity receipt is verified by student auditors and faculty advisers.
        </p>
      </div>
    </div>
  );
};
