import React from 'react';
import {
  X,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
  AlertCircle,
  RotateCcw,
  Package,
} from 'lucide-react';
import type { EceShareItem, DutyOfficer } from '../types';

interface EceShareModalProps {
  item: EceShareItem | null;
  isOpenRequestForm?: boolean;
  borrowFormUrl?: string;
  returnFormUrl?: string;
  dutyOfficer?: DutyOfficer;
  onClose: () => void;
}

function getConfiguredFormUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
  // Ignore bare unconfigured defaults like https://forms.gle or https://forms.gle/
  if (/^https?:\/\/(forms\.gle|docs\.google\.com\/forms)\/?$/i.test(trimmed)) return null;
  return trimmed;
}

export const EceShareModal: React.FC<EceShareModalProps> = ({
  item,
  isOpenRequestForm = false,
  borrowFormUrl,
  returnFormUrl,
  dutyOfficer,
  onClose,
}) => {
  if (!item && !isOpenRequestForm) return null;

  const isItemUnavailable = Boolean(item && item.status !== 'available');
  const activeBorrowUrl = getConfiguredFormUrl(borrowFormUrl);
  const activeReturnUrl = getConfiguredFormUrl(returnFormUrl);

  const statusText =
    item?.status === 'available'
      ? 'AVAILABLE FOR BORROWING'
      : item?.status === 'maintenance'
      ? 'UNDER MAINTENANCE'
      : 'CURRENTLY LOANED OUT';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card ece-share-detail-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ece-share-modal-title"
      >
        {/* Header */}
        <div className="modal-header">
          <div>
            <span className="announcement-badge">
              {item ? `${item.category} • ${item.code}` : 'ECE-SHARE OFFICIAL REQUISITION'}
            </span>
            <h3 id="ece-share-modal-title" className="modal-title" style={{ marginTop: '0.4rem' }}>
              {item ? item.name : 'Equipment & Hardware Borrowing Requisition'}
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

        {/* Item Detail Section */}
        {item && (
          <div className="share-item-details-box">
            {item.imageUrl && (
              <div style={{ marginBottom: '1rem', borderRadius: '14px', overflow: 'hidden', maxHeight: '220px' }}>
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}

            <div className="item-status-banner glass-card">
              <div className="status-indicator-group">
                <span className={`status-dot ${item.status}`} />
                <span className="status-label">STATUS: {statusText}</span>
              </div>
              <div className="location-group">
                <MapPin size={16} />
                <span>{item.location || 'ECE Laboratory, PUP Maragondon Campus'}</span>
              </div>
            </div>

            {typeof item.quantity === 'number' && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.84rem',
                  color: 'var(--text-dim)',
                  marginBottom: '0.6rem',
                }}
              >
                <Package size={15} />
                <span>Inventory Units Tracked: <strong>{item.quantity}</strong></span>
              </div>
            )}

            <p className="item-description-text">{item.description}</p>

            {item.specs && item.specs.length > 0 && (
              <div className="item-specs-container">
                <h4 className="specs-heading">Technical Specifications & Package Items</h4>
                <ul className="specs-list">
                  {item.specs.map((spec, idx) => (
                    <li key={idx} className="spec-item">
                      <CheckCircle2 size={15} className="spec-check" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Hybrid Google Forms Requisition Workflow */}
        <div className="borrow-form-section">
          <h4 className="form-section-heading">
            {item ? 'How to Borrow This Equipment' : 'Official Google Forms Requisition'}
          </h4>

          <p style={{ fontSize: '0.9rem', color: 'var(--text-dim)', lineHeight: 1.55, marginBottom: '1rem' }}>
            {item
              ? `To request ${item.name} (${item.code}), submit the official JIECEP PUP-MC ECE-Share Google Form and present your PUP Student ID to the laboratory custodian.`
              : 'Submit equipment borrowing or return logs through the official JIECEP PUP-MC Google Forms below. Responses are automatically logged for laboratory custodian review.'}
          </p>

          {dutyOfficer && (
            <div className="form-notice-box glass-card" style={{ marginBottom: '0.85rem' }}>
              <MapPin size={18} className="notice-icon" />
              <span>
                <strong>Active Custodian:</strong> {dutyOfficer.name} ({dutyOfficer.hours} •{' '}
                {dutyOfficer.location})
              </span>
            </div>
          )}

          <div className="form-notice-box glass-card" style={{ marginBottom: '1.15rem' }}>
            <ShieldCheck size={18} className="notice-icon" />
            <span>
              Borrowers agree to maintain equipment in working condition and adhere to the JIECEP
              PUP Maragondon Campus ECE Laboratory Code of Discipline.
            </span>
          </div>

          {!activeBorrowUrl && (
            <div
              className="form-notice-box glass-card"
              style={{
                marginBottom: '1rem',
                borderColor: 'rgba(255, 193, 7, 0.45)',
              }}
            >
              <AlertCircle size={18} style={{ color: '#FFD54F', flexShrink: 0 }} />
              <span>
                The official Borrow Google Form link has not been configured yet in Admin Website
                Settings. Please coordinate directly with the active laboratory custodian.
              </span>
            </div>
          )}

          <div className="form-actions-row" style={{ flexWrap: 'wrap', gap: '0.65rem' }}>
            <button type="button" className="ghost-btn" onClick={onClose}>
              Close
            </button>

            {activeReturnUrl && (
              <a
                href={activeReturnUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ghost-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  textDecoration: 'none',
                }}
              >
                <RotateCcw size={15} />
                <span>Equipment Return Form</span>
              </a>
            )}

            {activeBorrowUrl && !isItemUnavailable ? (
              <a
                href={activeBorrowUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  textDecoration: 'none',
                }}
              >
                <ExternalLink size={16} />
                <span>Open Borrow Request Form</span>
              </a>
            ) : (
              <button
                type="button"
                className="primary-btn"
                disabled
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              >
                {isItemUnavailable
                  ? item?.status === 'maintenance'
                    ? 'Item Under Maintenance'
                    : 'Item Currently Borrowed'
                  : 'Borrow Form Pending Setup'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
