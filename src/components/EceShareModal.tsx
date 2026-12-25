import React, { useState, useMemo } from 'react';
import {
  X,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
  AlertCircle,
  RotateCcw,
  Package,
  Send,
} from 'lucide-react';
import type { EceShareItem, DutyOfficer } from '../types';
import { submitEceShareBorrowRequest } from '../services/api';

interface EceShareModalProps {
  item: EceShareItem | null;
  allItems?: EceShareItem[];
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
  if (/^https?:\/\/(forms\.gle|docs\.google\.com\/forms)\/?$/i.test(trimmed)) return null;
  return trimmed;
}

function getDefaultReturnDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

function getStockInfo(item: EceShareItem | null) {
  if (!item) return { total: 0, available: 0, effectiveStatus: 'available' as const };
  const total = Math.max(1, item.quantity ?? 1);
  const available =
    typeof item.availableQuantity === 'number'
      ? Math.max(0, Math.min(total, item.availableQuantity))
      : item.status === 'available'
      ? total
      : 0;
  const effectiveStatus =
    item.status === 'maintenance'
      ? ('maintenance' as const)
      : available > 0
      ? ('available' as const)
      : ('borrowed' as const);
  return { total, available, effectiveStatus };
}

export const EceShareModal: React.FC<EceShareModalProps> = ({
  item,
  allItems = [],
  isOpenRequestForm = false,
  borrowFormUrl,
  returnFormUrl,
  dutyOfficer,
  onClose,
}) => {
  // Available items when opened directly from the top "Request to Borrow" button
  const selectableItems = useMemo(
    () =>
      allItems.filter((i) => {
        const s = getStockInfo(i);
        return s.effectiveStatus === 'available' && s.available > 0;
      }),
    [allItems]
  );

  const [chosenItemId, setChosenItemId] = useState<string>('');
  const [borrowerName, setBorrowerName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [borrowerEmail, setBorrowerEmail] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [expectedReturnDate, setExpectedReturnDate] = useState(getDefaultReturnDate);
  const [purpose, setPurpose] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    itemName: string;
    itemCode: string;
    quantity: number;
  } | null>(null);

  if (!item && !isOpenRequestForm) return null;

  const activeItem: EceShareItem | null =
    item || selectableItems.find((i) => i.id === chosenItemId) || selectableItems[0] || null;

  const stock = getStockInfo(activeItem);
  const isItemUnavailable = Boolean(activeItem && stock.effectiveStatus !== 'available');
  const activeBorrowUrl = getConfiguredFormUrl(borrowFormUrl);
  const activeReturnUrl = getConfiguredFormUrl(returnFormUrl);

  const statusText =
    stock.effectiveStatus === 'available'
      ? `${stock.available} OF ${stock.total} UNIT${stock.total > 1 ? 'S' : ''} AVAILABLE`
      : stock.effectiveStatus === 'maintenance'
      ? 'UNDER MAINTENANCE'
      : `ALL ${stock.total} UNIT${stock.total > 1 ? 'S' : ''} CURRENTLY LOANED OUT`;

  const resetAndClose = () => {
    setSubmittedRecord(null);
    setSubmitError(null);
    setBorrowerName('');
    setStudentNumber('');
    setBorrowerEmail('');
    setQuantity(1);
    setPurpose('');
    setChosenItemId('');
    onClose();
  };

  const handleBorrowSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) {
      setSubmitError('Please select an available apparatus to borrow.');
      return;
    }
    if (stock.effectiveStatus !== 'available' || stock.available <= 0) {
      setSubmitError('This item currently has no available units.');
      return;
    }

    const safeQty = Math.max(1, Math.min(stock.available, Number(quantity) || 1));

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await submitEceShareBorrowRequest({
        itemId: activeItem.id,
        itemName: activeItem.name,
        itemCode: activeItem.code,
        borrowerName,
        studentNumber,
        borrowerEmail,
        quantity: safeQty,
        expectedReturnDate,
        purpose,
      });

      setSubmittedRecord({
        itemName: activeItem.name,
        itemCode: activeItem.code,
        quantity: safeQty,
      });
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to submit borrow request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={resetAndClose}>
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
              {item ? item.name : 'Borrow Laboratory Equipment / Kit'}
            </h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={resetAndClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Item Detail Section (when clicking a specific item card) */}
        {item && (
          <div className="share-item-details-box">
            {item.imageUrl && (
              <div style={{ marginBottom: '1rem', borderRadius: '14px', overflow: 'hidden', maxHeight: '220px' }}>
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}

            <div className="item-status-banner glass-card">
              <div className="status-indicator-group">
                <span className={`status-dot ${stock.effectiveStatus}`} />
                <span className="status-label">{statusText}</span>
              </div>
              <div className="location-group">
                <MapPin size={16} />
                <span>{item.location || 'ECE Laboratory, PUP Maragondon Campus'}</span>
              </div>
            </div>

            <div className="share-stock-summary-pill">
              <Package size={15} />
              <span>
                Live Stock: <strong>{stock.available}</strong> available out of{' '}
                <strong>{stock.total}</strong> tracked unit{stock.total > 1 ? 's' : ''}
              </span>
            </div>

            {item.description && <p className="item-description-text">{item.description}</p>}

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

        {/* Borrow Requisition Section */}
        <div className="borrow-form-section">
          {submittedRecord ? (
            <div className="share-request-success glass-card">
              <CheckCircle2 size={36} className="share-success-icon" />
              <h4>Borrow Request Submitted!</h4>
              <p>
                Your request for{' '}
                <strong>
                  {submittedRecord.quantity}× {submittedRecord.itemName} ({submittedRecord.itemCode})
                </strong>{' '}
                has been logged for JIECEP custodian review.
              </p>
              <p className="share-success-sub">
                Please present your <strong>PUP Student ID</strong> to{' '}
                <strong>{dutyOfficer?.name || 'the active laboratory custodian'}</strong> at{' '}
                <strong>{dutyOfficer?.location || 'the ECE Laboratory'}</strong> to claim the unit.
                Inventory availability updates automatically once released.
              </p>
              <div className="form-actions-row" style={{ marginTop: '1rem' }}>
                <button type="button" className="primary-btn" onClick={resetAndClose}>
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              <h4 className="form-section-heading">
                {item ? 'Submit In-App Borrow Request' : 'Select Equipment & Submit Request'}
              </h4>

              {dutyOfficer && (
                <div className="form-notice-box glass-card" style={{ marginBottom: '0.9rem' }}>
                  <MapPin size={18} className="notice-icon" />
                  <span>
                    <strong>Active Custodian:</strong> {dutyOfficer.name} ({dutyOfficer.hours} •{' '}
                    {dutyOfficer.location})
                  </span>
                </div>
              )}

              {submitError && (
                <div
                  className="form-notice-box glass-card"
                  style={{
                    marginBottom: '0.9rem',
                    borderColor: 'rgba(255, 138, 128, 0.55)',
                    background: 'rgba(183, 28, 28, 0.2)',
                  }}
                >
                  <AlertCircle size={18} style={{ color: '#ff8a80', flexShrink: 0 }} />
                  <span>{submitError}</span>
                </div>
              )}

              {!isItemUnavailable && activeItem ? (
                <form onSubmit={handleBorrowSubmit} className="share-borrow-form">
                  {!item && (
                    <div className="share-form-field">
                      <label htmlFor="share-select-item">Equipment to Borrow *</label>
                      <select
                        id="share-select-item"
                        className="share-form-input"
                        value={activeItem.id}
                        onChange={(e) => {
                          setChosenItemId(e.target.value);
                          setQuantity(1);
                        }}
                        required
                      >
                        {selectableItems.map((opt) => {
                          const optStock = getStockInfo(opt);
                          return (
                            <option key={opt.id} value={opt.id}>
                              {opt.name} ({opt.code}) — {optStock.available}/{optStock.total} available
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}

                  <div className="share-form-grid-2">
                    <div className="share-form-field">
                      <label htmlFor="share-borrower-name">Full Name *</label>
                      <input
                        id="share-borrower-name"
                        type="text"
                        className="share-form-input"
                        placeholder="Enter your full name"
                        value={borrowerName}
                        onChange={(e) => setBorrowerName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="share-form-field">
                      <label htmlFor="share-student-no">PUP Student Number *</label>
                      <input
                        id="share-student-no"
                        type="text"
                        className="share-form-input"
                        placeholder="e.g. 2023-00123-MG-0"
                        value={studentNumber}
                        onChange={(e) => setStudentNumber(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="share-form-grid-3">
                    <div className="share-form-field">
                      <label htmlFor="share-email">Email / Contact (Optional)</label>
                      <input
                        id="share-email"
                        type="text"
                        className="share-form-input"
                        placeholder="email or mobile no."
                        value={borrowerEmail}
                        onChange={(e) => setBorrowerEmail(e.target.value)}
                      />
                    </div>
                    <div className="share-form-field">
                      <label htmlFor="share-qty">
                        Quantity (Max {stock.available}) *
                      </label>
                      <input
                        id="share-qty"
                        type="number"
                        min={1}
                        max={stock.available}
                        className="share-form-input"
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(
                            Math.max(1, Math.min(stock.available, parseInt(e.target.value, 10) || 1))
                          )
                        }
                        required
                      />
                    </div>
                    <div className="share-form-field">
                      <label htmlFor="share-return-date">Expected Return Date</label>
                      <input
                        id="share-return-date"
                        type="date"
                        className="share-form-input"
                        value={expectedReturnDate}
                        onChange={(e) => setExpectedReturnDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="share-form-field">
                    <label htmlFor="share-purpose">Subject / Experiment Purpose (Optional)</label>
                    <input
                      id="share-purpose"
                      type="text"
                      className="share-form-input"
                      placeholder="e.g. ECE 312 Microprocessors Lab Activity 4"
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                    />
                  </div>

                  <div className="form-notice-box glass-card" style={{ marginBottom: '1rem' }}>
                    <ShieldCheck size={18} className="notice-icon" />
                    <span>
                      Borrowers agree to maintain equipment in working condition and present a valid
                      PUP Student ID upon release.
                    </span>
                  </div>

                  <div className="form-actions-row" style={{ flexWrap: 'wrap', gap: '0.65rem' }}>
                    <button type="button" className="ghost-btn" onClick={resetAndClose}>
                      Cancel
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
                        <span>Return Form</span>
                      </a>
                    )}

                    {activeBorrowUrl && (
                      <a
                        href={activeBorrowUrl}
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
                        <ExternalLink size={15} />
                        <span>Google Form</span>
                      </a>
                    )}

                    <button
                      type="submit"
                      className="primary-btn"
                      disabled={isSubmitting}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                      <Send size={15} />
                      <span>{isSubmitting ? 'Submitting...' : 'Submit Borrow Request'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div
                    className="form-notice-box glass-card"
                    style={{
                      marginBottom: '1rem',
                      borderColor: 'rgba(255, 193, 7, 0.45)',
                    }}
                  >
                    <AlertCircle size={18} style={{ color: '#FFD54F', flexShrink: 0 }} />
                    <span>
                      {!activeItem
                        ? 'All laboratory apparatus are currently loaned out or under maintenance. Please check back once units are returned.'
                        : stock.effectiveStatus === 'maintenance'
                        ? 'This apparatus is currently undergoing calibration or maintenance and cannot be borrowed right now.'
                        : 'All units of this apparatus are currently borrowed. Availability will automatically update once a borrower returns a unit.'}
                    </span>
                  </div>

                  <div className="form-actions-row" style={{ flexWrap: 'wrap', gap: '0.65rem' }}>
                    <button type="button" className="ghost-btn" onClick={resetAndClose}>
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
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
