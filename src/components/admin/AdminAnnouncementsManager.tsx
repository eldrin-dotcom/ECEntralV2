import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  AlertCircle,
  Calendar,
  X,
  Megaphone,
  Upload,
} from 'lucide-react';
import type { Announcement } from '../../types';
import { uploadMedia } from '../../lib/supabase';

interface AdminAnnouncementsManagerProps {
  announcements: Announcement[];
  onCreate: (data: Partial<Announcement>) => Promise<void>;
  onUpdate: (id: string, data: Partial<Announcement>) => Promise<void>;
  onToggleStatus: (id: string, status: 'draft' | 'published') => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isCreateOpen: boolean;
  onOpenCreate: () => void;
  onCloseCreate: () => void;
}

const CATEGORIES = [
  'General',
  'Academics',
  'Student Welfare',
  'Transparency',
  'Events & Assembly',
  'Competitions',
  'Career & OJT',
];

export const AdminAnnouncementsManager: React.FC<AdminAnnouncementsManagerProps> = ({
  announcements,
  onCreate,
  onUpdate,
  onToggleStatus,
  onDelete,
  isCreateOpen,
  onOpenCreate,
  onCloseCreate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Edit State
  const [editingItem, setEditingItem] = useState<Announcement | null>(null);

  // Preview Modal State
  const [previewItem, setPreviewItem] = useState<Announcement | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [coverImage, setCoverImage] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [status, setStatus] = useState<'draft' | 'published'>('published');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete Confirmation Dialog
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Filtered List
  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesTitle = a.title.toLowerCase().includes(q);
        const matchesContent = a.content.toLowerCase().includes(q);
        const matchesCategory = a.category?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesContent && !matchesCategory) return false;
      }
      return true;
    });
  }, [announcements, statusFilter, categoryFilter, searchTerm]);

  const openFormForCreate = () => {
    setEditingItem(null);
    setTitle('');
    setDescription('');
    setContent('');
    setCategory('General');
    setCoverImage('');
    setUrgent(false);
    setStatus('published');
    setFormError('');
    onOpenCreate();
  };

  const openFormForEdit = (ann: Announcement) => {
    setEditingItem(ann);
    setTitle(ann.title);
    setDescription(ann.description || '');
    setContent(ann.content);
    setCategory(ann.category || 'General');
    setCoverImage(ann.coverImage || '');
    setUrgent(Boolean(ann.urgent));
    setStatus(ann.status || 'published');
    setFormError('');
    onOpenCreate();
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCover(true);
    setFormError('');
    try {
      const { url, error } = await uploadMedia(file, 'announcements');
      if (error) {
        setFormError(error);
      } else {
        setCoverImage(url);
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to upload cover image.');
    } finally {
      setIsUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please provide an announcement title.');
      return;
    }
    if (!content.trim()) {
      setFormError('Please enter announcement body content.');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const payload: Partial<Announcement> = {
        title: title.trim(),
        description: description.trim() || content.substring(0, 120),
        content: content.trim(),
        category: category.trim(),
        coverImage: coverImage.trim() || undefined,
        urgent,
        status,
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).toUpperCase(),
      };

      if (editingItem) {
        await onUpdate(editingItem.id, payload);
      } else {
        await onCreate(payload);
      }
      onCloseCreate();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save announcement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDelete(id);
      setDeleteConfirmId(null);
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  return (
    <div className="admin-module-container">
      {/* Module Header Toolbar */}
      <div className="module-toolbar glass-card">
        <div className="toolbar-left">
          <div className="toolbar-search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search announcements..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="toolbar-search-input"
            />
            {searchTerm && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearchTerm('')}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="toolbar-filters">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="toolbar-select"
            >
              <option value="all">All Statuses ({announcements.length})</option>
              <option value="published">
                Published ({announcements.filter((a) => a.status === 'published').length})
              </option>
              <option value="draft">
                Drafts ({announcements.filter((a) => a.status === 'draft').length})
              </option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="toolbar-select"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          className="primary-btn toolbar-cta"
          onClick={openFormForCreate}
        >
          <Plus size={18} /> New Announcement
        </button>
      </div>

      {/* Announcements List Table / Cards */}
      <div className="admin-items-list">
        {filteredAnnouncements.length === 0 ? (
          <div className="empty-module-card glass-card">
            <AlertCircle size={36} style={{ color: 'var(--text-dim)', marginBottom: '0.75rem' }} />
            <h4>No announcements found</h4>
            <p>
              {searchTerm || statusFilter !== 'all' || categoryFilter !== 'all'
                ? 'Try adjusting your search query or status filters.'
                : 'Get started by publishing your first organization announcement.'}
            </p>
            <button
              type="button"
              className="primary-btn"
              style={{ marginTop: '1rem' }}
              onClick={openFormForCreate}
            >
              <Plus size={16} /> Create New Announcement
            </button>
          </div>
        ) : (
          filteredAnnouncements.map((ann) => {
            const isPublished = ann.status === 'published';
            return (
              <div key={ann.id} className="admin-content-card glass-card">
                <div className="card-primary-col">
                  {/* Category and Date Badge */}
                  <div className="card-badge-row">
                    <span className="ann-category-pill">{ann.category || 'General'}</span>
                    <span className="ann-date-pill">
                      <Calendar size={12} /> {ann.date}
                    </span>
                    {ann.urgent && <span className="urgent-pill">URGENT</span>}
                    <span className={`status-pill ${isPublished ? 'published' : 'draft'}`}>
                      {isPublished ? '● Published' : '○ Draft'}
                    </span>
                  </div>

                  {/* Title & Excerpt */}
                  <h3 className="card-title-text">{ann.title}</h3>
                  <p className="card-excerpt-text">
                    {ann.description || ann.content}
                  </p>

                  {/* Author & Timestamp */}
                  <div className="card-footer-meta">
                    <span>
                      Author:{' '}
                      <strong>{ann.author?.name || 'JIECEP Executive Officer'}</strong>
                    </span>
                    {ann.updatedAt && (
                      <span className="meta-sep">•</span>
                    )}
                    {ann.updatedAt && (
                      <span>
                        Updated:{' '}
                        {new Date(ann.updatedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions Column */}
                <div className="card-actions-col">
                  {/* Status Toggle Button */}
                  <button
                    type="button"
                    className={`toggle-status-btn ${isPublished ? 'published' : 'draft'}`}
                    onClick={() =>
                      onToggleStatus(ann.id, isPublished ? 'draft' : 'published')
                    }
                    title={isPublished ? 'Unpublish from website' : 'Publish to website'}
                  >
                    {isPublished ? 'Unpublish' : 'Publish'}
                  </button>

                  <div className="icon-actions-group">
                    {/* Live Preview Button */}
                    <button
                      type="button"
                      className="icon-action-btn"
                      onClick={() => setPreviewItem(ann)}
                      title="Preview how it looks on website"
                      aria-label="Preview"
                    >
                      <Eye size={16} />
                    </button>

                    {/* Edit Button */}
                    <button
                      type="button"
                      className="icon-action-btn"
                      onClick={() => openFormForEdit(ann)}
                      title="Edit announcement"
                      aria-label="Edit"
                    >
                      <Edit3 size={16} />
                    </button>

                    {/* Delete Button */}
                    <button
                      type="button"
                      className="icon-action-btn danger"
                      onClick={() => setDeleteConfirmId(ann.id)}
                      title="Delete announcement"
                      aria-label="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CREATE / EDIT MODAL DRAWER */}
      {isCreateOpen && (
        <div className="admin-modal-backdrop" onClick={onCloseCreate}>
          <div
            className="admin-form-modal glass-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="admin-modal-header">
              <div className="modal-title-wrap">
                <Megaphone size={20} className="modal-header-icon" />
                <h3>{editingItem ? 'Edit Announcement' : 'Create New Announcement'}</h3>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={onCloseCreate}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="form-error-callout">
                <AlertCircle size={16} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="admin-modal-form">
              {/* Title */}
              <div className="form-group">
                <label className="form-label">
                  Announcement Title <span className="req">*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. GENERAL ASSEMBLY 2026: CONNECT, INNOVATE, LEAD"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={160}
                  required
                />
                <span className="form-help-text">
                  Clear, all-caps or title case headline for the public announcement card.
                </span>
              </div>

              {/* Category & Status Grid */}
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Publication Status</label>
                  <select
                    className="form-input"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                  >
                    <option value="published">Published (Visible on Public Website)</option>
                    <option value="draft">Draft (Saved only in Admin Portal)</option>
                  </select>
                </div>
              </div>

              {/* Urgent Flag & Short Excerpt */}
              <div className="form-group">
                <label className="form-label">Short Description / Excerpt</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Brief one-sentence highlight displayed on homepage pill..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={200}
                />
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={urgent}
                    onChange={(e) => setUrgent(e.target.checked)}
                  />
                  <span>Mark as Urgent Notice (Adds highlighted indicator)</span>
                </label>
              </div>

              {/* Cover Image Upload & URL */}
              <div className="form-group">
                <label className="form-label">Cover Image (Optional — Upload or URL)</label>
                <div className="file-upload-box" style={{ marginBottom: '0.6rem' }}>
                  <Upload size={18} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    disabled={isUploadingCover || isSubmitting}
                  />
                  <span>
                    {isUploadingCover
                      ? 'Compressing to WebP & uploading to Supabase Storage...'
                      : 'Click to upload cover image (auto-compressed to WebP, max 5MB)'}
                  </span>
                </div>
                <input
                  type="url"
                  className="form-input"
                  placeholder="Or paste a public image URL (https://...)"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                />
                {coverImage && (
                  <div className="img-preview-box" style={{ position: 'relative' }}>
                    <img
                      src={coverImage}
                      alt="Cover Preview"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <button
                      type="button"
                      className="ghost-btn"
                      style={{ marginTop: '0.4rem', fontSize: '0.78rem' }}
                      onClick={() => setCoverImage('')}
                    >
                      Remove Cover Image
                    </button>
                  </div>
                )}
              </div>

              {/* Main Content */}
              <div className="form-group">
                <label className="form-label">
                  Full Announcement Content <span className="req">*</span>
                </label>
                <textarea
                  className="form-textarea"
                  placeholder="Enter full memo or announcement details. Line breaks and paragraphs are preserved on the public modal..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                  required
                />
              </div>

              {/* Modal Actions */}
              <div className="modal-actions-bar">
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={onCloseCreate}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    'Saving...'
                  ) : editingItem ? (
                    'Update Announcement'
                  ) : status === 'published' ? (
                    'Publish Announcement'
                  ) : (
                    'Save Draft'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteConfirmId && (
        <div className="admin-modal-backdrop" onClick={() => setDeleteConfirmId(null)}>
          <div
            className="confirm-dialog glass-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="confirm-icon danger">
              <Trash2 size={28} />
            </div>
            <h3>Delete Announcement?</h3>
            <p>
              Are you sure you want to permanently delete this announcement? This action will remove it from both the admin dashboard and the live website.
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="danger-btn"
                onClick={() => handleDelete(deleteConfirmId)}
              >
                Yes, Delete Announcement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIVE PREVIEW MODAL */}
      {previewItem && (
        <div className="admin-modal-backdrop" onClick={() => setPreviewItem(null)}>
          <div
            className="preview-card-modal glass-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="preview-modal-top">
              <div className="preview-badge-label">
                <Eye size={16} />
                <span>Live Website Preview</span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setPreviewItem(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {/* Rendered mimicking the actual SectionModal & Announcements pill */}
            <div className="preview-card-body">
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <span className="ann-category-pill">{previewItem.category}</span>
                {previewItem.urgent && <span className="urgent-pill">URGENT</span>}
                <span className="ann-date-pill">{previewItem.date}</span>
              </div>

              <h2 className="preview-title">{previewItem.title}</h2>

              {previewItem.coverImage && (
                <div className="preview-cover-box">
                  <img src={previewItem.coverImage} alt={previewItem.title} />
                </div>
              )}

              <div className="preview-content-text">
                <p>{previewItem.content}</p>
              </div>

              <div className="preview-meta-footer">
                <span>By {previewItem.author?.name || 'JIECEP Executive Officer'}</span>
                <span>Status: {previewItem.status?.toUpperCase()}</span>
              </div>
            </div>

            <div className="preview-modal-footer">
              <button
                type="button"
                className="primary-btn"
                onClick={() => setPreviewItem(null)}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
