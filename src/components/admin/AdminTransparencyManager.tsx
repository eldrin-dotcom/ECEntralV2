import React, { useState, useMemo } from 'react';
import {
  FileText,
  Plus,
  Search,
  CheckCircle,
  FileQuestion,
  Edit2,
  Trash2,
  Eye,
  ExternalLink,
  Upload,
  X,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Calendar,
  Users,
} from 'lucide-react';
import type { TransparencyReportItem, ReportCategory } from '../../types';
import { uploadMedia } from '../../lib/supabase';

interface AdminTransparencyManagerProps {
  reports: TransparencyReportItem[];
  onCreateReport: (data: Partial<TransparencyReportItem>) => Promise<TransparencyReportItem>;
  onUpdateReport: (id: string, data: Partial<TransparencyReportItem>) => Promise<TransparencyReportItem>;
  onToggleStatus: (id: string, status: 'draft' | 'published') => Promise<TransparencyReportItem>;
  onDeleteReport: (id: string) => Promise<void>;
  isOpenCreateModal: boolean;
  onOpenCreateModal: () => void;
  onCloseCreateModal: () => void;
  onSelectPreview?: (report: TransparencyReportItem) => void;
}

export const AdminTransparencyManager: React.FC<AdminTransparencyManagerProps> = ({
  reports,
  onCreateReport,
  onUpdateReport,
  onToggleStatus,
  onDeleteReport,
  isOpenCreateModal,
  onOpenCreateModal,
  onCloseCreateModal,
  onSelectPreview,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ReportCategory | 'draft'>('ALL');
  const [editingReport, setEditingReport] = useState<TransparencyReportItem | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    title: string;
    type: ReportCategory;
    period: string;
    date: string;
    summary: string;
    amount: string;
    signatoriesText: string;
    highlightsText: string;
    pdfSize: string;
    pdfUrl: string;
    status: 'draft' | 'published';
  }>(() => ({
    title: '',
    type: 'accomplishment',
    period: 'A.Y. 2026-2027 1st Semester',
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }).toUpperCase(),
    summary: '',
    amount: '',
    signatoriesText: 'Engr. John Matthew Santos (President)\nMark Anthony Reyes (Auditor)\nEngr. Lourdes Bautista (Adviser)',
    highlightsText: '',
    pdfSize: '5.2 MB',
    pdfUrl: '',
    status: 'published',
  }));

  const [isUploading, setIsUploading] = useState(false);

  // Reset Form
  const resetForm = () => {
    setFormData({
      title: '',
      type: 'accomplishment',
      period: 'A.Y. 2026-2027 1st Semester',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }).toUpperCase(),
      summary: '',
      amount: '',
      signatoriesText: 'Engr. John Matthew Santos (President)\nMark Anthony Reyes (Auditor)',
      highlightsText: '',
      pdfSize: '5.2 MB',
      pdfUrl: '',
      status: 'published',
    });
    setEditingReport(null);
    setActionError(null);
  };

  const handleStartEdit = (report: TransparencyReportItem) => {
    setEditingReport(report);
    setFormData({
      title: report.title,
      type: report.type,
      period: report.period,
      date: report.date,
      summary: report.summary,
      amount: report.amount || '',
      signatoriesText: (report.signatories || []).join('\n'),
      highlightsText: (report.highlights || []).join('\n'),
      pdfSize: report.pdfSize || '5.2 MB',
      pdfUrl: report.pdfUrl || '',
      status: report.status || 'published',
    });
    onOpenCreateModal();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
      const { url, error } = await uploadMedia(file, 'transparency');
      if (error) {
        setActionError(error);
      } else {
        setFormData((prev) => ({
          ...prev,
          pdfUrl: url,
          pdfSize: sizeMb,
        }));
      }
    } catch (err: any) {
      setActionError(err.message || 'Failed to upload document');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.summary.trim()) {
      setActionError('Title and Summary are required fields.');
      return;
    }

    setIsSubmitting(true);
    setActionError(null);

    const signatories = formData.signatoriesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const highlights = formData.highlightsText
      .split('\n')
      .map((h) => h.trim())
      .filter(Boolean);

    const payload: Partial<TransparencyReportItem> = {
      title: formData.title.trim(),
      type: formData.type,
      period: formData.period.trim(),
      date: formData.date.trim(),
      summary: formData.summary.trim(),
      amount: formData.type === 'financial' ? formData.amount.trim() : undefined,
      signatories,
      highlights,
      pdfSize: formData.pdfSize.trim(),
      pdfUrl: formData.pdfUrl.trim(),
      status: formData.status,
    };

    try {
      if (editingReport) {
        await onUpdateReport(editingReport.id, payload);
      } else {
        await onCreateReport(payload);
      }
      resetForm();
      onCloseCreateModal();
    } catch (err: any) {
      setActionError(err.message || 'Failed to save transparency record');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setIsSubmitting(true);
    try {
      await onDeleteReport(id);
      setIsDeletingId(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to delete report');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Metrics
  const totalCount = reports.length;
  const accomplishmentCount = reports.filter((r) => r.type === 'accomplishment').length;
  const financialCount = reports.filter((r) => r.type === 'financial').length;
  const draftCount = reports.filter((r) => r.status === 'draft').length;

  // Filtered List
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchesSearch =
        r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.period.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      if (categoryFilter === 'ALL') return true;
      if (categoryFilter === 'draft') return r.status === 'draft';
      return r.type === categoryFilter;
    });
  }, [reports, searchTerm, categoryFilter]);

  return (
    <div className="admin-manager-container">
      {/* Top Controls Header */}
      <div className="admin-manager-header glass-card">
        <div className="manager-title-group">
          <div className="manager-icon-wrapper" style={{ color: '#4fc3f7' }}>
            <FileText size={26} />
          </div>
          <div>
            <h2 className="manager-heading">TransparEnCE Reports CMS</h2>
            <p className="manager-subheading">
              Manage quarterly financial audits, liquidation balances, and organization accomplishment records
            </p>
          </div>
        </div>

        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={() => {
            resetForm();
            onOpenCreateModal();
          }}
        >
          <Plus size={18} />
          <span>New Transparency Report</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="admin-metrics-mini-grid">
        <div className="metric-mini-card glass-card">
          <span className="metric-mini-label">Total Reports</span>
          <span className="metric-mini-val">{totalCount}</span>
        </div>
        <div className="metric-mini-card glass-card">
          <span className="metric-mini-label">Accomplishments</span>
          <span className="metric-mini-val" style={{ color: '#4fc3f7' }}>
            {accomplishmentCount}
          </span>
        </div>
        <div className="metric-mini-card glass-card">
          <span className="metric-mini-label">Financial Statements</span>
          <span className="metric-mini-val" style={{ color: '#81c784' }}>
            {financialCount}
          </span>
        </div>
        <div className="metric-mini-card glass-card">
          <span className="metric-mini-label">Unpublished Drafts</span>
          <span className="metric-mini-val" style={{ color: '#ffb74d' }}>
            {draftCount}
          </span>
        </div>
      </div>

      {/* Search & Tabs Toolbar */}
      <div className="admin-toolbar glass-card">
        <div className="admin-search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search reports by title, period, or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button type="button" className="clear-btn" onClick={() => setSearchTerm('')}>
              <X size={14} />
            </button>
          )}
        </div>

        <div className="admin-filter-tabs">
          <button
            type="button"
            className={`filter-tab ${categoryFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('ALL')}
          >
            All ({totalCount})
          </button>
          <button
            type="button"
            className={`filter-tab ${categoryFilter === 'accomplishment' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('accomplishment')}
          >
            Accomplishments ({accomplishmentCount})
          </button>
          <button
            type="button"
            className={`filter-tab ${categoryFilter === 'financial' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('financial')}
          >
            Financial ({financialCount})
          </button>
          <button
            type="button"
            className={`filter-tab ${categoryFilter === 'draft' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('draft')}
          >
            Drafts ({draftCount})
          </button>
        </div>
      </div>

      {/* Reports Table / Grid */}
      <div className="admin-content-table-wrapper glass-card">
        {filteredReports.length === 0 ? (
          <div className="admin-empty-state">
            <FileQuestion size={48} className="empty-icon" />
            <h3>No transparency records found</h3>
            <p>Try clearing your search query or add a new official report above.</p>
          </div>
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Category</th>
                  <th>Document Title & Period</th>
                  <th>Signatories</th>
                  <th>PDF Document</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report) => {
                  const isPublished = report.status !== 'draft';
                  return (
                    <tr key={report.id}>
                      <td>
                        <button
                          type="button"
                          className={`status-pill ${isPublished ? 'status-published' : 'status-draft'}`}
                          onClick={() => onToggleStatus(report.id, isPublished ? 'draft' : 'published')}
                          title="Click to toggle publication status"
                        >
                          {isPublished ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
                          <span>{isPublished ? 'Published' : 'Draft'}</span>
                        </button>
                      </td>
                      <td>
                        <span className={`category-tag tag-${report.type}`}>
                          {report.type === 'accomplishment' ? (
                            <>
                              <TrendingUp size={12} /> Accomplishment
                            </>
                          ) : (
                            <>
                              <DollarSign size={12} /> Financial Statement
                            </>
                          )}
                        </span>
                      </td>
                      <td>
                        <div className="table-title-cell">
                          <span className="table-primary-title">{report.title}</span>
                          <span className="table-secondary-meta">
                            <Calendar size={12} /> {report.period} • {report.date}
                            {report.amount && (
                              <strong style={{ color: '#81c784', marginLeft: '6px' }}>
                                Total: {report.amount}
                              </strong>
                            )}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="table-secondary-meta">
                          <Users size={12} /> {report.signatories?.length || 0} Endorsed
                        </div>
                      </td>
                      <td>
                        <div className="table-secondary-meta">
                          {report.pdfUrl ? (
                            <a
                              href={report.pdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="file-link-pill"
                            >
                              <ExternalLink size={12} /> View PDF ({report.pdfSize || 'File'})
                            </a>
                          ) : (
                            <span>{report.pdfSize || 'Pending Upload'}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="table-actions-cell">
                          {onSelectPreview && (
                            <button
                              type="button"
                              className="action-icon-btn"
                              title="Preview Report Modal"
                              onClick={() => onSelectPreview(report)}
                            >
                              <Eye size={16} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="action-icon-btn"
                            title="Edit Record"
                            onClick={() => handleStartEdit(report)}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            className="action-icon-btn delete-action"
                            title="Delete Record"
                            onClick={() => setIsDeletingId(report.id)}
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

      {/* Delete Confirmation Modal */}
      {isDeletingId && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box glass-card delete-confirm-modal">
            <div className="modal-header">
              <div className="modal-title-danger">
                <AlertCircle size={22} />
                <h3>Delete Transparency Record?</h3>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setIsDeletingId(null)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="delete-warning-text">
              Are you sure you want to permanently delete this transparency record? This action cannot be undone.
            </p>
            <div className="modal-actions-footer">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => setIsDeletingId(null)}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={() => handleDelete(isDeletingId)}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Deleting...' : 'Yes, Delete Record'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isOpenCreateModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box glass-card report-form-modal">
            <div className="modal-header">
              <div className="modal-title-group">
                <FileText size={20} style={{ color: '#4fc3f7' }} />
                <h3>{editingReport ? 'Edit Transparency Record' : 'Create Transparency Record'}</h3>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => {
                  resetForm();
                  onCloseCreateModal();
                }}
              >
                <X size={18} />
              </button>
            </div>

            {actionError && (
              <div className="admin-form-error-banner">
                <AlertCircle size={16} />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>Report Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, type: e.target.value as ReportCategory }))
                    }
                    className="admin-input"
                  >
                    <option value="accomplishment">Accomplishment Report</option>
                    <option value="financial">Financial / Liquidation Statement</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Publication Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, status: e.target.value as 'draft' | 'published' }))
                    }
                    className="admin-input"
                  >
                    <option value="published">Published (Visible to public)</option>
                    <option value="draft">Draft (Visible only to officers)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Report Title *</label>
                <input
                  type="text"
                  placeholder="e.g. ECE WEEK 2026: SYNAPSE & SILICON"
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  className="admin-input"
                  required
                />
              </div>

              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>Reporting Period *</label>
                  <input
                    type="text"
                    placeholder="e.g. A.Y. 2026-2027 1st Semester"
                    value={formData.period}
                    onChange={(e) => setFormData((prev) => ({ ...prev, period: e.target.value }))}
                    className="admin-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Publish Date *</label>
                  <input
                    type="text"
                    placeholder="e.g. OCTOBER 24, 2026"
                    value={formData.date}
                    onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                    className="admin-input"
                    required
                  />
                </div>
              </div>

              {formData.type === 'financial' && (
                <div className="form-group">
                  <label>Financial Total Amount / Net Balance</label>
                  <input
                    type="text"
                    placeholder="e.g. PHP 145,280.00"
                    value={formData.amount}
                    onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
                    className="admin-input"
                  />
                </div>
              )}

              <div className="form-group">
                <label>Executive Summary *</label>
                <textarea
                  rows={3}
                  placeholder="Comprehensive description of the event, expenditure, or audit outcome..."
                  value={formData.summary}
                  onChange={(e) => setFormData((prev) => ({ ...prev, summary: e.target.value }))}
                  className="admin-textarea"
                  required
                />
              </div>

              <div className="form-group">
                <label>Key Accomplishment Highlights (1 per line)</label>
                <textarea
                  rows={3}
                  placeholder="Over 480 registered student attendees across 4 year levels&#10;Awarded PHP 45,000 in student competition prizes&#10;100% satisfaction rating in audit"
                  value={formData.highlightsText}
                  onChange={(e) => setFormData((prev) => ({ ...prev, highlightsText: e.target.value }))}
                  className="admin-textarea"
                />
              </div>

              <div className="form-group">
                <label>Official Signatories & Endorsements (1 per line)</label>
                <textarea
                  rows={2}
                  placeholder="Engr. John Matthew Santos (President)&#10;Mark Anthony Reyes (Auditor)&#10;Engr. Lourdes Bautista (Adviser)"
                  value={formData.signatoriesText}
                  onChange={(e) => setFormData((prev) => ({ ...prev, signatoriesText: e.target.value }))}
                  className="admin-textarea"
                />
              </div>

              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>PDF Document URL or Link</label>
                  <input
                    type="text"
                    placeholder="https://drive.google.com/... or uploaded document URL"
                    value={formData.pdfUrl}
                    onChange={(e) => setFormData((prev) => ({ ...prev, pdfUrl: e.target.value }))}
                    className="admin-input"
                  />
                </div>

                <div className="form-group">
                  <label>Document Size</label>
                  <input
                    type="text"
                    placeholder="e.g. 12.8 MB"
                    value={formData.pdfSize}
                    onChange={(e) => setFormData((prev) => ({ ...prev, pdfSize: e.target.value }))}
                    className="admin-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Upload Document Attachment (PDF or Image — auto-generates card thumbnail)</label>
                <div className="file-upload-box">
                  <Upload size={20} />
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,image/*,application/pdf"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                  />
                  <span>
                    {isUploading
                      ? 'Uploading file to Supabase Storage...'
                      : formData.pdfUrl
                      ? 'File attached — click to replace (PDF or image, max 5MB)'
                      : 'Click or drag PDF / image here (or paste a Google Drive file link above)'}
                  </span>
                </div>
              </div>

              <div className="modal-actions-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => {
                    resetForm();
                    onCloseCreateModal();
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={isSubmitting || isUploading}
                >
                  {isSubmitting ? 'Saving...' : editingReport ? 'Update Report' : 'Publish Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
