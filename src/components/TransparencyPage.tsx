import React, { useState, useMemo } from 'react';
import {
  Search,
  ShieldCheck,
  Calendar,
  FileText,
  TrendingUp,
  ArrowRight,
  FileCheck2,
  X,
} from 'lucide-react';
import type { TransparencyReportItem, ThemeMode } from '../types';
import {
  extractDriveFileId,
  getDriveThumbnailUrl,
} from '../services/googleDriveService';

interface TransparencyPageProps {
  theme: ThemeMode;
  onSelectReport: (report: TransparencyReportItem) => void;
  searchQuery?: string;
  reports?: TransparencyReportItem[];
}

// Custom Magnifying Glass with Eye Icon (exported for modal & fallback cover)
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
    <circle
      cx="42"
      cy="42"
      r="32"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      fill="rgba(255, 255, 255, 0.04)"
    />
    <path d="M65 65 L88 88" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
    <path
      d="M26 42 Q42 27 58 42 Q42 57 26 42 Z"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx="42" cy="42" r="6" fill="currentColor" />
  </svg>
);

function isImageUrl(url?: string): boolean {
  if (!url) return false;
  return /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(url.trim());
}

function isPdfUrl(url?: string): boolean {
  if (!url) return false;
  return /\.pdf(\?.*)?$/i.test(url.trim());
}

/**
 * Renders an automatic thumbnail from the report's attached file:
 * 1. Google Drive file URL -> live Google Drive first-page thumbnail
 * 2. Uploaded image URL -> crisp cover image
 * 3. Direct PDF file URL (e.g. Supabase Storage) -> live first-page PDF render
 * 4. Fallback -> branded TransparEnCE document cover
 */
const ReportFileThumbnail: React.FC<{ report: TransparencyReportItem }> = ({ report }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const driveFileId = extractDriveFileId(report.pdfUrl);
  const directImage = isImageUrl(report.pdfUrl) ? report.pdfUrl?.trim() : null;
  const directPdf = !driveFileId && isPdfUrl(report.pdfUrl) ? report.pdfUrl?.trim() : null;
  const thumbSrc = driveFileId
    ? getDriveThumbnailUrl(driveFileId, 640)
    : directImage;

  const isFinancial = report.type === 'financial';
  const fileBadge = driveFileId
    ? 'DRIVE PDF'
    : directPdf
    ? 'PDF FILE'
    : directImage
    ? 'DOCUMENT'
    : isFinancial
    ? 'AUDIT'
    : 'REPORT';

  if (thumbSrc && !imgFailed) {
    return (
      <div className="trp-card-thumb has-media">
        <img
          src={thumbSrc}
          alt={report.title}
          className="trp-thumb-img"
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
        <span className={`trp-thumb-badge ${isFinancial ? 'financial' : 'accomplishment'}`}>
          {fileBadge}
        </span>
      </div>
    );
  }

  if (directPdf) {
    return (
      <div className="trp-card-thumb has-pdf-frame">
        <iframe
          src={`${directPdf}#page=1&toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
          title={`Preview of ${report.title}`}
          className="trp-thumb-pdf-frame"
          loading="lazy"
          tabIndex={-1}
        />
        <div className="trp-thumb-pdf-shield" aria-hidden="true" />
        <span className={`trp-thumb-badge ${isFinancial ? 'financial' : 'accomplishment'}`}>
          PDF FILE
        </span>
      </div>
    );
  }

  return (
    <div className={`trp-card-thumb fallback ${isFinancial ? 'financial' : 'accomplishment'}`}>
      <div className="trp-fallback-icon">
        <MagnifyingEyeIcon size={46} />
      </div>
      <span className="trp-fallback-period">{report.period}</span>
      <span className={`trp-thumb-badge ${isFinancial ? 'financial' : 'accomplishment'}`}>
        {fileBadge}
      </span>
    </div>
  );
};

const ReportCard: React.FC<{
  report: TransparencyReportItem;
  onSelect: (report: TransparencyReportItem) => void;
}> = ({ report, onSelect }) => {
  const isFinancial = report.type === 'financial';

  return (
    <article
      className="trp-report-card glass-card"
      onClick={() => onSelect(report)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(report);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View ${report.title}`}
    >
      <ReportFileThumbnail report={report} />

      <div className="trp-card-body">
        <div className="trp-card-meta">
          <span className="trp-meta-date">
            <Calendar size={12} /> {report.date}
          </span>
          {report.pdfSize && <span className="trp-meta-size">{report.pdfSize}</span>}
        </div>

        <h3 className="trp-card-title" title={report.title}>
          {report.title}
        </h3>

        <p className="trp-card-summary">{report.summary}</p>

        <div className="trp-card-footer">
          {isFinancial && report.amount ? (
            <span className="trp-amount-pill">{report.amount}</span>
          ) : (
            <span className="trp-period-tag">{report.period}</span>
          )}
          <span className="trp-open-cue">
            View <ArrowRight size={14} />
          </span>
        </div>
      </div>
    </article>
  );
};

const EMPTY_REPORTS: TransparencyReportItem[] = [];

export const TransparencyPage: React.FC<TransparencyPageProps> = ({
  theme: _theme,
  onSelectReport,
  searchQuery: initialSearchQuery = '',
  reports,
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [activeFilter, setActiveFilter] = useState<'all' | 'accomplishment' | 'financial'>('all');

  const sourceReports = reports ?? EMPTY_REPORTS;

  const filteredReports = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sourceReports.filter((r) => {
      if (activeFilter !== 'all' && r.type !== activeFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.period.toLowerCase().includes(q) ||
        (r.amount && r.amount.toLowerCase().includes(q))
      );
    });
  }, [sourceReports, searchTerm, activeFilter]);

  const accomplishmentReports = filteredReports.filter((r) => r.type === 'accomplishment');
  const financialReports = filteredReports.filter((r) => r.type === 'financial');

  const totalAcc = sourceReports.filter((r) => r.type === 'accomplishment').length;
  const totalFin = sourceReports.filter((r) => r.type === 'financial').length;

  return (
    <div className="transparency-page-container">
      {/* Top Badge Pill, Search & Category Filter */}
      <div className="trp-hero-header">
        <div className="transparency-header-pill glass-card">
          <h1 className="transparency-pill-title">TRANSPARENCE</h1>
        </div>
        <p className="trp-hero-sub">
          Certified accomplishment records, liquidation audits, and financial statements of JIECEP
          PUP Maragondon Campus.
        </p>

        <div className="trp-controls-bar glass-card">
          <div className="trp-search-box">
            <Search size={17} className="trp-search-icon" />
            <input
              type="text"
              className="trp-search-input"
              placeholder="Search reports, periods, or audit records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search transparency reports"
            />
            {searchTerm && (
              <button
                type="button"
                className="trp-clear-btn"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="trp-filter-pills" role="tablist" aria-label="Filter report category">
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'all'}
              className={`trp-filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All ({sourceReports.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'accomplishment'}
              className={`trp-filter-btn ${activeFilter === 'accomplishment' ? 'active' : ''}`}
              onClick={() => setActiveFilter('accomplishment')}
            >
              Accomplishment ({totalAcc})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'financial'}
              className={`trp-filter-btn ${activeFilter === 'financial' ? 'active' : ''}`}
              onClick={() => setActiveFilter('financial')}
            >
              Financial ({totalFin})
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: ACCOMPLISHMENT REPORTS */}
      {(activeFilter === 'all' || activeFilter === 'accomplishment') && (
        <section className="trp-group-section" aria-label="Accomplishment Reports">
          <div className="trp-section-heading-row">
            <div className="trp-section-title-wrap">
              <FileCheck2 size={20} className="trp-section-icon" />
              <h2 className="trp-section-heading">Accomplishment Reports</h2>
              <span className="trp-count-chip">{accomplishmentReports.length}</span>
            </div>
          </div>

          {accomplishmentReports.length > 0 ? (
            <div className="trp-cards-grid">
              {accomplishmentReports.map((report) => (
                <ReportCard key={report.id} report={report} onSelect={onSelectReport} />
              ))}
            </div>
          ) : (
            <div className="trp-empty-state glass-card">
              <FileText size={28} style={{ opacity: 0.5 }} />
              <span>
                {sourceReports.length === 0
                  ? 'No accomplishment reports have been published yet.'
                  : 'No accomplishment reports match your current filter.'}
              </span>
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: FINANCIAL REPORTS */}
      {(activeFilter === 'all' || activeFilter === 'financial') && (
        <section className="trp-group-section" aria-label="Financial Reports">
          <div className="trp-section-heading-row">
            <div className="trp-section-title-wrap">
              <TrendingUp size={20} className="trp-section-icon financial" />
              <h2 className="trp-section-heading">Financial &amp; Liquidation Reports</h2>
              <span className="trp-count-chip">{financialReports.length}</span>
            </div>
          </div>

          {financialReports.length > 0 ? (
            <div className="trp-cards-grid">
              {financialReports.map((report) => (
                <ReportCard key={report.id} report={report} onSelect={onSelectReport} />
              ))}
            </div>
          ) : (
            <div className="trp-empty-state glass-card">
              <FileText size={28} style={{ opacity: 0.5 }} />
              <span>
                {sourceReports.length === 0
                  ? 'No financial or liquidation reports have been published yet.'
                  : 'No financial reports match your current filter.'}
              </span>
            </div>
          )}
        </section>
      )}

      {/* Public Accountability Pledge */}
      <div className="transparency-footer-pledge glass-card">
        <ShieldCheck size={20} className="pledge-icon" />
        <p className="pledge-text">
          TransparEnCE publishes accomplishment records, financial statements, and liquidation
          documents reviewed by JIECEP PUP-MC student auditors and faculty advisers.
        </p>
      </div>
    </div>
  );
};
