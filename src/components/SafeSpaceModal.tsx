import React, { useState } from 'react';
import {
  X,
  Lock,
  Heart,
  Send,
} from 'lucide-react';

interface SafeSpaceModalProps {
  mode: 'concern' | 'anonymous' | null;
  onClose: () => void;
}

export const SafeSpaceModal: React.FC<SafeSpaceModalProps> = ({ mode, onClose }) => {
  // Concern form state
  const [concernCategory, setConcernCategory] = useState('Academic Support & Workload');
  const [urgency, setUrgency] = useState('Standard');
  const [concernMessage, setConcernMessage] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);

  // Anonymous venting form state
  const [ventText, setVentText] = useState('');
  const [selectedMood, setSelectedMood] = useState('Needs Encouragement');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!mode) return null;

  const handleConcernSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!concernMessage.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
        alert('Your concern has been securely received by the Student Welfare Advocates under strict confidentiality.');
      }, 1500);
    }, 1200);
  };

  const handleVentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ventText.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
        alert('Your anonymous vent has been sent. Remember: You are not alone, and you are valued!');
      }, 1500);
    }, 1200);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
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
              {mode === 'concern' ? 'STRUCTURED WELFARE FORM' : 'NGL ANONYMOUS VENT DESK'}
            </span>
            <h3 id="safe-space-modal-title" className="modal-title" style={{ marginTop: '0.4rem' }}>
              {mode === 'concern'
                ? 'Submit a Confidential Concern or Feedback'
                : 'Share Thoughts & Vent Anonymously'}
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

        {/* Structured Concern Form Mode */}
        {mode === 'concern' && (
          <form onSubmit={handleConcernSubmit} className="safe-form-content">
            <div className="safe-confidentiality-badge glass-card">
              <Lock size={18} className="lock-icon" />
              <span>
                100% Confidential & Anti-Retaliation Protection Guaranteed by PUP-MC JIECEP Student Welfare Committee.
              </span>
            </div>

            <div className="form-grid-2" style={{ marginTop: '1rem' }}>
              <div className="form-field">
                <label className="field-label">Category of Concern *</label>
                <select
                  className="field-input field-select"
                  value={concernCategory}
                  onChange={(e) => setConcernCategory(e.target.value)}
                >
                  <option>Academic Support & Workload</option>
                  <option>Laboratory Facilities & Safety</option>
                  <option>Mental Health & Well-being</option>
                  <option>Organization Feedback & Events</option>
                  <option>Grievance or Interpersonal Consultation</option>
                </select>
              </div>

              <div className="form-field">
                <label className="field-label">Urgency Level</label>
                <select
                  className="field-input field-select"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                >
                  <option>Standard (Within 48 hours)</option>
                  <option>Important (Within 24 hours)</option>
                  <option>Urgent (Immediate attention)</option>
                </select>
              </div>
            </div>

            <div className="form-field" style={{ marginTop: '1rem' }}>
              <label className="field-label">Your Concern / Suggestion / Message *</label>
              <textarea
                className="field-textarea"
                rows={4}
                placeholder="Describe your situation in detail. What happened? How can the student council or department assist you?"
                value={concernMessage}
                onChange={(e) => setConcernMessage(e.target.value)}
                required
              />
            </div>

            <div className="anonymous-toggle-row">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                <span>Submit as 100% Anonymous (No identity tracked)</span>
              </label>
            </div>

            {!isAnonymous && (
              <div className="form-grid-2" style={{ marginTop: '0.8rem' }}>
                <div className="form-field">
                  <label className="field-label">Your Name (Optional)</label>
                  <input
                    type="text"
                    className="field-input"
                    placeholder="Juan Dela Cruz"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="field-label">Contact Email for Follow-up</label>
                  <input
                    type="email"
                    className="field-input"
                    placeholder="your.email@gmail.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="form-actions-row">
              <button type="button" className="ghost-btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="primary-btn" disabled={submitting}>
                <Send size={16} />
                {submitting
                  ? 'Submitting...'
                  : submitted
                  ? 'Transmitted Confidentially ✓'
                  : 'Submit Concern'}
              </button>
            </div>
          </form>
        )}

        {/* NGL Anonymous Venting Mode */}
        {mode === 'anonymous' && (
          <form onSubmit={handleVentSubmit} className="safe-form-content">
            <div className="ngl-prompt-card glass-card">
              <Heart size={20} className="ngl-heart-icon" />
              <div className="ngl-prompt-text">
                "What's on your mind right now? Speak freely — exams, life, dreams, burnout, or shoutouts."
              </div>
            </div>

            <div className="form-field" style={{ marginTop: '1rem' }}>
              <label className="field-label">Anonymous Vent Box *</label>
              <textarea
                className="field-textarea vent-textarea"
                rows={5}
                placeholder="Type your unfiltered thoughts here. Zero accounts, zero tracking..."
                value={ventText}
                onChange={(e) => setVentText(e.target.value)}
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

            <div className="form-actions-row">
              <button type="button" className="ghost-btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="primary-btn" disabled={submitting}>
                <Send size={16} />
                {submitting
                  ? 'Sending Anonymously...'
                  : submitted
                  ? 'Sent to the Universe ✓'
                  : 'Send Anonymously'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
