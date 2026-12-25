import React, { useState } from 'react';
import {
  Settings,
  Bell,
  Globe,
  FileSpreadsheet,
  Save,
  CheckCircle,
  AlertCircle,
  Upload,
} from 'lucide-react';
import type { SiteSettings } from '../../types';
import { uploadMedia } from '../../lib/supabase';

interface AdminSettingsManagerProps {
  settings: SiteSettings;
  onUpdateSettings: (settings: SiteSettings) => Promise<void>;
  onResetDefaults?: () => Promise<void>;
}

export const AdminSettingsManager: React.FC<AdminSettingsManagerProps> = ({
  settings,
  onUpdateSettings,
  onResetDefaults,
}) => {
  const [draftSettings, setDraftSettings] = useState<SiteSettings | null>(null);
  const formData = draftSettings ?? settings;
  const setFormData = (updater: (prev: SiteSettings) => SiteSettings) => {
    setDraftSettings((prev) => updater(prev ?? settings));
  };
  const [isSaving, setIsSaving] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorToast(null);
    try {
      await onUpdateSettings(formData);
      setDraftSettings(null);
      setSuccessToast('Global website settings saved successfully!');
      setTimeout(() => setSuccessToast(null), 3500);
    } catch (err: any) {
      setErrorToast(err.message || 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingLogo(true);
    try {
      const { url, error } = await uploadMedia(file, 'branding');
      if (error) {
        setErrorToast(error);
      } else {
        setFormData((prev) => ({ ...prev, logoUrl: url }));
      }
    } catch (err: any) {
      setErrorToast(err.message || 'Failed to upload logo');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  return (
    <div className="admin-manager-container">
      {/* Header */}
      <div className="admin-manager-header glass-card">
        <div className="manager-title-group">
          <div className="manager-icon-wrapper" style={{ color: '#81c784' }}>
            <Settings size={26} />
          </div>
          <div>
            <h2 className="manager-heading">Global Website Settings</h2>
            <p className="manager-subheading">
              Manage website identity, global alert banners, external Google Forms links, and footer credentials
            </p>
          </div>
        </div>
      </div>

      {successToast && (
        <div className="admin-form-success-banner">
          <CheckCircle size={16} />
          <span>{successToast}</span>
        </div>
      )}

      {errorToast && (
        <div className="admin-form-error-banner">
          <AlertCircle size={16} />
          <span>{errorToast}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="admin-settings-form-layout">
        {/* Section 1: Global Announcement Banner */}
        <div className="admin-card-section glass-card">
          <div className="section-title-with-icon">
            <Bell size={20} style={{ color: '#ffb74d' }} />
            <h3 className="section-title">Global Notification / Alert Banner</h3>
          </div>
          <p className="section-description">
            When enabled, an eye-catching announcement banner appears across the top of all public webpages.
          </p>

          <div className="form-group checkbox-toggle-group">
            <label className="toggle-switch-label">
              <input
                type="checkbox"
                checked={formData.isBannerActive}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, isBannerActive: e.target.checked }))
                }
              />
              <span className="toggle-slider" />
              <strong>Enable Top Announcement Banner</strong>
            </label>
          </div>

          <div className="form-group">
            <label>Banner Notification Message</label>
            <input
              type="text"
              placeholder="e.g. WELCOME TO ECENTRAL 2.0 • THE OFFICIAL ACADEMIC & RESOURCE HUB OF JIECEP PUP-MC"
              value={formData.announcementBanner || ''}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, announcementBanner: e.target.value }))
              }
              className="admin-input"
            />
          </div>
        </div>

        {/* Section 2: Website Identity */}
        <div className="admin-card-section glass-card">
          <div className="section-title-with-icon">
            <Globe size={20} style={{ color: '#4fc3f7' }} />
            <h3 className="section-title">Brand Identity & Footer Notice</h3>
          </div>

          <div className="form-row-grid-2">
            <div className="form-group">
              <label>Website Title</label>
              <input
                type="text"
                value={formData.siteName}
                onChange={(e) => setFormData((p) => ({ ...p, siteName: e.target.value }))}
                className="admin-input"
                required
              />
            </div>
            <div className="form-group">
              <label>Official Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                className="admin-input"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Footer Copyright & Accreditation Notice</label>
            <input
              type="text"
              value={formData.footerText}
              onChange={(e) => setFormData((p) => ({ ...p, footerText: e.target.value }))}
              className="admin-input"
              required
            />
          </div>

          <div className="form-group">
            <label>Organization Seal / Logo (Supabase Storage)</label>
            <div className="file-upload-box">
              <Upload size={20} />
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadLogo}
                disabled={isUploadingLogo}
              />
              <span>
                {isUploadingLogo
                  ? 'Uploading logo...'
                  : formData.logoUrl
                  ? `Logo active: ${formData.logoUrl.slice(0, 40)}... (Click to replace)`
                  : 'Click or drag logo file here'}
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Forms & External Requisition Links */}
        <div className="admin-card-section glass-card">
          <div className="section-title-with-icon">
            <FileSpreadsheet size={20} style={{ color: '#81c784' }} />
            <h3 className="section-title">Connected Google Forms & Community Links</h3>
          </div>
          <p className="section-description">
            Officers can update the external links here whenever a new Google Form or NGL inbox is created each semester.
          </p>

          <div className="form-row-grid-2">
            <div className="form-group">
              <label>ECE-Share Apparatus Borrow Form Link</label>
              <input
                type="text"
                placeholder="https://forms.gle/..."
                value={formData.borrowFormUrl || ''}
                onChange={(e) => setFormData((p) => ({ ...p, borrowFormUrl: e.target.value }))}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>ECE-Share Apparatus Return Form Link</label>
              <input
                type="text"
                placeholder="https://forms.gle/..."
                value={formData.returnFormUrl || ''}
                onChange={(e) => setFormData((p) => ({ ...p, returnFormUrl: e.target.value }))}
                className="admin-input"
              />
            </div>
          </div>

          <div className="form-row-grid-2">
            <div className="form-group">
              <label>Safe SpaECE Confidential Grievance Form Link</label>
              <input
                type="text"
                placeholder="https://forms.gle/..."
                value={formData.safeSpaceFormUrl || ''}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, safeSpaceFormUrl: e.target.value }))
                }
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Safe SpaECE NGL Anonymous Venting Link</label>
              <input
                type="text"
                placeholder="https://ngl.link/..."
                value={formData.nglUrl || ''}
                onChange={(e) => setFormData((p) => ({ ...p, nglUrl: e.target.value }))}
                className="admin-input"
              />
            </div>
          </div>
        </div>

        <div className="settings-submit-bar glass-card">
          {onResetDefaults && (
            <button
              type="button"
              className="admin-btn admin-btn-secondary"
              onClick={onResetDefaults}
              disabled={isSaving}
            >
              Reset Content Defaults
            </button>
          )}

          <button
            type="submit"
            className="admin-btn admin-btn-primary"
            disabled={isSaving || isUploadingLogo}
          >
            <Save size={18} />
            <span>{isSaving ? 'Saving Changes...' : 'Save Website Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

