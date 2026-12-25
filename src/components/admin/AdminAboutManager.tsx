import React, { useState } from 'react';
import {
  Users,
  Building2,
  Plus,
  Save,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  Upload,
  X,
  Shield,
  Briefcase,
} from 'lucide-react';
import type { OfficerRecord, OrgInfoRecord } from '../../types';
import { uploadMedia } from '../../lib/supabase';

interface AdminAboutManagerProps {
  orgInfo: OrgInfoRecord;
  officers: OfficerRecord[];
  contacts: {
    email: string;
    facebook: string;
    facebookUrl: string;
    instagram: string;
    instagramUrl: string;
  };
  onUpdateOrgInfo: (info: OrgInfoRecord) => Promise<void>;
  onUpdateContacts: (contacts: {
    email: string;
    facebook: string;
    facebookUrl: string;
    instagram: string;
    instagramUrl: string;
  }) => Promise<void>;
  onCreateOfficer: (officer: Partial<OfficerRecord>) => Promise<void>;
  onUpdateOfficer: (id: string, officer: Partial<OfficerRecord>) => Promise<void>;
  onDeleteOfficer: (id: string) => Promise<void>;
}

export const AdminAboutManager: React.FC<AdminAboutManagerProps> = ({
  orgInfo,
  officers,
  contacts,
  onUpdateOrgInfo,
  onUpdateContacts,
  onCreateOfficer,
  onUpdateOfficer,
  onDeleteOfficer,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'officers' | 'contacts'>('profile');
  const [orgDraft, setOrgDraft] = useState<OrgInfoRecord | null>(null);
  const orgData = orgDraft ?? orgInfo;
  const setOrgData = (updater: (prev: OrgInfoRecord) => OrgInfoRecord) => {
    setOrgDraft((prev) => updater(prev ?? orgInfo));
  };

  type ContactsData = typeof contacts;
  const [contactDraft, setContactDraft] = useState<ContactsData | null>(null);
  const contactData = contactDraft ?? contacts;
  const setContactData = (updater: (prev: ContactsData) => ContactsData) => {
    setContactDraft((prev) => updater(prev ?? contacts));
  };

  const [confirmDeleteOfficer, setConfirmDeleteOfficer] = useState<OfficerRecord | null>(null);

  const [isOrgSaving, setIsOrgSaving] = useState(false);
  const [isContactSaving, setIsContactSaving] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Officers Management
  const [unitFilter, setUnitFilter] = useState<'ALL' | 'executive' | 'committee'>('ALL');
  const [isOpenOfficerModal, setIsOpenOfficerModal] = useState(false);
  const [editingOfficer, setEditingOfficer] = useState<OfficerRecord | null>(null);
  const [isOfficerSaving, setIsOfficerSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const [officerForm, setOfficerForm] = useState<{
    name: string;
    position: string;
    unit: 'executive' | 'committee';
    committeeName: string;
    imageUrl: string;
    term: string;
    isActive: boolean;
  }>({
    name: '',
    position: '',
    unit: 'executive',
    committeeName: 'Technical & Robotics',
    imageUrl: '/LogoJIECEP.png',
    term: 'A.Y. 2026-2027',
    isActive: true,
  });

  const showSuccess = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleSaveOrgInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsOrgSaving(true);
    setActionError(null);
    try {
      await onUpdateOrgInfo(orgData);
      setOrgDraft(null);
      showSuccess('Organization profile and mission updated successfully!');
    } catch (err: any) {
      setActionError(err.message || 'Failed to update organization info');
    } finally {
      setIsOrgSaving(false);
    }
  };

  const handleSaveContacts = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsContactSaving(true);
    setActionError(null);
    try {
      await onUpdateContacts(contactData);
      setContactDraft(null);
      showSuccess('Contact channels and social links updated successfully!');
    } catch (err: any) {
      setActionError(err.message || 'Failed to update contacts');
    } finally {
      setIsContactSaving(false);
    }
  };

  const handleStartEditOfficer = (off: OfficerRecord) => {
    setEditingOfficer(off);
    setOfficerForm({
      name: off.name,
      position: off.position,
      unit: off.unit,
      committeeName: off.committeeName || 'Technical & Robotics',
      imageUrl: off.imageUrl || '/LogoJIECEP.png',
      term: off.term || 'A.Y. 2026-2027',
      isActive: off.isActive ?? true,
    });
    setIsOpenOfficerModal(true);
  };

  const handleUploadOfficerPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    try {
      const { url, error } = await uploadMedia(file, 'officers');
      if (error) {
        setActionError(error);
      } else {
        setOfficerForm((prev) => ({ ...prev, imageUrl: url }));
      }
    } catch (err: any) {
      setActionError(err.message || 'Failed to upload photo');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSaveOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!officerForm.name.trim() || !officerForm.position.trim()) {
      setActionError('Name and Position are required fields.');
      return;
    }

    setIsOfficerSaving(true);
    setActionError(null);
    try {
      if (editingOfficer) {
        await onUpdateOfficer(editingOfficer.id, officerForm);
        showSuccess('Officer details updated!');
      } else {
        await onCreateOfficer(officerForm);
        showSuccess('New officer added to directory!');
      }
      setIsOpenOfficerModal(false);
      setEditingOfficer(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to save officer');
    } finally {
      setIsOfficerSaving(false);
    }
  };

  const filteredOfficers = officers.filter((o) => {
    if (unitFilter === 'ALL') return true;
    return o.unit === unitFilter;
  });

  return (
    <div className="admin-manager-container">
      {/* Top Header */}
      <div className="admin-manager-header glass-card">
        <div className="manager-title-group">
          <div className="manager-icon-wrapper" style={{ color: '#81c784' }}>
            <Building2 size={26} />
          </div>
          <div>
            <h2 className="manager-heading">About Us & Officers Roster CMS</h2>
            <p className="manager-subheading">
              Manage organization identity, mission, vision, committee structures, officer portraits, and contact details
            </p>
          </div>
        </div>

        <div className="admin-filter-tabs">
          <button
            type="button"
            className={`filter-tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Mission & Vision
          </button>
          <button
            type="button"
            className={`filter-tab ${activeTab === 'officers' ? 'active' : ''}`}
            onClick={() => setActiveTab('officers')}
          >
            Officers & Committees ({officers.length})
          </button>
          <button
            type="button"
            className={`filter-tab ${activeTab === 'contacts' ? 'active' : ''}`}
            onClick={() => setActiveTab('contacts')}
          >
            Contact Information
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

      {/* 1. MISSION & VISION TAB */}
      {activeTab === 'profile' && (
        <div className="admin-card-section glass-card">
          <form onSubmit={handleSaveOrgInfo} className="admin-form">
            <h3 className="section-title">Organization Identity & Statements</h3>

            <div className="form-row-grid-3">
              <div className="form-group">
                <label>Heading Line 1</label>
                <input
                  type="text"
                  value={orgData.orgNameLine1}
                  onChange={(e) => setOrgData((p) => ({ ...p, orgNameLine1: e.target.value }))}
                  className="admin-input"
                  required
                />
              </div>
              <div className="form-group">
                <label>Highlighted Title</label>
                <input
                  type="text"
                  value={orgData.orgHighlight}
                  onChange={(e) => setOrgData((p) => ({ ...p, orgHighlight: e.target.value }))}
                  className="admin-input"
                  required
                />
              </div>
              <div className="form-group">
                <label>Chapter / Branch</label>
                <input
                  type="text"
                  value={orgData.orgChapter}
                  onChange={(e) => setOrgData((p) => ({ ...p, orgChapter: e.target.value }))}
                  className="admin-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Organization Motto / Tagline</label>
              <input
                type="text"
                value={orgData.motto}
                onChange={(e) => setOrgData((p) => ({ ...p, motto: e.target.value }))}
                className="admin-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Official Mission Statement</label>
              <textarea
                rows={3}
                value={orgData.mission}
                onChange={(e) => setOrgData((p) => ({ ...p, mission: e.target.value }))}
                className="admin-textarea"
                required
              />
            </div>

            <div className="form-group">
              <label>Official Vision Statement</label>
              <textarea
                rows={4}
                value={orgData.vision}
                onChange={(e) => setOrgData((p) => ({ ...p, vision: e.target.value }))}
                className="admin-textarea"
                required
              />
            </div>

            <div className="form-row-grid-2">
              <div className="form-group">
                <label>Executive Officers Academic Term</label>
                <input
                  type="text"
                  value={orgData.officersTerm}
                  onChange={(e) => setOrgData((p) => ({ ...p, officersTerm: e.target.value }))}
                  className="admin-input"
                  required
                />
              </div>
              <div className="form-group">
                <label>Committees Academic Term</label>
                <input
                  type="text"
                  value={orgData.committeeTerm}
                  onChange={(e) => setOrgData((p) => ({ ...p, committeeTerm: e.target.value }))}
                  className="admin-input"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={isOrgSaving}
            >
              <Save size={16} />
              <span>{isOrgSaving ? 'Saving Profile...' : 'Save Organization Profile'}</span>
            </button>
          </form>
        </div>
      )}

      {/* 2. OFFICERS ROSTER TAB */}
      {activeTab === 'officers' && (
        <div className="officers-manager-section">
          <div className="admin-toolbar glass-card">
            <div className="admin-filter-tabs">
              <button
                type="button"
                className={`filter-tab ${unitFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setUnitFilter('ALL')}
              >
                All Personnel ({officers.length})
              </button>
              <button
                type="button"
                className={`filter-tab ${unitFilter === 'executive' ? 'active' : ''}`}
                onClick={() => setUnitFilter('executive')}
              >
                Executive Officers ({officers.filter((o) => o.unit === 'executive').length})
              </button>
              <button
                type="button"
                className={`filter-tab ${unitFilter === 'committee' ? 'active' : ''}`}
                onClick={() => setUnitFilter('committee')}
              >
                Committee Heads ({officers.filter((o) => o.unit === 'committee').length})
              </button>
            </div>

            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={() => {
                setEditingOfficer(null);
                setOfficerForm({
                  name: '',
                  position: '',
                  unit: 'executive',
                  committeeName: 'Technical & Robotics',
                  imageUrl: '/LogoJIECEP.png',
                  term: orgData.officersTerm || 'A.Y. 2026-2027',
                  isActive: true,
                });
                setIsOpenOfficerModal(true);
              }}
            >
              <Plus size={16} />
              <span>Add Officer</span>
            </button>
          </div>

          <div className="admin-content-table-wrapper glass-card">
            <div className="admin-table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Portrait</th>
                    <th>Officer Name</th>
                    <th>Position / Designation</th>
                    <th>Unit / Committee</th>
                    <th>Term</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOfficers.map((off) => (
                    <tr key={off.id}>
                      <td>
                        <div className="officer-mini-avatar">
                          <img
                            src={off.imageUrl || '/LogoJIECEP.png'}
                            alt={off.name}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/LogoJIECEP.png';
                            }}
                          />
                        </div>
                      </td>
                      <td>
                        <strong className="table-primary-title">{off.name}</strong>
                      </td>
                      <td>
                        <span className="table-secondary-meta">{off.position}</span>
                      </td>
                      <td>
                        <span className={`category-tag ${off.unit === 'executive' ? 'tag-accomplishment' : 'tag-financial'}`}>
                          {off.unit === 'executive' ? (
                            <>
                              <Shield size={12} /> Executive Board
                            </>
                          ) : (
                            <>
                              <Briefcase size={12} /> {off.committeeName || 'Committee'}
                            </>
                          )}
                        </span>
                      </td>
                      <td>
                        <span className="table-secondary-meta">{off.term || 'A.Y. 2026-2027'}</span>
                      </td>
                      <td>
                        <div className="table-actions-cell">
                          <button
                            type="button"
                            className="action-icon-btn"
                            title="Edit Officer"
                            onClick={() => handleStartEditOfficer(off)}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            className="action-icon-btn delete-action"
                            title="Delete Officer"
                            onClick={() => setConfirmDeleteOfficer(off)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. CONTACT CHANNELS TAB */}
      {activeTab === 'contacts' && (
        <div className="admin-card-section glass-card">
          <form onSubmit={handleSaveContacts} className="admin-form">
            <h3 className="section-title">Official Organization Communication Channels</h3>

            <div className="form-group">
              <label>Official Inquiries Email Address</label>
              <div className="admin-input-group">
                <input
                  type="email"
                  value={contactData.email}
                  onChange={(e) => setContactData((p) => ({ ...p, email: e.target.value }))}
                  className="admin-input"
                  required
                />
              </div>
            </div>

            <div className="form-row-grid-2">
              <div className="form-group">
                <label>Facebook Display Page Name</label>
                <input
                  type="text"
                  value={contactData.facebook}
                  onChange={(e) => setContactData((p) => ({ ...p, facebook: e.target.value }))}
                  className="admin-input"
                />
              </div>
              <div className="form-group">
                <label>Facebook Page Direct URL</label>
                <input
                  type="text"
                  value={contactData.facebookUrl}
                  onChange={(e) => setContactData((p) => ({ ...p, facebookUrl: e.target.value }))}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="form-row-grid-2">
              <div className="form-group">
                <label>Instagram Display Handle</label>
                <input
                  type="text"
                  value={contactData.instagram}
                  onChange={(e) => setContactData((p) => ({ ...p, instagram: e.target.value }))}
                  className="admin-input"
                />
              </div>
              <div className="form-group">
                <label>Instagram Profile Direct URL</label>
                <input
                  type="text"
                  value={contactData.instagramUrl}
                  onChange={(e) => setContactData((p) => ({ ...p, instagramUrl: e.target.value }))}
                  className="admin-input"
                />
              </div>
            </div>

            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={isContactSaving}
            >
              <Save size={16} />
              <span>{isContactSaving ? 'Saving Channels...' : 'Save Communication Channels'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Add / Edit Officer Modal */}
      {isOpenOfficerModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box glass-card report-form-modal">
            <div className="modal-header">
              <div className="modal-title-group">
                <Users size={20} style={{ color: '#81c784' }} />
                <h3>{editingOfficer ? 'Edit Officer Profile' : 'Add Organization Officer'}</h3>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setIsOpenOfficerModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveOfficer} className="admin-form">
              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>Full Officer Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Engr. Kenneth D. Morales"
                    value={officerForm.name}
                    onChange={(e) => setOfficerForm((p) => ({ ...p, name: e.target.value }))}
                    className="admin-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Position / Role *</label>
                  <input
                    type="text"
                    placeholder="e.g. President / VP Internal / Logistics Head"
                    value={officerForm.position}
                    onChange={(e) => setOfficerForm((p) => ({ ...p, position: e.target.value }))}
                    className="admin-input"
                    required
                  />
                </div>
              </div>

              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>Unit Classification</label>
                  <select
                    value={officerForm.unit}
                    onChange={(e) =>
                      setOfficerForm((p) => ({ ...p, unit: e.target.value as 'executive' | 'committee' }))
                    }
                    className="admin-input"
                  >
                    <option value="executive">Executive Board Officer</option>
                    <option value="committee">Committee Head / Member</option>
                  </select>
                </div>

                {officerForm.unit === 'committee' ? (
                  <div className="form-group">
                    <label>Committee Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Technical & Robotics"
                      value={officerForm.committeeName}
                      onChange={(e) => setOfficerForm((p) => ({ ...p, committeeName: e.target.value }))}
                      className="admin-input"
                    />
                  </div>
                ) : (
                  <div className="form-group">
                    <label>Academic Term</label>
                    <input
                      type="text"
                      value={officerForm.term}
                      onChange={(e) => setOfficerForm((p) => ({ ...p, term: e.target.value }))}
                      className="admin-input"
                    />
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Officer Portrait Photograph (Supabase Storage)</label>
                <div className="file-upload-box">
                  <Upload size={20} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadOfficerPhoto}
                    disabled={isUploadingPhoto}
                  />
                  <span>
                    {isUploadingPhoto
                      ? 'Uploading photo...'
                      : officerForm.imageUrl !== '/LogoJIECEP.png'
                      ? 'Custom Portrait Uploaded (Click to replace)'
                      : 'Click or drag portrait photo here'}
                  </span>
                </div>
              </div>

              <div className="modal-actions-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setIsOpenOfficerModal(false)}
                  disabled={isOfficerSaving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={isOfficerSaving || isUploadingPhoto}
                >
                  {isOfficerSaving ? 'Saving...' : editingOfficer ? 'Update Officer' : 'Add to Directory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Confirm Delete Officer Modal */}
      {confirmDeleteOfficer && (
        <div className="admin-modal-backdrop" onClick={() => setConfirmDeleteOfficer(null)}>
          <div
            className="confirm-dialog glass-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="confirm-icon danger">
              <Trash2 size={28} />
            </div>
            <h3>Remove Officer from Roster?</h3>
            <p>
              Are you sure you want to remove <strong>{confirmDeleteOfficer.name}</strong> (
              {confirmDeleteOfficer.position}) from the About Us directory?
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setConfirmDeleteOfficer(null)}
                disabled={isOfficerSaving}
              >
                Cancel
              </button>
              <button
                type="button"
                className="danger-btn"
                disabled={isOfficerSaving}
                onClick={async () => {
                  setIsOfficerSaving(true);
                  setActionError(null);
                  try {
                    await onDeleteOfficer(confirmDeleteOfficer.id);
                    showSuccess(`Removed ${confirmDeleteOfficer.name} from officer directory.`);
                    setConfirmDeleteOfficer(null);
                  } catch (err: any) {
                    setActionError(err.message || 'Failed to delete officer.');
                  } finally {
                    setIsOfficerSaving(false);
                  }
                }}
              >
                {isOfficerSaving ? 'Removing...' : 'Yes, Remove Officer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
