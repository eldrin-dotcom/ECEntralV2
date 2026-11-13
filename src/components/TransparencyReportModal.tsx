import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Download,
  Calendar,
  DollarSign,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';
import type { TransparencyReportItem } from '../types';
import { MagnifyingEyeIcon } from './TransparencyPage';

interface TransparencyReportModalProps {
  report: TransparencyReportItem | null;
  onClose: () => void;
}

export const TransparencyReportModal: React.FC<TransparencyReportModalProps> = ({
  report,
  onClose,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadComplete, setDownloadComplete] = useState(false);

  if (!report) return null;

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      setDownloadComplete(true);
      setTimeout(() => setDownloadComplete(false), 3000);
    }, 1200);
  };

  const isFinancial = report.type === 'financial';

  return (
    <div className="modal-overlay" onClick={onClose}>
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
              <h3 id="transparency-modal-title" className="modal-title" style={{ marginTop: '0.3rem' }}>
                {report.title}
              </h3>
            </div>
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

        {/* Body */}
        <div className="report-modal-body">
          <h4 className="report-section-heading">Executive Summary & Scope</h4>
          <p className="report-summary-text">{report.summary}</p>

          {report.highlights && report.highlights.length > 0 && (
            <>
              <h4 className="report-section-heading" style={{ marginTop: '1rem' }}>
                Key Certified Highlights & Findings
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
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            Document Reference: TRP-{report.id.toUpperCase()} • PUP-MC JIECEP
          </div>
          <button
            type="button"
            className="primary-btn"
            onClick={handleDownload}
            disabled={downloading}
          >
            <Download size={16} />
            {downloading
              ? 'Generating PDF Statement...'
              : downloadComplete
              ? 'Statement Saved ✓'
              : `Download Official PDF (${report.pdfSize || 'Audit Copy'})`}
          </button>
        </div>
      </div>
    </div>
  );
};
