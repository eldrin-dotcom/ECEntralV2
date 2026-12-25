import React, { useState } from 'react';
import {
  X,
  Lock,
  Heart,
  Send,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { createSafeSpaceVent } from '../services/api';

interface SafeSpaceModalProps {
  mode: 'concern' | 'anonymous' | null;
  safeSpaceFormUrl?: string;
  nglUrl?: string;
  onClose: () => void;
}

function getConfiguredExternalUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
  if (/^https?:\/\/(forms\.gle|docs\.google\.com\/forms|ngl\.link)\/?$/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export const SafeSpaceModal: React.FC<SafeSpaceModalProps> = ({
  mode,
  safeSpaceFormUrl,
  nglUrl,
  onClose,
}) => {
  // Anonymous Community Encouragement Wall state
  const [ventText, setVentText] = useState('');
  const [selectedMood, setSelectedMood] = useState('Needs Encouragement');
  const [selectedCategory, setSelectedCategory] = useState('Peer Encouragement');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!mode) return null;

  const configuredConcernUrl = getConfiguredExternalUrl(safeSpaceFormUrl);
  const configuredNglUrl = getConfiguredExternalUrl(nglUrl);

  const handleClose = () => {
    setSubmitted(false);
    setErrorMsg('');
    setVentText('');
    onClose();
  };

  const handleVentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = ventText.trim();
    if (cleaned.length < 3) {
      setErrorMsg('Please write at least 3 characters before sending.');
      return;
    }
    if (cleaned.length > 1000) {
      setErrorMsg('Message is too long (maximum 1,000 characters).');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      await createSafeSpaceVent(
        {
          category: selectedCategory,
          message: cleaned,
          mood: selectedMood,
          date: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          status: 'pending',
        },
        false
      );
      setSubmitted(true);
      setVentText('');
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          'Unable to submit your note right now. Please try again in a moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div
        className="modal-card safe-space-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="safe-space-modal-title"
      >
        {/* Header */}
        <div className="modal-header">
          <div>
            <span className="announcement-badge">
              {mode === 'concern'
                ? 'CONFIDENTIAL STUDENT WELFARE FORM'
                : 'COMMUNITY ENCOURAGEMENT WALL'}
            </span>
            <h3 id="safe-space-modal-title" className="modal-title" style={{ marginTop: '0.4rem' }}>
              {mode === 'concern'
                ? 'Submit a Confidential Concern or Grievance'
                : 'Share an Anonymous Note or Encouragement'}
            </h3>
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

        {/* Hybrid Mode 1: Confidential Concerns via Official Google Form */}
        {mode === 'concern' && (
          <div className="safe-form-content">
            <div className="safe-confidentiality-badge glass-card">
              <Lock size={18} className="lock-icon" />
              <span>
                100% Confidential &amp; Anti-Retaliation Protection — Handled via JIECEP PUP
                Maragondon Campus Student Welfare Google Forms so personal details stay isolated
                from the public web database.
              </span>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'var(--text-dim)', lineHeight: 1.6, marginTop: '1rem' }}>
              Use the official Google Form for academic concerns, laboratory safety feedback,
              grievances, or requests for private officer follow-up.
            </p>

            {!configuredConcernUrl && (
              <div
                className="safe-confidentiality-badge glass-card"
                style={{ marginTop: '0.85rem', borderColor: 'rgba(255, 193, 7, 0.45)' }}
              >
                <AlertCircle size={18} style={{ color: '#FFD54F', flexShrink: 0 }} />
                <span>
                  The Safe SpaECE Google Form link is not configured yet in Admin Website Settings.
                  You can reach JIECEP PUP-MC directly via our official Facebook Page or email
                  (<strong>pupmbjiecep@gmail.com</strong>).
                </span>
              </div>
            )}

            <div className="form-actions-row" style={{ marginTop: '1.25rem' }}>
              <button type="button" className="ghost-btn" onClick={handleClose}>
                Close
              </button>
              {configuredConcernUrl ? (
                <a
                  href={configuredConcernUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="primary-btn"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}
                >
                  <ExternalLink size={16} />
                  <span>Open Confidential Google Form</span>
                </a>
              ) : (
                <a
                  href="mailto:pupmbjiecep@gmail.com?subject=Safe%20SpaECE%20Confidential%20Concern"
                  className="primary-btn"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}
                >
                  <Send size={16} />
                  <span>Email Student Welfare Desk</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Hybrid Mode 2: In-App Moderated Community Encouragement Wall Submission */}
        {mode === 'anonymous' && (
          <div className="safe-form-content">
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
                <CheckCircle2 size={44} style={{ color: '#4CAF50', marginBottom: '0.8rem' }} />
                <h4 style={{ margin: '0 0 0.5rem', fontSize: '1.15rem' }}>
                  Note Submitted for Moderation
                </h4>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  Thank you for sharing! Your anonymous message has been queued for quick review by
                  JIECEP PUP-MC Student Welfare officers before appearing on the Community
                  Encouragement Wall. Remember: you are not alone, and you are valued.
                </p>
                <div className="form-actions-row" style={{ justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Note
                  </button>
                  <button type="button" className="primary-btn" onClick={handleClose}>
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleVentSubmit}>
                <div className="ngl-prompt-card glass-card">
                  <Heart size={20} className="ngl-heart-icon" />
                  <div className="ngl-prompt-text">
                    "What's on your mind right now? Share an encouraging note, study grind update,
                    or anonymous thought for fellow PUP-MC ECE students."
                  </div>
                </div>

                {errorMsg && (
                  <div
                    className="safe-confidentiality-badge glass-card"
                    role="alert"
                    style={{
                      marginTop: '0.85rem',
                      borderColor: 'rgba(244, 67, 54, 0.5)',
                      color: '#FFD2D2',
                    }}
                  >
                    <AlertCircle size={17} style={{ color: '#FF5252', flexShrink: 0 }} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="form-field" style={{ marginTop: '1rem' }}>
                  <label className="field-label">Topic Category</label>
                  <select
                    className="field-input field-select"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="Peer Encouragement">Peer Encouragement</option>
                    <option value="Academic Grind">Academic Grind</option>
                    <option value="Anonymous Vent">Anonymous Vent</option>
                    <option value="Gratitude & Shoutout">Gratitude &amp; Shoutout</option>
                  </select>
                </div>

                <div className="form-field" style={{ marginTop: '0.85rem' }}>
                  <label className="field-label">Anonymous Message * (max 1,000 characters)</label>
                  <textarea
                    className="field-textarea vent-textarea"
                    rows={5}
                    maxLength={1000}
                    placeholder="Type your message here. Zero accounts, zero tracking. All submissions are moderated before public display..."
                    value={ventText}
                    onChange={(e) => setVentText(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>

                <div className="mood-tag-selector">
                  <label className="field-label">Select Mood Tag:</label>
                  <div className="mood-chips-row">
                    {[
                      'Exhausted',
                      'Needs Encouragement',
                      'Proud of Myself',
                      'Study Grind',
                      'Grateful',
                    ].map((mood) => (
                      <button
                        key={mood}
                        type="button"
                        className={`mood-chip ${selectedMood === mood ? 'active' : ''}`}
                        onClick={() => setSelectedMood(mood)}
                      >
                        {mood}
                      </button>
                    ))}
                  </div>
                </div>

                {configuredNglUrl && (
                  <div style={{ marginTop: '0.85rem', fontSize: '0.82rem', color: 'var(--text-dim)' }}>
                    Prefer NGL?{' '}
                    <a
                      href={configuredNglUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#4FC3F7', textDecoration: 'underline' }}
                    >
                      Send via Official NGL Inbox ↗
                    </a>
                  </div>
                )}

                <div className="form-actions-row">
                  <button type="button" className="ghost-btn" onClick={handleClose} disabled={submitting}>
                    Cancel
                  </button>
                  <button type="submit" className="primary-btn" disabled={submitting}>
                    <Send size={16} />
                    <span>{submitting ? 'Submitting...' : 'Submit Anonymously'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
