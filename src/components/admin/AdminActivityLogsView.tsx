import React, { useState, useMemo } from 'react';
import {
  History,
  Search,
  Clock,
  X,
} from 'lucide-react';
import type { AdminActivityLog } from '../../types';

interface AdminActivityLogsViewProps {
  logs: AdminActivityLog[];
}

export const AdminActivityLogsView: React.FC<AdminActivityLogsViewProps> = ({ logs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('ALL');
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        log.targetTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.officerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.officerEmail.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;
      if (moduleFilter !== 'ALL' && log.module !== moduleFilter) return false;
      if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
      return true;
    });
  }, [logs, searchTerm, moduleFilter, actionFilter]);

  const getActionBadgeClass = (action: string) => {
    switch (action) {
      case 'publish':
        return 'status-published';
      case 'create':
        return 'tag-accomplishment';
      case 'update':
      case 'sync':
        return 'status-draft';
      case 'delete':
      case 'unpublish':
        return 'status-rejected';
      case 'login':
        return 'tag-financial';
      default:
        return 'status-draft';
    }
  };

  return (
    <div className="admin-manager-container">
      {/* Header */}
      <div className="admin-manager-header glass-card">
        <div className="manager-title-group">
          <div className="manager-icon-wrapper" style={{ color: '#4fc3f7' }}>
            <History size={26} />
          </div>
          <div>
            <h2 className="manager-heading">Administrative Activity & Audit Trail</h2>
            <p className="manager-subheading">
              Chronological log of publishing actions, content modifications, and officer authorizations
            </p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="admin-toolbar glass-card">
        <div className="admin-search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by officer, email, or item title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button type="button" className="clear-btn" onClick={() => setSearchTerm('')}>
              <X size={14} />
            </button>
          )}
        </div>

        <div className="admin-filter-selects">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="admin-input-compact"
          >
            <option value="ALL">All Modules</option>
            <option value="announcements">Announcements</option>
            <option value="features">Featured Posts</option>
            <option value="library">E-Library</option>
            <option value="transparency">Transparency</option>
            <option value="ece-share">ECE-Share</option>
            <option value="safe-space">Safe Space</option>
            <option value="about">About Us</option>
            <option value="settings">Website Settings</option>
            <option value="admins">Admin Access</option>
            <option value="auth">Authentication</option>
          </select>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="admin-input-compact"
          >
            <option value="ALL">All Actions</option>
            <option value="publish">Publish</option>
            <option value="create">Create</option>
            <option value="update">Update</option>
            <option value="unpublish">Unpublish</option>
            <option value="delete">Delete</option>
            <option value="sync">Sync</option>
            <option value="login">Login</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="admin-content-table-wrapper glass-card">
        {filteredLogs.length === 0 ? (
          <div className="admin-empty-state">
            <Clock size={48} className="empty-icon" />
            <h3>No activity records found</h3>
            <p>Actions performed by administrators will automatically be recorded here.</p>
          </div>
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Module</th>
                  <th>Affected Item / Content</th>
                  <th>Responsible Officer</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <span className="table-secondary-meta">
                        <Clock size={12} /> {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <span className={`status-pill ${getActionBadgeClass(log.action)}`}>
                        {log.action.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span className="code-badge">{log.module}</span>
                    </td>
                    <td>
                      <strong className="table-primary-title">{log.targetTitle}</strong>
                    </td>
                    <td>
                      <div className="table-title-cell">
                        <span className="table-primary-title">{log.officerName}</span>
                        <span className="table-secondary-meta">{log.officerEmail}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
