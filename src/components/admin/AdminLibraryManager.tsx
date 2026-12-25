import React, { useState } from 'react';
import {
  Plus,
  FolderGit2,
  RefreshCw,
  ExternalLink,
  Edit3,
  Trash2,
  AlertCircle,
  CheckCircle2,
  FileText,
  FileSpreadsheet,
  Presentation,
  FileArchive,
  File,
  ChevronDown,
  ChevronUp,
  Download,
  Calendar,
  X,
} from 'lucide-react';
import type { LibraryFolder, DriveFileItem, YearLevel, Semester } from '../../types';
import { validateDriveFolder, syncLibraryFolder } from '../../services/api';

interface AdminLibraryManagerProps {
  folders: LibraryFolder[];
  onCreate: (data: Partial<LibraryFolder>) => Promise<void>;
  onUpdate: (id: string, data: Partial<LibraryFolder>) => Promise<void>;
  onSync?: (id: string) => Promise<LibraryFolder>;
  onToggleStatus: (id: string, status: 'draft' | 'published') => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isCreateOpen: boolean;
  onOpenCreate: () => void;
  onCloseCreate: () => void;
}

const YEAR_LEVELS: { id: YearLevel; label: string }[] = [
  { id: 'first', label: 'First Year' },
  { id: 'second', label: 'Second Year' },
  { id: 'third', label: 'Third Year' },
  { id: 'fourth', label: 'Fourth Year' },
];

export const AdminLibraryManager: React.FC<AdminLibraryManagerProps> = ({
  folders,
  onCreate,
  onUpdate,
  onSync,
  onToggleStatus,
  onDelete,
  isCreateOpen,
  onOpenCreate,
  onCloseCreate,
}) => {
  // Editing state
  const [editingItem, setEditingItem] = useState<LibraryFolder | null>(null);

  // Form states
  const [driveUrl, setDriveUrl] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [subjectCode, setSubjectCode] = useState('ECE 211');
  const [subjectName, setSubjectName] = useState('Electronics 1: Electronic Devices & Circuits');
  const [yearLevel, setYearLevel] = useState<YearLevel>('second');
  const [semester, setSemester] = useState<Semester>('first');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('published');
  const [displayOrder, setDisplayOrder] = useState<number>(1);

  // Validation / extraction state
  const [isValidating, setIsValidating] = useState(false);
  const [extractedFiles, setExtractedFiles] = useState<DriveFileItem[]>([]);
  const [validationSuccess, setValidationSuccess] = useState<string | null>(null);
  const [validationError, setValidationError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Syncing folder state
  const [syncingFolderId, setSyncingFolderId] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<{ id: string; text: string } | null>(null);

  // Expand / collapse folder files
  const [expandedFolderId, setExpandedFolderId] = useState<string | null>(null);

  // Delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const openFormForCreate = () => {
    setEditingItem(null);
    setDriveUrl('');
    setDisplayName('');
    setSubjectCode('MATH 111');
    setSubjectName('Differential Calculus');
    setYearLevel('first');
    setSemester('first');
    setDescription('');
    setStatus('published');
    setDisplayOrder(folders.length + 1);
    setExtractedFiles([]);
    setValidationSuccess(null);
    setValidationError('');
    setFormError('');
    onOpenCreate();
  };

  const openFormForEdit = (f: LibraryFolder) => {
    setEditingItem(f);
    setDriveUrl(f.originalUrl);
    setDisplayName(f.displayName);
    setSubjectCode(f.subjectCode);
    setSubjectName(f.subjectName);
    setYearLevel(f.yearLevel);
    setSemester(f.semester);
    setDescription(f.description || '');
    setStatus(f.status);
    setDisplayOrder(f.displayOrder);
    setExtractedFiles(f.files || []);
    setValidationSuccess(null);
    setValidationError('');
    setFormError('');
    onOpenCreate();
  };

  // Google Drive URL Verification & Extraction
  const handleVerifyDriveUrl = async () => {
    if (!driveUrl.trim()) {
      setValidationError('Please enter a Google Drive folder URL or ID.');
      return;
    }

    setIsValidating(true);
    setValidationError('');
    setValidationSuccess(null);

    try {
      const result = await validateDriveFolder(driveUrl.trim());
      if (!result.isValid) {
        setExtractedFiles([]);
        setValidationError(
          result.error ||
            'Could not verify Google Drive folder. Ensure the link is valid and sharing is set to "Anyone with the link can view".'
        );
        return;
      }

      setExtractedFiles(result.files);
      setValidationSuccess(
        result.isSimulated
          ? `Simulated preview (${result.filesCount} sample files) — set VITE_GOOGLE_DRIVE_API_KEY for live Google Drive retrieval.`
          : `✓ Verified Drive Folder: Successfully cataloged ${result.filesCount} resource file${
              result.filesCount === 1 ? '' : 's'
            }!`
      );

      if (!displayName.trim() && result.suggestedName) {
        setDisplayName(result.suggestedName);
      }
      if (!description.trim() && result.description) {
        setDescription(result.description);
      }
    } catch (err: any) {
      setValidationError(
        err.message ||
          'Could not verify Google Drive folder. Please verify the folder link and ensure sharing permission is set to "Anyone with the link can view".'
      );
    } finally {
      setIsValidating(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driveUrl.trim()) {
      setFormError('Google Drive folder URL is required.');
      return;
    }
    if (!displayName.trim()) {
      setFormError('Folder display name is required.');
      return;
    }
    if (!subjectCode.trim()) {
      setFormError('Subject code is required (e.g. MATH 111, ECE 211).');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const payload: Partial<LibraryFolder> = {
        originalUrl: driveUrl.trim(),
        displayName: displayName.trim(),
        subjectCode: subjectCode.trim().toUpperCase(),
        subjectName: subjectName.trim(),
        yearLevel,
        semester,
        description: description.trim(),
        status,
        displayOrder,
        files: extractedFiles,
      };

      if (editingItem) {
        await onUpdate(editingItem.id, payload);
      } else {
        await onCreate(payload);
      }
      onCloseCreate();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save E-Library folder.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Sync Folder Files from Google Drive
  const handleSyncFolder = async (folderId: string) => {
    setSyncingFolderId(folderId);
    setSyncMessage(null);
    try {
      const updated = onSync ? await onSync(folderId) : await syncLibraryFolder(folderId);
      setSyncMessage({
        id: folderId,
        text: `✓ Refreshed! Synced ${updated.files?.length || 0} files from Google Drive.`,
      });
      setTimeout(() => setSyncMessage(null), 4000);
    } catch (err: any) {
      setSyncMessage({
        id: folderId,
        text: `Sync failed: ${err?.message || 'Unable to sync folder'}`,
      });
    } finally {
      setSyncingFolderId(null);
    }
  };

  // Helper to render appropriate file icon
  const getFileIcon = (file: DriveFileItem) => {
    const ext = file.fileExtension?.toLowerCase() || '';
    if (ext === 'pdf') return <FileText size={18} className="file-icon-pdf" />;
    if (ext === 'docx' || ext === 'doc') return <FileText size={18} className="file-icon-doc" />;
    if (ext === 'pptx' || ext === 'ppt') return <Presentation size={18} className="file-icon-ppt" />;
    if (ext === 'xlsx' || ext === 'xls') return <FileSpreadsheet size={18} className="file-icon-xls" />;
    if (ext === 'zip' || ext === 'rar') return <FileArchive size={18} className="file-icon-zip" />;
    return <File size={18} className="file-icon-generic" />;
  };

  return (
    <div className="admin-module-container">
      {/* Module Toolbar */}
      <div className="module-toolbar glass-card">
        <div className="toolbar-info-col">
          <h3 className="toolbar-title">E-Library Google Drive Manager</h3>
          <p className="toolbar-desc">
            Organize academic reviewers, lecture slide decks, and exam archives by simply pasting Google Drive folder links. Drive contents automatically map into the public E-Library.
          </p>
        </div>

        <button
          type="button"
          className="primary-btn toolbar-cta"
          onClick={openFormForCreate}
        >
          <Plus size={18} /> Register Drive Folder
        </button>
      </div>

      {/* Folders List */}
      <div className="admin-items-list">
        {folders.length === 0 ? (
          <div className="empty-module-card glass-card">
            <FolderGit2 size={36} style={{ color: 'var(--text-dim)', marginBottom: '0.75rem' }} />
            <h4>No E-Library folders registered yet</h4>
            <p>Paste a Google Drive folder URL to make academic materials available to students.</p>
            <button
              type="button"
              className="primary-btn"
              style={{ marginTop: '1rem' }}
              onClick={openFormForCreate}
            >
              <Plus size={16} /> Register First Drive Folder
            </button>
          </div>
        ) : (
          folders.map((folder) => {
            const isPublished = folder.status === 'published';
            const isExpanded = expandedFolderId === folder.id;
            const isSyncing = syncingFolderId === folder.id;
            const feedbackMsg = syncMessage?.id === folder.id ? syncMessage.text : null;

            return (
              <div key={folder.id} className="admin-folder-card glass-card">
                {/* Folder Summary Row */}
                <div className="folder-summary-row">
                  <div className="folder-primary-col">
                    <div className="card-badge-row">
                      <span className="subject-tag-pill">
                        {folder.subjectCode} • {folder.subjectName}
                      </span>
                      <span className="ann-category-pill">
                        {folder.yearLevel.toUpperCase()} YEAR • {folder.semester.toUpperCase()} SEM
                      </span>
                      <span className={`status-pill ${isPublished ? 'published' : 'draft'}`}>
                        {isPublished ? '● Published' : '○ Draft'}
                      </span>
                    </div>

                    <h3 className="card-title-text">{folder.displayName}</h3>
                    {folder.description && (
                      <p className="card-excerpt-text">{folder.description}</p>
                    )}

                    <div className="folder-meta-row">
                      <span className="file-count-badge">
                        <FileText size={13} /> {folder.files?.length || 0} Synced Files
                      </span>
                      {folder.lastSyncedAt && (
                        <span className="sync-time-badge">
                          <Calendar size={13} /> Last Synced:{' '}
                          {new Date(folder.lastSyncedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                      <a
                        href={folder.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="drive-external-link"
                      >
                        <ExternalLink size={13} /> Open in Google Drive
                      </a>
                    </div>

                    {feedbackMsg && (
                      <div className="sync-feedback-toast">{feedbackMsg}</div>
                    )}
                  </div>

                  {/* Actions Column */}
                  <div className="card-actions-col">
                    {/* Synchronize Button */}
                    <button
                      type="button"
                      className="ghost-btn sync-btn"
                      onClick={() => handleSyncFolder(folder.id)}
                      disabled={isSyncing}
                      title="Sync latest files from Google Drive"
                    >
                      <RefreshCw size={15} className={isSyncing ? 'spin' : ''} />
                      <span>{isSyncing ? 'Syncing...' : 'Sync Drive'}</span>
                    </button>

                    {/* Publish/Unpublish */}
                    <button
                      type="button"
                      className={`toggle-status-btn ${isPublished ? 'published' : 'draft'}`}
                      onClick={() =>
                        onToggleStatus(folder.id, isPublished ? 'draft' : 'published')
                      }
                    >
                      {isPublished ? 'Unpublish' : 'Publish'}
                    </button>

                    <div className="icon-actions-group">
                      {/* Expand / Collapse Files */}
                      <button
                        type="button"
                        className="icon-action-btn"
                        onClick={() =>
                          setExpandedFolderId(isExpanded ? null : folder.id)
                        }
                        title={isExpanded ? 'Hide files list' : 'View files in this folder'}
                      >
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>

                      {/* Edit Details */}
                      <button
                        type="button"
                        className="icon-action-btn"
                        onClick={() => openFormForEdit(folder)}
                        title="Edit folder information"
                      >
                        <Edit3 size={16} />
                      </button>

                      {/* Delete Registration */}
                      <button
                        type="button"
                        className="icon-action-btn danger"
                        onClick={() => setDeleteConfirmId(folder.id)}
                        title="Remove folder registration"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Files List */}
                {isExpanded && (
                  <div className="folder-expanded-files-tray">
                    <div className="tray-header">
                      <span className="tray-title">
                        Cataloged Files ({folder.files?.length || 0})
                      </span>
                      <span className="tray-note">
                        Direct links to Google Drive viewer and downloads.
                      </span>
                    </div>

                    {folder.files && folder.files.length > 0 ? (
                      <div className="files-grid-tray">
                        {folder.files.map((file) => (
                          <div key={file.id} className="file-chip-item glass-card">
                            <div className="file-chip-icon">{getFileIcon(file)}</div>
                            <div className="file-chip-info">
                              <span className="file-chip-name" title={file.name}>
                                {file.name}
                              </span>
                              <span className="file-chip-meta">
                                {file.sizeFormatted || 'Document'} • {file.fileExtension?.toUpperCase()}
                              </span>
                            </div>
                            <div className="file-chip-actions">
                              <a
                                href={file.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="icon-action-btn"
                                title="View in Google Drive"
                              >
                                <ExternalLink size={14} />
                              </a>
                              {file.webContentLink && (
                                <a
                                  href={file.webContentLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="icon-action-btn"
                                  title="Download"
                                >
                                  <Download size={14} />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="tray-empty">
                        <span>No files cataloged yet. Click "Sync Drive" to refresh.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* REGISTER / EDIT FOLDER MODAL */}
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
                <FolderGit2 size={20} className="modal-header-icon" />
                <h3>{editingItem ? 'Edit E-Library Folder' : 'Register Google Drive Folder'}</h3>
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
              {/* Google Drive URL & Verification */}
              <div className="form-group">
                <label className="form-label">
                  Google Drive Folder URL or Folder ID <span className="req">*</span>
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="https://drive.google.com/drive/folders/1Bzi4er1lWMAXYZ... or Folder ID"
                    value={driveUrl}
                    onChange={(e) => {
                      setDriveUrl(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    required
                  />
                  <button
                    type="button"
                    className="primary-btn"
                    style={{ flexShrink: 0, padding: '0.6rem 1rem' }}
                    onClick={handleVerifyDriveUrl}
                    disabled={isValidating || !driveUrl.trim()}
                  >
                    {isValidating ? <RefreshCw size={16} className="spin" /> : 'Verify Access'}
                  </button>
                </div>
                <span className="form-help-text">
                  Note: Google Drive folder must have sharing set to "Anyone with the link can view".
                </span>
                {validationError && (
                  <div className="validation-error-box">
                    <AlertCircle size={16} />
                    <span>{validationError}</span>
                  </div>
                )}
                {validationSuccess && (
                  <div className="validation-success-box">
                    <CheckCircle2 size={16} />
                    <span>{validationSuccess}</span>
                  </div>
                )}
              </div>

              {/* Display Name */}
              <div className="form-group">
                <label className="form-label">
                  Folder Display Name <span className="req">*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. MATH 111: Differential Calculus Complete Reviewers"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </div>

              {/* Subject Code & Subject Name */}
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">
                    Subject Code <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. MATH 111, ECE 211"
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Subject Name <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Differential Calculus"
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Year Level, Semester & Status */}
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Year Level</label>
                  <select
                    className="form-input"
                    value={yearLevel}
                    onChange={(e) => setYearLevel(e.target.value as any)}
                  >
                    {YEAR_LEVELS.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <select
                    className="form-input"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value as any)}
                  >
                    <option value="first">First Semester</option>
                    <option value="second">Second Semester</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Publication Status</label>
                  <select
                    className="form-input"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                  >
                    <option value="published">Published (Live in Library)</option>
                    <option value="draft">Draft (Admin Only)</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label">Curriculum Description (Optional)</label>
                <textarea
                  className="form-textarea"
                  placeholder="Summary of lecture topics, problem sets, and study guides in this folder..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Cataloged Files Preview */}
              {extractedFiles.length > 0 && (
                <div className="extracted-files-preview">
                  <span className="preview-label">
                    Extracted Drive Files ({extractedFiles.length}):
                  </span>
                  <div className="preview-chips-row">
                    {extractedFiles.slice(0, 6).map((f) => (
                      <div key={f.id} className="preview-chip">
                        <FileText size={12} />
                        <span>{f.name}</span>
                      </div>
                    ))}
                    {extractedFiles.length > 6 && (
                      <div className="preview-chip more">
                        +{extractedFiles.length - 6} more files
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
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
                  {isSubmitting ? 'Registering...' : editingItem ? 'Update Folder' : 'Register & Publish'}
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
            <h3>Remove Folder Registration?</h3>
            <p>
              Are you sure you want to remove this E-Library folder registration from ECENTRAL?
            </p>
            <div className="safety-note-box">
              <CheckCircle2 size={16} style={{ color: '#69F0AE' }} />
              <span>
                Safety Guarantee: Your original Google Drive folder and its files will <strong>NEVER</strong> be deleted. Only the listing reference on ECENTRAL is removed.
              </span>
            </div>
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
                Remove from ECENTRAL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
