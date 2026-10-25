import React from 'react';
import {
  X,
  BookOpen,
  Eye,
  Users,
  HeartHandshake,
  Settings,
  Download,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import type { NavTabId, Announcement, FeatureItem } from '../types';

interface SectionModalProps {
  activeSection: NavTabId | null;
  selectedAnnouncement: Announcement | null;
  selectedFeature: FeatureItem | null;
  onClose: () => void;
  onOpenAdmin: () => void;
}

export const SectionModal: React.FC<SectionModalProps> = ({
  activeSection,
  selectedAnnouncement,
  selectedFeature,
  onClose,
  onOpenAdmin,
}) => {
  const isOpen =
    Boolean(activeSection && activeSection !== 'home' && activeSection !== 'about') ||
    Boolean(selectedAnnouncement) ||
    Boolean(selectedFeature);
  if (!isOpen) return null;

  // View: Selected Announcement Detail
  if (selectedAnnouncement) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div>
              <span className="announcement-badge" style={{ marginBottom: '0.4rem', display: 'inline-block' }}>
                {selectedAnnouncement.category || 'Announcement'}
              </span>
              <h3 className="modal-title">{selectedAnnouncement.title}</h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                POSTED: {selectedAnnouncement.date}
              </div>
            </div>
            <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <div style={{ fontSize: '1rem', lineHeight: 1.7, color: 'var(--text-muted)', padding: '0.5rem 0' }}>
            <p>{selectedAnnouncement.content}</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="primary-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  // View: Selected Feature Detail
  if (selectedFeature) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div>
              {selectedFeature.category && (
                <span className="announcement-badge" style={{ marginBottom: '0.4rem', display: 'inline-block' }}>
                  {selectedFeature.category}
                </span>
              )}
              <h3 className="modal-title">{selectedFeature.title}</h3>
            </div>
            <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <div className="feature-thumbnail-box" style={{ height: 180 }}>
            {selectedFeature.imageUrl ? (
              <img
                src={selectedFeature.imageUrl}
                alt={selectedFeature.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <>
                <div className="landscape-sun-cloud" />
                <div className="landscape-hills" />
                <div className="landscape-hills-front" />
              </>
            )}
          </div>

          <div style={{ fontSize: '1rem', lineHeight: 1.7, color: 'var(--text-muted)' }}>
            <p>{selectedFeature.content}</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="primary-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  // View: Core Navigation Tabs (Library, TransparEnCE, ECE-Share, Safe SpaECE, About)
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Library Tab */}
        {activeSection === 'library' && (
          <>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <BookOpen size={26} style={{ color: 'var(--accent)' }} />
                <div>
                  <h3 className="modal-title">ECE Central Library</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                    Open Academic Reviewers, Syllabi & Past Examinations
                  </div>
                </div>
              </div>
              <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.5rem 0' }}>
              <div style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--text-cyan)', marginBottom: '0.2rem' }}>
                  Mathematics & GEAS Compendium
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Curated formulas, solved problems, and previous licensure exam mock questions compiled by PUP-MC mentors.
                </p>
                <button type="button" className="primary-btn" style={{ padding: '0.45rem 1rem', fontSize: '0.78rem' }}>
                  <Download size={14} /> Download Review Kit (PDF)
                </button>
              </div>

              <div style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                <div style={{ fontWeight: 800, color: 'var(--text-cyan)', marginBottom: '0.2rem' }}>
                  Electronics & Communications Systems Reference
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Semiconductor devices, transmission lines, RF principles, and satellite comms study notes.
                </p>
                <button type="button" className="primary-btn" style={{ padding: '0.45rem 1rem', fontSize: '0.78rem' }}>
                  <Download size={14} /> Download Review Kit (PDF)
                </button>
              </div>
            </div>
          </>
        )}

        {/* TransparEnCE Report Tab */}
        {activeSection === 'transparence' && (
          <>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Eye size={26} style={{ color: 'var(--accent)' }} />
                <div>
                  <h3 className="modal-title">TransparEnCE Reports</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                    Public Financial Statements & Governance Audits
                  </div>
                </div>
              </div>
              <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.5rem 0' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                TransparEnCE is our public accountability pledge. Every centavo of student org funds, activity fees, and sponsorship receipts is published for open inspection.
              </p>

              <div style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '16px', border: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 800, color: '#FFFFFF' }}>Q3 Financial Disbursement Audit</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Certified by Internal Auditor & Faculty Adviser</div>
                </div>
                <button type="button" className="ghost-btn" style={{ padding: '0.45rem 0.9rem', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FileText size={14} /> View Audit
                </button>
              </div>
            </div>
          </>
        )}

        {/* ECE-Share Tab */}
        {activeSection === 'ece-share' && (
          <>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Users size={26} style={{ color: 'var(--accent)' }} />
                <div>
                  <h3 className="modal-title">ECE-Share Community Hub</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                    Peer Tutoring, Project Collaborations & Tech Repositories
                  </div>
                </div>
              </div>
              <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.5rem 0' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                Connect with upperclassmen mentors, request study buddy sessions, or share your open-source hardware, Arduino, and FPGA engineering projects.
              </p>
              <div style={{ padding: '1.25rem', background: 'rgba(79, 195, 247, 0.1)', borderRadius: '16px', border: '1px solid var(--glass-border)', textAlign: 'center' }}>
                <h4 style={{ fontWeight: 800, color: '#FFFFFF', marginBottom: '0.4rem' }}>Want to host a study group?</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Sign up your group to reserve collaborative rooms and mentor support.
                </p>
                <button type="button" className="primary-btn" style={{ fontSize: '0.82rem' }}>
                  Register Study Group
                </button>
              </div>
            </div>
          </>
        )}

        {/* Safe SpaECE Tab */}
        {activeSection === 'safe-spaece' && (
          <>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <HeartHandshake size={26} style={{ color: 'var(--accent)' }} />
                <div>
                  <h3 className="modal-title">Safe SpaECE Welfare Desk</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                    Student Advocacy, Wellness & Confidential Grievances
                  </div>
                </div>
              </div>
              <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.5rem 0' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                Your mental well-being and academic security come first. Safe SpaECE is a strictly confidential channel to report academic grievances, request mental health assistance, or consult with student advocates.
              </p>
              <div style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: 'var(--text-cyan)', marginBottom: '0.3rem' }}>
                  <ShieldCheck size={18} /> 100% Anonymous & Secure
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Submissions are routed only to designated Student Welfare officers bound by confidentiality.
                </p>
                <button type="button" className="primary-btn" style={{ fontSize: '0.82rem' }}>
                  Submit Anonymous Consultation
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
