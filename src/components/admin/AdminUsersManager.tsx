import React, { useState } from 'react';
import {
  ShieldAlert,
  UserCheck,
  UserX,
  UserPlus,
  Mail,
  Trash2,
  AlertCircle,
  CheckCircle,
  X,
  Lock,
} from 'lucide-react';
import type { AdminUserRecord, AdminRoleType, AdminUser } from '../../types';

interface AdminUsersManagerProps {
  currentUser: AdminUser;
  adminUsers: AdminUserRecord[];
  onInviteAdmin: (email: string, name: string, role: AdminRoleType) => Promise<void>;
  onUpdateRole: (id: string, role: AdminRoleType) => Promise<void>;
  onToggleActive: (id: string, isActive: boolean) => Promise<void>;
  onDeleteAdmin: (id: string) => Promise<void>;
}

export const AdminUsersManager: React.FC<AdminUsersManagerProps> = ({
  currentUser,
  adminUsers,
  onInviteAdmin,
  onUpdateRole,
  onToggleActive,
  onDeleteAdmin,
}) => {
  const isSuperAdmin = currentUser.role === 'super_admin' || currentUser.role === 'Head Administrator';

  const [isOpenInviteModal, setIsOpenInviteModal] = useState(false);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<AdminUserRecord | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<AdminRoleType>('admin_editor');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const showSuccess = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !inviteName.trim()) {
      setActionError('Email and Officer Name are required.');
      return;
    }

    setIsSubmitting(true);
    setActionError(null);
    try {
      await onInviteAdmin(inviteEmail.trim(), inviteName.trim(), inviteRole);
      setIsOpenInviteModal(false);
      setInviteEmail('');
      setInviteName('');
      showSuccess(`Authorized ${inviteEmail} as an administrator!`);
    } catch (err: any) {
      setActionError(err.message || 'Failed to authorize administrator');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-manager-container">
      {/* Header */}
      <div className="admin-manager-header glass-card">
        <div className="manager-title-group">
          <div className="manager-icon-wrapper" style={{ color: '#4fc3f7' }}>
            <ShieldAlert size={26} />
          </div>
          <div>
            <h2 className="manager-heading">Administrator & Officer Access Control</h2>
            <p className="manager-subheading">
              Manage authorized officer accounts, assign Super Admin and Editor roles, and control CMS access permissions
            </p>
          </div>
        </div>

        {isSuperAdmin && (
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => setIsOpenInviteModal(true)}
          >
            <UserPlus size={18} />
            <span>Authorize New Officer</span>
          </button>
        )}
      </div>

      {!isSuperAdmin && (
        <div className="admin-form-warning-banner glass-card">
          <Lock size={18} />
          <span>
            You are logged in as an <strong>Admin / Editor</strong>. You have content publishing privileges, but only <strong>Super Admins</strong> can grant or revoke administrator credentials.
          </span>
        </div>
      )}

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

      {/* Admin Users Table */}
      <div className="admin-content-table-wrapper glass-card">
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Officer Identity</th>
                <th>Role Assignment</th>
                <th>Status</th>
                <th>Account Added</th>
                {isSuperAdmin && <th style={{ textAlign: 'right' }}>Access Control</th>}
              </tr>
            </thead>
            <tbody>
              {adminUsers.map((user) => {
                const isCurrentUser = user.email.toLowerCase() === currentUser.email.toLowerCase();
                return (
                  <tr key={user.id}>
                    <td>
                      <div className="table-title-cell">
                        <span className="table-primary-title">
                          {user.name} {isCurrentUser && <span className="you-pill">(You)</span>}
                        </span>
                        <span className="table-secondary-meta">
                          <Mail size={12} /> {user.email}
                        </span>
                      </div>
                    </td>
                    <td>
                      {isSuperAdmin && !isCurrentUser ? (
                        <select
                          className="admin-input-compact"
                          value={user.role}
                          onChange={(e) => onUpdateRole(user.id, e.target.value as AdminRoleType)}
                        >
                          <option value="super_admin">⭐ Super Admin</option>
                          <option value="admin_editor">📝 Admin / Editor</option>
                        </select>
                      ) : (
                        <span className={`category-tag ${user.role === 'super_admin' ? 'tag-accomplishment' : 'tag-financial'}`}>
                          {user.role === 'super_admin' ? '⭐ Super Admin' : '📝 Editor'}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`status-pill ${user.isActive ? 'status-published' : 'status-draft'}`}>
                        {user.isActive ? <UserCheck size={13} /> : <UserX size={13} />}
                        <span>{user.isActive ? 'Active' : 'Deactivated'}</span>
                      </span>
                    </td>
                    <td>
                      <span className="table-secondary-meta">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Initial Bootstrap'}
                      </span>
                    </td>
                    {isSuperAdmin && (
                      <td>
                        <div className="table-actions-cell">
                          {!isCurrentUser && (
                            <>
                              <button
                                type="button"
                                className="action-icon-btn"
                                title={user.isActive ? 'Deactivate access' : 'Activate access'}
                                onClick={() => onToggleActive(user.id, !user.isActive)}
                              >
                                {user.isActive ? <UserX size={16} /> : <UserCheck size={16} />}
                              </button>
                              <button
                                type="button"
                                className="action-icon-btn delete-action"
                                title="Revoke & remove officer"
                                onClick={() => setConfirmDeleteUser(user)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Authorize Officer Modal */}
      {isOpenInviteModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box glass-card report-form-modal">
            <div className="modal-header">
              <div className="modal-title-group">
                <UserPlus size={20} style={{ color: '#4fc3f7' }} />
                <h3>Authorize Organization Officer</h3>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setIsOpenInviteModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <p className="modal-sub-text">
              Enter the approved officer email address. Make sure a matching user account is also created in Supabase Authentication → Users with Email &amp; Password sign-in enabled.
            </p>

            <form onSubmit={handleInvite} className="admin-form">
              <div className="form-group">
                <label>Officer Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Maria Santos"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="admin-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>Officer Email Address *</label>
                <input
                  type="email"
                  placeholder="officer.jiecep@gmail.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="admin-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>Administrative Role *</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as AdminRoleType)}
                  className="admin-input"
                >
                  <option value="admin_editor">Admin / Editor (Content publishing privileges)</option>
                  <option value="super_admin">Super Admin (Full administrative and officer control)</option>
                </select>
              </div>

              <div className="modal-actions-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setIsOpenInviteModal(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Authorizing...' : 'Authorize Access'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Confirm Revoke Admin Modal */}
      {confirmDeleteUser && (
        <div className="admin-modal-backdrop" onClick={() => setConfirmDeleteUser(null)}>
          <div
            className="confirm-dialog glass-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="confirm-icon danger">
              <Trash2 size={28} />
            </div>
            <h3>Revoke Officer Access?</h3>
            <p>
              Remove <strong>{confirmDeleteUser.name}</strong> ({confirmDeleteUser.email}) from the
              authorized administrator allowlist? They will immediately lose CMS publishing access.
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setConfirmDeleteUser(null)}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="danger-btn"
                disabled={isSubmitting}
                onClick={async () => {
                  setIsSubmitting(true);
                  setActionError(null);
                  try {
                    await onDeleteAdmin(confirmDeleteUser.id);
                    showSuccess(`Revoked CMS access for ${confirmDeleteUser.email}.`);
                    setConfirmDeleteUser(null);
                  } catch (err: any) {
                    setActionError(err.message || 'Failed to revoke administrator access.');
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
              >
                {isSubmitting ? 'Revoking...' : 'Yes, Revoke Access'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
