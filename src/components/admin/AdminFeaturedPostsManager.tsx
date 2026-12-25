import React, { useState } from 'react';
import {
  Plus,
  Share2,
  ExternalLink,
  Edit3,
  Trash2,
  Eye,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  X,
  CheckCircle2,
  RefreshCw,
  Upload,
} from 'lucide-react';
import type { FeatureItem } from '../../types';
import { parseSocialMediaUrl } from '../../services/api';
import { uploadMedia } from '../../lib/supabase';

interface AdminFeaturedPostsManagerProps {
  features: FeatureItem[];
  onCreate: (data: Partial<FeatureItem>) => Promise<void>;
  onUpdate: (id: string, data: Partial<FeatureItem>) => Promise<void>;
  onReorder: (orderedIds: string[]) => Promise<void>;
  onToggleStatus: (id: string, status: 'draft' | 'published') => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isCreateOpen: boolean;
  onOpenCreate: () => void;
  onCloseCreate: () => void;
}

const CATEGORIES = [
  'Technical Workshop',
  'Competition',
  'Advocacy',
  'Career & OJT',
  'Convention',
  'Community Outreach',
  'General Highlight',
];

export const AdminFeaturedPostsManager: React.FC<AdminFeaturedPostsManagerProps> = ({
  features,
  onCreate,
  onUpdate,
  onReorder,
  onToggleStatus,
  onDelete,
  isCreateOpen,
  onOpenCreate,
  onCloseCreate,
}) => {
  // Editing state
  const [editingItem, setEditingItem] = useState<FeatureItem | null>(null);

  // Form states
  const [url, setUrl] = useState('');
  const [displayTitle, setDisplayTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Technical Workshop');
  const [status, setStatus] = useState<'draft' | 'published'>('published');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [imageUrl, setImageUrl] = useState('');

  // Link parse inspection state
  const [isParsing, setIsParsing] = useState(false);
  const [parsedData, setParsedData] = useState<any | null>(null);
  const [parseError, setParseError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Preview Modal
  const [previewItem, setPreviewItem] = useState<FeatureItem | null>(null);

  const openFormForCreate = () => {
    setEditingItem(null);
    setUrl('');
    setDisplayTitle('');
    setCaption('');
    setCategory('Technical Workshop');
    setStatus('published');
    setDisplayOrder(features.length + 1);
    setImageUrl('');
    setParsedData(null);
    setParseError('');
    setFormError('');
    onOpenCreate();
  };

  const openFormForEdit = (feat: FeatureItem) => {
    setEditingItem(feat);
    setUrl(feat.originalUrl || feat.link || '');
    setDisplayTitle(feat.displayTitle || feat.title);
    setCaption(feat.caption || feat.content);
    setCategory(feat.category || 'Technical Workshop');
    setStatus(feat.status || 'published');
    setDisplayOrder(feat.displayOrder || 1);
    setImageUrl(feat.imageUrl || '');
    setParsedData({
      platform: feat.platform || 'facebook',
      postId: feat.postId,
      embedUrl: feat.embedHtml,
    });
    setParseError('');
    setFormError('');
    onOpenCreate();
  };

  // Automatic Link Detection & Parsing
  const handleParseUrl = async (inputUrl?: string) => {
    const targetUrl = (inputUrl !== undefined ? inputUrl : url).trim();
    if (!targetUrl) {
      setParseError('Please paste a Facebook or Instagram post URL.');
      return;
    }

    setIsParsing(true);
    setParseError('');

    try {
      const result = await parseSocialMediaUrl(targetUrl);
      setParsedData(result);
      if (!displayTitle.trim() && result.suggestedTitle) {
        setDisplayTitle(result.suggestedTitle);
      }
      if (!category.trim() && result.suggestedCategory) {
        setCategory(result.suggestedCategory);
      }
      if (!imageUrl.trim() && result.previewThumbnail) {
        setImageUrl(result.previewThumbnail);
      }
    } catch (err: any) {
      setParseError(err.message || 'Failed to detect social media URL.');
      setParsedData(null);
    } finally {
      setIsParsing(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    setFormError('');
    try {
      const { url: uploadedUrl, error } = await uploadMedia(file, 'features');
      if (error) {
        setFormError(error);
      } else {
        setImageUrl(uploadedUrl);
      }
    } catch (err: any) {
      setFormError(err?.message || 'Failed to upload card image.');
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setFormError('Social media post URL is required.');
      return;
    }
    if (!displayTitle.trim()) {
      setFormError('Display title is required.');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const payload: Partial<FeatureItem> = {
        title: displayTitle.trim(),
        content: caption.trim() || 'Featured update from JIECEP PUP Maragondon Campus.',
        displayTitle: displayTitle.trim(),
        caption: caption.trim(),
        originalUrl: url.trim(),
        link: url.trim(),
        category: category.trim(),
        imageUrl: imageUrl.trim() || undefined,
        status,
        displayOrder,
        platform: parsedData?.platform || 'facebook',
        postId: parsedData?.postId,
        embedHtml: parsedData?.embedHtml,
      };

      if (editingItem) {
        await onUpdate(editingItem.id, payload);
      } else {
        await onCreate(payload);
      }
      onCloseCreate();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save featured post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reorder Handler: Move Up / Down
  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= features.length) return;

    const copy = [...features];
    const temp = copy[index];
    copy[index] = copy[newIndex];
    copy[newIndex] = temp;

    const orderedIds = copy.map((f) => f.id);
    await onReorder(orderedIds);
  };

  return (
    <div className="admin-module-container">
      {/* Module Toolbar */}
      <div className="module-toolbar glass-card">
        <div className="toolbar-info-col">
          <h3 className="toolbar-title">Featured Social Media Highlights</h3>
          <p className="toolbar-desc">
            Manage Facebook and Instagram posts shown on the homepage carousel. Paste a public post URL to generate an embed or linked card.
          </p>
        </div>

        <button
          type="button"
          className="primary-btn toolbar-cta"
          onClick={openFormForCreate}
        >
          <Plus size={18} /> Feature Social Post
        </button>
      </div>

      {/* Featured Posts Cards List */}
      <div className="admin-items-list">
        {features.length === 0 ? (
          <div className="empty-module-card glass-card">
            <Share2 size={36} style={{ color: 'var(--text-dim)', marginBottom: '0.75rem' }} />
            <h4>No featured social posts yet</h4>
            <p>Paste a Facebook or Instagram post link to showcase organization highlights.</p>
            <button
              type="button"
              className="primary-btn"
              style={{ marginTop: '1rem' }}
              onClick={openFormForCreate}
            >
              <Plus size={16} /> Add First Featured Post
            </button>
          </div>
        ) : (
          features.map((feat, index) => {
            const isPublished = feat.status === 'published';
            const isFB = feat.platform === 'facebook' || feat.originalUrl?.includes('facebook');
            const isIG = feat.platform === 'instagram' || feat.originalUrl?.includes('instagram');

            return (
              <div key={feat.id} className="admin-content-card glass-card">
                {/* Reorder Arrows on Desktop */}
                <div className="reorder-col">
                  <button
                    type="button"
                    className="reorder-arrow-btn"
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0}
                    title="Move higher on homepage carousel"
                    aria-label="Move Up"
                  >
                    <ArrowUp size={16} />
                  </button>
                  <span className="order-number-badge">#{index + 1}</span>
                  <button
                    type="button"
                    className="reorder-arrow-btn"
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === features.length - 1}
                    title="Move lower on homepage carousel"
                    aria-label="Move Down"
                  >
                    <ArrowDown size={16} />
                  </button>
                </div>

                {/* Primary Card Details */}
                <div className="card-primary-col">
                  <div className="card-badge-row">
                    <span className={`social-platform-badge ${isFB ? 'fb' : isIG ? 'ig' : 'custom'}`}>
                      {isFB ? 'Facebook' : isIG ? 'Instagram' : 'Social Link'}
                    </span>
                    <span className="ann-category-pill">{feat.category || 'Highlight'}</span>
                    <span className={`status-pill ${isPublished ? 'published' : 'draft'}`}>
                      {isPublished ? '● Published' : '○ Draft'}
                    </span>
                  </div>

                  <h3 className="card-title-text">{feat.displayTitle || feat.title}</h3>
                  <p className="card-excerpt-text">{feat.caption || feat.content}</p>

                  <div className="social-url-row">
                    <ExternalLink size={13} />
                    <a
                      href={feat.originalUrl || feat.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-url-link"
                    >
                      {feat.originalUrl || feat.link || 'View original social post'}
                    </a>
                  </div>
                </div>

                {/* Actions Column */}
                <div className="card-actions-col">
                  <button
                    type="button"
                    className={`toggle-status-btn ${isPublished ? 'published' : 'draft'}`}
                    onClick={() =>
                      onToggleStatus(feat.id, isPublished ? 'draft' : 'published')
                    }
                  >
                    {isPublished ? 'Unpublish' : 'Publish'}
                  </button>

                  <div className="icon-actions-group">
                    <button
                      type="button"
                      className="icon-action-btn"
                      onClick={() => setPreviewItem(feat)}
                      title="Preview card render"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn"
                      onClick={() => openFormForEdit(feat)}
                      title="Edit details"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn danger"
                      onClick={() => setDeleteConfirmId(feat.id)}
                      title="Delete card"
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

      {/* CREATE / EDIT MODAL */}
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
                <Share2 size={20} className="modal-header-icon" />
                <h3>{editingItem ? 'Edit Featured Social Post' : 'Feature New Social Post'}</h3>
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
              {/* Step 1: Social Media URL with Auto-Parse */}
              <div className="form-group">
                <label className="form-label">
                  Social Media Post URL (Facebook or Instagram) <span className="req">*</span>
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://www.facebook.com/... or https://www.instagram.com/p/..."
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      if (parseError) setParseError('');
                    }}
                    onBlur={() => {
                      if (url.trim() && !parsedData) handleParseUrl(url);
                    }}
                    required
                  />
                  <button
                    type="button"
                    className="primary-btn"
                    style={{ flexShrink: 0, padding: '0.6rem 1rem' }}
                    onClick={() => handleParseUrl(url)}
                    disabled={isParsing || !url.trim()}
                  >
                    {isParsing ? <RefreshCw size={16} className="spin" /> : 'Inspect Link'}
                  </button>
                </div>
                {parseError && (
                  <span style={{ fontSize: '0.75rem', color: '#ff8a80', marginTop: '0.3rem', display: 'block' }}>
                    {parseError}
                  </span>
                )}
              </div>

              {/* Parsed Platform Preview Badge */}
              {parsedData && (
                <div className="parsed-platform-box">
                  <CheckCircle2 size={18} style={{ color: '#69F0AE' }} />
                  <div>
                    <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                      Recognized Platform: {parsedData.platform === 'facebook' ? 'Facebook Post' : 'Instagram Post / Reel'}
                    </span>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                      Post ID: {parsedData.postId || 'Verified'} • Official embed ready
                    </div>
                  </div>
                </div>
              )}

              {/* Display Title Override */}
              <div className="form-group">
                <label className="form-label">
                  Display Title <span className="req">*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. CIRCUIT DESIGN & PCB WORKSHOP"
                  value={displayTitle}
                  onChange={(e) => setDisplayTitle(e.target.value)}
                  required
                />
              </div>

              {/* Category & Status */}
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Category / Label</label>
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
                    <option value="published">Published (Visible on Homepage)</option>
                    <option value="draft">Draft (Admin Only)</option>
                  </select>
                </div>
              </div>

              {/* Caption Override */}
              <div className="form-group">
                <label className="form-label">Caption / Highlight Summary</label>
                <textarea
                  className="form-textarea"
                  placeholder="Brief highlight description displayed on the feature card..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Cover Image Upload & URL */}
              <div className="form-group">
                <label className="form-label">Card Cover Image (Optional — Upload or URL)</label>
                <div className="file-upload-box" style={{ marginBottom: '0.6rem' }}>
                  <Upload size={18} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploadingImage || isSubmitting}
                  />
                  <span>
                    {isUploadingImage
                      ? 'Compressing to WebP & uploading to Supabase Storage...'
                      : 'Click to upload cover image (auto-compressed to WebP, max 5MB)'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="Or paste a public image URL (https://...)"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                  {imageUrl && (
                    <button
                      type="button"
                      className="ghost-btn"
                      style={{ flexShrink: 0 }}
                      onClick={() => setImageUrl('')}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Interactive Preview of Embedded Card */}
              <div className="form-preview-section">
                <span className="preview-label">Live Carousel Card Preview:</span>
                <div className="mini-card-preview glass-card">
                  <div className="mini-card-thumb">
                    {imageUrl ? (
                      <img src={imageUrl} alt="Thumbnail Preview" />
                    ) : (
                      <div className="landscape-placeholder">
                        <span>JIECEP PUP-MC COVER</span>
                      </div>
                    )}
                  </div>
                  <div className="mini-card-body">
                    <span className="mini-cat-tag">{category}</span>
                    <h4 className="mini-title">{displayTitle || 'FEATURE TITLE'}</h4>
                    <p className="mini-desc">{caption || 'Post description highlight.'}</p>
                  </div>
                </div>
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
                  {isSubmitting ? 'Saving...' : editingItem ? 'Update Post' : 'Publish to Homepage'}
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
            <h3>Remove Featured Post?</h3>
            <p>
              Are you sure you want to remove this featured post from the homepage carousel? The original social media post on Facebook/Instagram will remain untouched.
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
                onClick={async () => {
                  await onDelete(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
              >
                Remove from Website
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EMBED PREVIEW MODAL */}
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
                <Share2 size={16} />
                <span>Featured Social Post Preview</span>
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

            <div className="preview-card-body">
              <div className="preview-badge-row">
                <span className="social-platform-badge">
                  {previewItem.platform?.toUpperCase() || 'SOCIAL MEDIA'}
                </span>
                <span className="ann-category-pill">{previewItem.category}</span>
              </div>

              <h2 className="preview-title">{previewItem.displayTitle || previewItem.title}</h2>
              <p className="preview-content-text">{previewItem.caption || previewItem.content}</p>

              {previewItem.imageUrl && (
                <div className="preview-cover-box" style={{ maxHeight: 220 }}>
                  <img src={previewItem.imageUrl} alt={previewItem.title} />
                </div>
              )}

              <div className="preview-social-source">
                <span>Original Link:</span>
                <a
                  href={previewItem.originalUrl || previewItem.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-source-btn"
                >
                  <ExternalLink size={14} /> Open on{' '}
                  {previewItem.platform === 'instagram' ? 'Instagram' : 'Facebook'}
                </a>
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
