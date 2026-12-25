import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Download,
  ExternalLink,
  Calendar,
  DollarSign,
  CheckCircle2,
  FileCheck2,
  AlertCircle,
  Eye,
} from 'lucide-react';
import type { TransparencyReportItem } from '../types';
import { MagnifyingEyeIcon } from './TransparencyPage';
import {
  extractDriveFileId,
  getDrivePreviewUrl,
  getDriveDownloadUrl,
} from '../services/googleDriveService';

interface TransparencyReportModalProps {
  report: TransparencyReportItem | null;
  onClose: () => void;
}

function getSafeDocumentUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return null;
}

function isImageDocument(url?: string | null): boolean {
  if (!url) return false;
  return /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(url);
}

export const TransparencyReportModal: React.FC<TransparencyReportModalProps> = ({
  report,
  onClose,
}) => {
  const [showDocPreview, setShowDocPreview] = useState(false);

  if (!report) return null;

  const isFinancial = report.type === 'financial';
  const safePdfUrl = getSafeDocumentUrl(report.pdfUrl);
  const driveFileId = safePdfUrl ? extractDriveFileId(safePdfUrl) : null;
  const isImage = isImageDocument(safePdfUrl);

  const inlinePreviewUrl = driveFileId
    ? getDrivePreviewUrl(driveFileId, false)
    : safePdfUrl && !isImage
    ? safePdfUrl
    : null;

  const downloadHref = driveFileId ? getDriveDownloadUrl(driveFileId) : safePdfUrl;

  const handleClose = () => {
    setShowDocPreview(false);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div
        className="modal-card transparency-detail-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="transparency-modal-title"
      >
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div className="report-modal-icon-badge">
              <MagnifyingEyeIcon size={36} />
            </div>
            <div>
              <span className="announcement-badge">
                {isFinancial ? 'OFFICIAL FINANCIAL AUDIT' : 'OFFICIAL ACCOMPLISHMENT REPORT'}
              </span>
              <h3
                id="transparency-modal-title"
                className="modal-title"
                style={{ marginTop: '0.3rem' }}
              >
                {report.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={handleClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Key Info Banner */}
        <div className="report-info-banner glass-card">
          <div className="report-meta-item">
            <Calendar size={16} className="report-meta-icon" />
            <div>
              <span className="report-meta-label">REPORTING PERIOD</span>
              <span className="report-meta-val">{report.period}</span>
            </div>
          </div>

          <div className="report-meta-item">
            <FileCheck2 size={16} className="report-meta-icon" />
            <div>
              <span className="report-meta-label">DATE PUBLISHED</span>
              <span className="report-meta-val">{report.date}</span>
            </div>
          </div>

          {report.amount && (
            <div className="report-meta-item">
              <DollarSign size={16} className="report-meta-icon" />
              <div>
                <span className="report-meta-label">TOTAL DISBURSEMENT</span>
                <span className="report-meta-val highlight">{report.amount}</span>
              </div>
            </div>
          )}
        </div>

        {/* Optional Inline Document / Image Preview */}
        {safePdfUrl && showDocPreview && (
          <div className="trp-modal-doc-preview">
            {isImage ? (
              <img
                src={safePdfUrl}
                alt={report.title}
                className="trp-modal-preview-img"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
              />
            ) : inlinePreviewUrl ? (
              <iframe
                src={inlinePreviewUrl}
                title={`Document preview for ${report.title}`}
                className="trp-modal-preview-iframe"
                allow="autoplay"
              />
            ) : null}
          </div>
        )}

        {/* Body */}
        <div className="report-modal-body">
          <h4 className="report-section-heading">Executive Summary &amp; Scope</h4>
          <p className="report-summary-text">{report.summary}</p>

          {report.highlights && report.highlights.length > 0 && (
            <>
              <h4 className="report-section-heading" style={{ marginTop: '1rem' }}>
                Key Certified Highlights &amp; Findings
              </h4>
              <ul className="report-highlights-list">
                {report.highlights.map((h, idx) => (
                  <li key={idx} className="report-highlight-item">
                    <CheckCircle2 size={16} className="highlight-check-icon" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* Certified Signatories */}
          {report.signatories && report.signatories.length > 0 && (
            <div className="report-signatories-box glass-card">
              <div className="signatories-header">
                <ShieldCheck size={18} className="shield-icon" />
                <span>Certified Official Signatories</span>
              </div>
              <div className="signatories-grid">
                {report.signatories.map((sig, idx) => (
                  <div key={idx} className="signatory-pill">
                    <div className="sig-badge">✓ VERIFIED</div>
                    <span className="sig-name">{sig}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="modal-footer"
          style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}
        >
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            Document Reference: TRP-{report.id.toUpperCase()} • JIECEP PUP-MC
          </div>

          {safePdfUrl ? (
            <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setShowDocPreview((prev) => !prev)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Eye size={15} />
                <span>{showDocPreview ? 'Hide Preview' : 'Preview File'}</span>
              </button>
              <a
                href={safePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ghost-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  textDecoration: 'none',
                }}
              >
                <ExternalLink size={15} />
                <span>Open</span>
              </a>
              <a
                href={downloadHref || safePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="primary-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  textDecoration: 'none',
                }}
              >
                <Download size={16} />
                <span>Download {report.pdfSize ? `(${report.pdfSize})` : 'Document'}</span>
              </a>
            </div>
          ) : (
            <button
              type="button"
              className="ghost-btn"
              disabled
              title="No PDF or document file has been attached to this record yet"
              style={{
                opacity: 0.65,
                cursor: 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <AlertCircle size={15} />
              <span>File Not Yet Attached</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
