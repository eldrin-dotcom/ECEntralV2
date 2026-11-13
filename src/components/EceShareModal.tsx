import React, { useState } from 'react';
import {
  X,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Send,
} from 'lucide-react';
import type { EceShareItem } from '../types';

interface EceShareModalProps {
  item: EceShareItem | null;
  isOpenRequestForm?: boolean;
  onClose: () => void;
}

export const EceShareModal: React.FC<EceShareModalProps> = ({
  item,
  isOpenRequestForm = false,
  onClose,
}) => {
  // Borrow form state
  const [borrowerName, setBorrowerName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [borrowDate, setBorrowDate] = useState('2026-11-14');
  const [returnDate, setReturnDate] = useState('2026-11-21');
  const [purpose, setPurpose] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!item && !isOpenRequestForm) return null;

  const isItemUnavailable = Boolean(item && item.status !== 'available');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!borrowerName || !studentNumber) {
      alert('Please fill in your name and student number.');
      return;
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
      alert('Borrowing request successfully submitted! An email confirmation has been logged with the laboratory custodian.');
    }, 1800);
  };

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
              {item ? `${item.category} • ${item.code}` : 'ECE-SHARE OFFICIAL REQUEST FORM'}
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

        {/* If Item Detail Mode */}
        {item && (
          <div className="share-item-details-box">
            <div className="item-status-banner glass-card">
              <div className="status-indicator-group">
                <span className={`status-dot ${item.status}`} />
                <span className="status-label">
                  STATUS: {item.status === 'available' ? 'AVAILABLE FOR BORROWING' : 'CURRENTLY LOANED OUT'}
                </span>
              </div>
              <div className="location-group">
                <MapPin size={16} />
                <span>{item.location || 'ECE Laboratory Room 302'}</span>
              </div>
            </div>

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

        {/* Interactive Borrow Form */}
        <div className="borrow-form-section">
          <h4 className="form-section-heading">
            {item ? 'Reserve or Borrow This Item' : 'Student Requisition Details'}
          </h4>

          <form onSubmit={handleSubmit} className="requisition-form">
            <div className="form-grid-2">
              <div className="form-field">
                <label className="field-label">Student Full Name *</label>
                <input
                  type="text"
                  className="field-input"
                  placeholder="e.g. Juan D. Dela Cruz"
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="field-label">Student Number *</label>
                <input
                  type="text"
                  className="field-input"
                  placeholder="e.g. 2023-01452-MN-0"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-grid-2" style={{ marginTop: '0.8rem' }}>
              <div className="form-field">
                <label className="field-label">Borrow Date</label>
                <input
                  type="date"
                  className="field-input"
                  value={borrowDate}
                  onChange={(e) => setBorrowDate(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="field-label">Expected Return Date</label>
                <input
                  type="date"
                  className="field-input"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field" style={{ marginTop: '0.8rem' }}>
              <label className="field-label">Subject & Laboratory Purpose *</label>
              <textarea
                className="field-textarea"
                rows={3}
                placeholder="State course subject (e.g. ECE 211 Lab, Capstone Design) and experiment details..."
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                required
              />
            </div>

            <div className="form-notice-box glass-card">
              <ShieldCheck size={18} className="notice-icon" />
              <span>
                By submitting this form, you agree to maintain the equipment in working condition and adhere to the PUP-MC ECE Laboratory Code of Discipline.
              </span>
            </div>

            <div className="form-actions-row">
              <button type="button" className="ghost-btn" onClick={onClose}>
                Cancel
              </button>
              <button
                type="submit"
                className="primary-btn"
                disabled={submitted || isItemUnavailable}
              >
                <Send size={16} />
                {submitted
                  ? 'Submitting Requisition...'
                  : isItemUnavailable
                  ? 'Item Currently Borrowed'
                  : 'Submit Borrow Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
