import React, { useState } from 'react';
import {
  HeartHandshake,
  MessageSquare,
  Plus,
  CheckCircle,
  XCircle,
  Trash2,
  Save,
  AlertCircle,
  FileEdit,
  MessageSquareText,
  Sparkles,
  Link,
  X,
} from 'lucide-react';
import type { SafeSpaceCategory, VentSubmission } from '../../types';

const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

interface AdminSafeSpaceManagerProps {
  channels: SafeSpaceCategory[];
  vents: VentSubmission[];
  discordUrl?: string;
  onUpdateChannel: (id: string, updates: Partial<SafeSpaceCategory>) => Promise<void>;
  onUpdateDiscordUrl: (url: string) => Promise<void>;
  onModerateVent: (id: string, status: 'published' | 'rejected') => Promise<void>;
  onDeleteVent: (id: string) => Promise<void>;
  onCreateVent: (data: Partial<VentSubmission>) => Promise<void>;
}

export const AdminSafeSpaceManager: React.FC<AdminSafeSpaceManagerProps> = ({
  channels,
  vents,
  discordUrl = 'https://discord.gg',
  onUpdateChannel,
  onUpdateDiscordUrl,
  onModerateVent,
  onDeleteVent,
  onCreateVent,
}) => {
  const [activeTab, setActiveTab] = useState<'channels' | 'vents'>('channels');
  const [editingChannelId, setEditingChannelId] = useState<string | null>(null);
  const [channelFormData, setChannelFormData] = useState<{
    title: string;
    description: string;
    linkUrl: string;
    actionText: string;
  }>({ title: '', description: '', linkUrl: '', actionText: '' });

  const [discordDraft, setDiscordDraft] = useState<string | null>(null);
  const currentDiscordUrl = discordDraft ?? discordUrl;
  const setCurrentDiscordUrl = (val: string) => setDiscordDraft(val);
  const [isDiscordSaving, setIsDiscordSaving] = useState(false);
  const [isChannelSaving, setIsChannelSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // New Vent Modal State
  const [isOpenVentModal, setIsOpenVentModal] = useState(false);
  const [ventForm, setVentForm] = useState<{
    category: string;
    message: string;
    mood: string;
  }>({
    category: 'Peer Encouragement',
    message: '',
    mood: 'Encouraging',
  });
  const [isVentSaving, setIsVentSaving] = useState(false);

  const handleStartEditChannel = (channel: SafeSpaceCategory) => {
    setEditingChannelId(channel.id);
    setChannelFormData({
      title: channel.title,
      description: channel.description,
      linkUrl: channel.linkUrl || '',
      actionText: channel.actionText,
    });
  };

  const handleSaveChannel = async (id: string) => {
    setIsChannelSaving(true);
    setActionError(null);
    try {
      await onUpdateChannel(id, channelFormData);
      setEditingChannelId(null);
      setSuccessToast('Channel settings updated successfully!');
      setTimeout(() => setSuccessToast(null), 3000);
    } catch (err: any) {
      setActionError(err.message || 'Failed to update channel');
    } finally {
      setIsChannelSaving(false);
    }
  };

  const handleSaveDiscord = async () => {
    setIsDiscordSaving(true);
    try {
      await onUpdateDiscordUrl(currentDiscordUrl);
      setDiscordDraft(null);
      setSuccessToast('Discord link updated successfully!');
      setTimeout(() => setSuccessToast(null), 3000);
    } catch (err: any) {
      setActionError(err.message || 'Failed to update Discord link');
    } finally {
      setIsDiscordSaving(false);
    }
  };

  const handleCreateVent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ventForm.message.trim()) return;

    setIsVentSaving(true);
    try {
      await onCreateVent({
        category: ventForm.category,
        message: ventForm.message.trim(),
        mood: ventForm.mood,
        date: 'Just now',
        status: 'published',
      });
      setIsOpenVentModal(false);
      setVentForm({ category: 'Peer Encouragement', message: '', mood: 'Encouraging' });
      setSuccessToast('Community encouragement note posted to Safe Space!');
      setTimeout(() => setSuccessToast(null), 3000);
    } catch (err: any) {
      setActionError(err.message || 'Failed to post note');
    } finally {
      setIsVentSaving(false);
    }
  };

  return (
    <div className="admin-manager-container">
      {/* Top Header */}
      <div className="admin-manager-header glass-card">
        <div className="manager-title-group">
          <div className="manager-icon-wrapper" style={{ color: '#f48fb1' }}>
            <HeartHandshake size={26} />
          </div>
          <div>
            <h2 className="manager-heading">Safe SpaECE Welfare & Community CMS</h2>
            <p className="manager-subheading">
              Manage mental health channels, confidential Google Form grievance links, Discord invites, and student encouragement notes
            </p>
          </div>
        </div>

        <div className="admin-filter-tabs">
          <button
            type="button"
            className={`filter-tab ${activeTab === 'channels' ? 'active' : ''}`}
            onClick={() => setActiveTab('channels')}
          >
            Intake Channels & Links
          </button>
          <button
            type="button"
            className={`filter-tab ${activeTab === 'vents' ? 'active' : ''}`}
            onClick={() => setActiveTab('vents')}
          >
            Community Vents Board ({vents.length})
          </button>
        </div>
      </div>

      {successToast && (
        <div className="admin-form-success-banner">
          <CheckCircle size={16} />
          <span>{successToast}</span>
        </div>
      )}

      {actionError && (
        <div className="admin-form-error-banner">
          <AlertCircle size={16} />
          <span>{actionError}</span>
        </div>
      )}

      {/* 1. CHANNELS TAB */}
      {activeTab === 'channels' && (
        <div className="safe-channels-grid">
          {/* Official Discord Community Card */}
          <div className="channel-manage-card glass-card">
            <div className="channel-card-head">
              <div className="channel-badge-icon" style={{ background: '#5865F2' }}>
                <Sparkles size={18} color="#fff" />
              </div>
              <div>
                <h4 className="channel-title">Official Discord Community Hub</h4>
                <p className="channel-desc">Live voice study halls, peer tutoring channels, and gaming night lounges</p>
              </div>
            </div>

            <div className="channel-form-body">
              <label>Discord Invite URL</label>
              <div className="admin-input-group">
                <input
                  type="text"
                  placeholder="https://discord.gg/your-org-code"
                  value={currentDiscordUrl}
                  onChange={(e) => setCurrentDiscordUrl(e.target.value)}
                  className="admin-input"
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={handleSaveDiscord}
                  disabled={isDiscordSaving}
                >
                  <Save size={15} />
                  <span>{isDiscordSaving ? 'Saving...' : 'Update Invite'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Intake Channels Cards */}
          {channels.map((chan) => {
            const isEditing = editingChannelId === chan.id;
            return (
              <div key={chan.id} className="channel-manage-card glass-card">
                <div className="channel-card-head">
                  <div className="channel-badge-icon" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    {chan.type === 'google-form' && <FileEdit size={18} color="#4fc3f7" />}
                    {chan.type === 'ngl-anonymous' && <MessageSquareText size={18} color="#ffb74d" />}
                    {chan.type === 'facebook' && <FacebookIcon />}
                  </div>
                  <div>
                    <h4 className="channel-title">{chan.title}</h4>
                    <p className="channel-desc">{chan.description}</p>
                  </div>
                </div>

                {!isEditing ? (
                  <div className="channel-view-body">
                    <div className="channel-meta-field">
                      <span className="field-label">Target Link URL:</span>
                      <span className="field-val">
                        {chan.linkUrl ? (
                          <a href={chan.linkUrl} target="_blank" rel="noreferrer" className="link-text">
                            <Link size={12} /> {chan.linkUrl}
                          </a>
                        ) : (
                          <span style={{ color: '#aaa' }}>Default modal popup configured</span>
                        )}
                      </span>
                    </div>
                    <div className="channel-meta-field">
                      <span className="field-label">Button Call to Action:</span>
                      <span className="field-val">{chan.actionText}</span>
                    </div>

                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary"
                      onClick={() => handleStartEditChannel(chan)}
                    >
                      <span>Edit Channel Information & URL</span>
                    </button>
                  </div>
                ) : (
                  <div className="channel-edit-body">
                    <div className="form-group">
                      <label>Channel Heading</label>
                      <input
                        type="text"
                        value={channelFormData.title}
                        onChange={(e) => setChannelFormData((p) => ({ ...p, title: e.target.value }))}
                        className="admin-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Description Subtitle</label>
                      <input
                        type="text"
                        value={channelFormData.description}
                        onChange={(e) => setChannelFormData((p) => ({ ...p, description: e.target.value }))}
                        className="admin-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Destination External URL (Google Form / NGL / FB)</label>
                      <input
                        type="text"
                        placeholder="https://forms.gle/... or https://ngl.link/..."
                        value={channelFormData.linkUrl}
                        onChange={(e) => setChannelFormData((p) => ({ ...p, linkUrl: e.target.value }))}
                        className="admin-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Button Label Text</label>
                      <input
                        type="text"
                        value={channelFormData.actionText}
                        onChange={(e) => setChannelFormData((p) => ({ ...p, actionText: e.target.value }))}
                        className="admin-input"
                      />
                    </div>

                    <div className="modal-actions-footer">
                      <button
                        type="button"
                        className="admin-btn admin-btn-secondary"
                        onClick={() => setEditingChannelId(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-primary"
                        onClick={() => handleSaveChannel(chan.id)}
                        disabled={isChannelSaving}
                      >
                        <Save size={15} />
                        <span>{isChannelSaving ? 'Saving...' : 'Save Channel'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 2. VENTS BOARD TAB */}
      {activeTab === 'vents' && (
        <div className="vents-manage-section">
          <div className="admin-toolbar glass-card">
            <div>
              <h4 style={{ margin: 0, fontWeight: 700 }}>Safe Space Community Board Notes</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
                Review and curate uplifting notes or public feedback displayed on the community wall
              </p>
            </div>

            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={() => setIsOpenVentModal(true)}
            >
              <Plus size={16} />
              <span>Post Encouragement Note</span>
            </button>
          </div>

          <div className="admin-content-table-wrapper glass-card">
            {vents.length === 0 ? (
              <div className="admin-empty-state">
                <MessageSquare size={48} className="empty-icon" />
                <h3>No community notes yet</h3>
                <p>Click the button above to publish an official peer encouragement note.</p>
              </div>
            ) : (
              <div className="admin-table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Category & Mood</th>
                      <th>Message Content</th>
                      <th>Date</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vents.map((vent) => {
                      const isPublished = vent.status !== 'rejected';
                      return (
                        <tr key={vent.id}>
                          <td>
                            <span className={`status-pill ${isPublished ? 'status-published' : 'status-draft'}`}>
                              {isPublished ? <CheckCircle size={13} /> : <XCircle size={13} />}
                              <span>{vent.status === 'published' ? 'Approved' : 'Pending/Hidden'}</span>
                            </span>
                          </td>
                          <td>
                            <div className="table-title-cell">
                              <span className="table-primary-title">{vent.category}</span>
                              <span className="table-secondary-meta">Mood: {vent.mood || 'Encouraging'}</span>
                            </div>
                          </td>
                          <td>
                            <p className="table-message-excerpt">"{vent.message}"</p>
                          </td>
                          <td>
                            <span className="table-secondary-meta">{vent.date}</span>
                          </td>
                          <td>
                            <div className="table-actions-cell">
                              {vent.status !== 'published' && (
                                <button
                                  type="button"
                                  className="action-icon-btn"
                                  title="Approve & Publish to Safe Space Wall"
                                  onClick={() => onModerateVent(vent.id, 'published')}
                                >
                                  <CheckCircle size={16} style={{ color: '#81c784' }} />
                                </button>
                              )}
                              {vent.status === 'published' && (
                                <button
                                  type="button"
                                  className="action-icon-btn"
                                  title="Hide from Wall"
                                  onClick={() => onModerateVent(vent.id, 'rejected')}
                                >
                                  <XCircle size={16} style={{ color: '#ffb74d' }} />
                                </button>
                              )}
                              <button
                                type="button"
                                className="action-icon-btn delete-action"
                                title="Delete Note"
                                onClick={() => onDeleteVent(vent.id)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Post Encouragement Note Modal */}
      {isOpenVentModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box glass-card report-form-modal">
            <div className="modal-header">
              <div className="modal-title-group">
                <HeartHandshake size={20} style={{ color: '#f48fb1' }} />
                <h3>Post Community Encouragement Note</h3>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setIsOpenVentModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateVent} className="admin-form">
              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={ventForm.category}
                    onChange={(e) => setVentForm((p) => ({ ...p, category: e.target.value }))}
                    className="admin-input"
                  >
                    <option value="Peer Encouragement">Peer Encouragement</option>
                    <option value="Academic Stress">Academic Stress Tip</option>
                    <option value="Facility Suggestion">Laboratory Suggestion</option>
                    <option value="General Announcement">Wellness Notice</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Tone / Mood</label>
                  <select
                    value={ventForm.mood}
                    onChange={(e) => setVentForm((p) => ({ ...p, mood: e.target.value }))}
                    className="admin-input"
                  >
                    <option value="Encouraging">Encouraging 🌟</option>
                    <option value="Grateful">Grateful 🙏</option>
                    <option value="Constructive">Constructive 💡</option>
                    <option value="Inspiring">Inspiring 🚀</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Note Message Content *</label>
                <textarea
                  rows={4}
                  placeholder="Share a message of encouragement to students preparing for midterms or working in the electronics laboratories..."
                  value={ventForm.message}
                  onChange={(e) => setVentForm((p) => ({ ...p, message: e.target.value }))}
                  className="admin-textarea"
                  required
                />
              </div>

              <div className="modal-actions-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setIsOpenVentModal(false)}
                  disabled={isVentSaving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={isVentSaving}
                >
                  {isVentSaving ? 'Posting...' : 'Publish to Safe Space Wall'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
