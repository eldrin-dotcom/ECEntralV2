import React, { useState } from 'react';
import {
  X,
  Lock,
  Plus,
  Trash2,
  Edit2,
  Check,
  Shield,
  RotateCcw,
} from 'lucide-react';
import type { Announcement, FeatureItem } from '../types';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  announcements: Announcement[];
  features: FeatureItem[];
  onSaveAnnouncements: (updated: Announcement[]) => void;
  onSaveFeatures: (updated: FeatureItem[]) => void;
  onResetDefaults: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  announcements,
  features,
  onSaveAnnouncements,
  onSaveFeatures,
  onResetDefaults,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'announcements' | 'features'>('announcements');

  // Form states for adding/editing announcements
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState('General');
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);

  // Form states for features
  const [featTitle, setFeatTitle] = useState('');
  const [featContent, setFeatContent] = useState('');
  const [featCategory, setFeatCategory] = useState('Workshop');
  const [featImageUrl, setFeatImageUrl] = useState('');
  const [editingFeatId, setEditingFeatId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Default demo PIN or password
    if (passcode.trim() === 'admin2026' || passcode.trim() === 'jiecep') {
      setIsAuthenticated(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Incorrect admin passcode. (Hint: use "admin2026" or "jiecep")');
    }
  };

  const handleQuickDemoAccess = () => {
    setIsAuthenticated(true);
    setErrorMsg('');
  };

  // --- Announcement Handlers ---
  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    if (editingAnnId) {
      const updated = announcements.map((a) =>
        a.id === editingAnnId
          ? { ...a, title: annTitle, content: annContent, category: annCategory }
          : a
      );
      onSaveAnnouncements(updated);
      setEditingAnnId(null);
    } else {
      const newAnn: Announcement = {
        id: `ann-${Date.now()}`,
        title: annTitle,
        content: annContent,
        category: annCategory,
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).toUpperCase(),
      };
      onSaveAnnouncements([newAnn, ...announcements]);
    }

    setAnnTitle('');
    setAnnContent('');
  };

  const handleEditAnnouncement = (ann: Announcement) => {
    setEditingAnnId(ann.id);
    setAnnTitle(ann.title);
    setAnnContent(ann.content);
    setAnnCategory(ann.category || 'General');
  };

  const handleDeleteAnnouncement = (id: string) => {
    if (confirm('Delete this announcement?')) {
      onSaveAnnouncements(announcements.filter((a) => a.id !== id));
      if (editingAnnId === id) {
        setEditingAnnId(null);
        setAnnTitle('');
        setAnnContent('');
      }
    }
  };

  // --- Feature Handlers ---
  const handleSaveFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!featTitle.trim() || !featContent.trim()) return;

    if (editingFeatId) {
      const updated = features.map((f) =>
        f.id === editingFeatId
          ? {
              ...f,
              title: featTitle,
              content: featContent,
              category: featCategory,
              imageUrl: featImageUrl || undefined,
            }
          : f
      );
      onSaveFeatures(updated);
      setEditingFeatId(null);
    } else {
      const newFeat: FeatureItem = {
        id: `feat-${Date.now()}`,
        title: featTitle,
        content: featContent,
        category: featCategory,
        imageUrl: featImageUrl || undefined,
      };
      onSaveFeatures([...features, newFeat]);
    }

    setFeatTitle('');
    setFeatContent('');
    setFeatImageUrl('');
  };

  const handleEditFeature = (feat: FeatureItem) => {
    setEditingFeatId(feat.id);
    setFeatTitle(feat.title);
    setFeatContent(feat.content);
    setFeatCategory(feat.category || 'Workshop');
    setFeatImageUrl(feat.imageUrl || '');
  };

  const handleDeleteFeature = (id: string) => {
    if (confirm('Delete this feature card?')) {
      onSaveFeatures(features.filter((f) => f.id !== id));
      if (editingFeatId === id) {
        setEditingFeatId(null);
        setFeatTitle('');
        setFeatContent('');
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Shield size={24} style={{ color: 'var(--accent)' }} />
            <h3 className="modal-title">
              {isAuthenticated ? 'ECentral Officer Portal' : 'Admin Security Access'}
            </h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* Not Logged In View */}
        {!isAuthenticated ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'center', padding: '1rem 0' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(79, 195, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
              <Lock size={30} style={{ color: 'var(--accent)' }} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                Officer Authorization Required
              </h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: 440, margin: '0 auto' }}>
                The public site is freely viewable by all visitors. Officer login is only needed to create or update homepage content.
              </p>
            </div>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 360, margin: '0 auto', width: '100%' }}>
              <input
                type="password"
                className="form-input"
                placeholder="Enter officer passcode..."
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                autoFocus
              />
              {errorMsg && (
                <div style={{ color: '#ff8a80', fontSize: '0.82rem', fontWeight: 600 }}>
                  {errorMsg}
                </div>
              )}
              <button type="submit" className="primary-btn">
                Authenticate
              </button>
              <button
                type="button"
                className="ghost-btn"
                style={{ fontSize: '0.82rem' }}
                onClick={handleQuickDemoAccess}
              >
                1-Click Officer Access (Demo)
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Admin Management View */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Top Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className={activeTab === 'announcements' ? 'primary-btn' : 'ghost-btn'}
                  style={{ padding: '0.5rem 1.25rem', fontSize: '0.8rem' }}
                  onClick={() => setActiveTab('announcements')}
                >
                  Announcements ({announcements.length})
                </button>
                <button
                  type="button"
                  className={activeTab === 'features' ? 'primary-btn' : 'ghost-btn'}
                  style={{ padding: '0.5rem 1.25rem', fontSize: '0.8rem' }}
                  onClick={() => setActiveTab('features')}
                >
                  Features ({features.length})
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="ghost-btn"
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                  onClick={onResetDefaults}
                  title="Reset to default seed data"
                >
                  <RotateCcw size={14} /> Reset Defaults
                </button>
                <button
                  type="button"
                  className="danger-btn"
                  onClick={() => setIsAuthenticated(false)}
                >
                  Logout
                </button>
              </div>
            </div>

            {/* Tab 1: Announcements Manager */}
            {activeTab === 'announcements' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Form to Add / Edit */}
                <form
                  onSubmit={handleSaveAnnouncement}
                  style={{
                    background: 'rgba(0, 0, 0, 0.25)',
                    padding: '1.25rem',
                    borderRadius: '18px',
                    border: '1px solid var(--glass-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.9rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-cyan)' }}>
                      {editingAnnId ? 'Edit Announcement' : 'Post New Announcement'}
                    </span>
                    {editingAnnId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAnnId(null);
                          setAnnTitle('');
                          setAnnContent('');
                        }}
                        style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Title</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. GENERAL ASSEMBLY NOTICE"
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="General, Academics, Welfare..."
                        value={annCategory}
                        onChange={(e) => setAnnCategory(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Content Description</label>
                    <textarea
                      className="form-textarea"
                      placeholder="Enter announcement details..."
                      value={annContent}
                      onChange={(e) => setAnnContent(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="primary-btn" style={{ alignSelf: 'flex-start' }}>
                    {editingAnnId ? <Check size={16} /> : <Plus size={16} />}
                    {editingAnnId ? 'Update Announcement' : 'Publish Announcement'}
                  </button>
                </form>

                {/* Existing List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    Published Live Announcements ({announcements.length})
                  </span>
                  {announcements.map((ann) => (
                    <div
                      key={ann.id}
                      style={{
                        padding: '1rem',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '1rem',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-cyan)', fontWeight: 700 }}>
                          {ann.category} • {ann.date}
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {ann.title}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {ann.content}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                        <button
                          type="button"
                          className="ghost-btn"
                          style={{ padding: '0.4rem 0.6rem' }}
                          onClick={() => handleEditAnnouncement(ann)}
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="danger-btn"
                          onClick={() => handleDeleteAnnouncement(ann.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 2: Features Manager */}
            {activeTab === 'features' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Form to Add / Edit */}
                <form
                  onSubmit={handleSaveFeature}
                  style={{
                    background: 'rgba(0, 0, 0, 0.25)',
                    padding: '1.25rem',
                    borderRadius: '18px',
                    border: '1px solid var(--glass-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.9rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-cyan)' }}>
                      {editingFeatId ? 'Edit Feature Card' : 'Add New Feature Card'}
                    </span>
                    {editingFeatId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingFeatId(null);
                          setFeatTitle('');
                          setFeatContent('');
                          setFeatImageUrl('');
                        }}
                        style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Title</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. ROBOTICS & IoT LAB"
                      value={featTitle}
                      onChange={(e) => setFeatTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Workshop, Competition, Community..."
                        value={featCategory}
                        onChange={(e) => setFeatCategory(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Image URL (Optional)</label>
                      <input
                        type="url"
                        className="form-input"
                        placeholder="https://... (or leave blank for landscape art)"
                        value={featImageUrl}
                        onChange={(e) => setFeatImageUrl(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-textarea"
                      placeholder="Brief highlight description..."
                      value={featContent}
                      onChange={(e) => setFeatContent(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="primary-btn" style={{ alignSelf: 'flex-start' }}>
                    {editingFeatId ? <Check size={16} /> : <Plus size={16} />}
                    {editingFeatId ? 'Update Feature' : 'Add Feature'}
                  </button>
                </form>

                {/* Existing Features List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    Active Feature Cards ({features.length})
                  </span>
                  {features.map((feat) => (
                    <div
                      key={feat.id}
                      style={{
                        padding: '1rem',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '1rem',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-cyan)', fontWeight: 700 }}>
                          {feat.category}
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {feat.title}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {feat.content}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                        <button
                          type="button"
                          className="ghost-btn"
                          style={{ padding: '0.4rem 0.6rem' }}
                          onClick={() => handleEditFeature(feat)}
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="danger-btn"
                          onClick={() => handleDeleteFeature(feat.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
