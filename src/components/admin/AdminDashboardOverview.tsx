import React from 'react';
import {
  Megaphone,
  Share2,
  FolderGit2,
  Clock,
  PlusCircle,
  ExternalLink,
  CheckCircle2,
  ShieldCheck,
  Server,
  Layers,
  FileText,
  Wrench,
  History,
  HardDrive,
} from 'lucide-react';
import type { AdminMetrics } from '../../types';
import { isSupabaseConfigured } from '../../lib/supabase';

interface AdminDashboardOverviewProps {
  metrics: AdminMetrics | null;
  onNavigateTab: (tabId: string) => void;
  onOpenCreateAnnouncement: () => void;
  onOpenCreateFeature: () => void;
  onOpenCreateFolder: () => void;
}

export const AdminDashboardOverview: React.FC<AdminDashboardOverviewProps> = ({
  metrics,
  onNavigateTab,
  onOpenCreateAnnouncement,
  onOpenCreateFeature,
  onOpenCreateFolder,
}) => {
  const annCount = metrics?.announcements.published ?? 0;
  const annDrafts = metrics?.announcements.drafts ?? 0;
  const featCount = metrics?.features.published ?? 0;
  const featDrafts = metrics?.features.drafts ?? 0;
  const folderCount = metrics?.library.publishedFolders ?? 0;
  const totalFiles = metrics?.library.totalFiles ?? 0;
  const recentLogs = metrics?.recentActivity ?? [];

  return (
    <div className="admin-overview-container">
      {/* Welcome Banner */}
      <div className="admin-welcome-banner glass-card">
        <div className="welcome-text-col">
          <div className="welcome-tag">
            <ShieldCheck size={16} />
            <span>ECENTRAL 2.0 CONTENT CONTROL DESK</span>
          </div>
          <h2 className="welcome-heading">JIECEP Operations Overview</h2>
          <p className="welcome-sub">
            Publish announcements, curate social highlights, and manage educational resources directly on the public portal without code modifications.
          </p>
        </div>

        <div className="welcome-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={onOpenCreateAnnouncement}
          >
            <PlusCircle size={16} /> New Announcement
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={onOpenCreateFeature}
          >
            <Share2 size={16} /> Feature Social Post
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={onOpenCreateFolder}
          >
            <FolderGit2 size={16} /> Register Drive Folder
          </button>
        </div>
      </div>

      {/* Primary KPI Metric Cards */}
      <div className="admin-kpi-grid">
        {/* Metric 1: Announcements */}
        <div
          className="admin-kpi-card glass-card clickable"
          onClick={() => onNavigateTab('announcements')}
          role="button"
          tabIndex={0}
        >
          <div className="kpi-icon-wrap ann-theme">
            <Megaphone size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Published Announcements</span>
            <div className="kpi-number-row">
              <span className="kpi-number">{annCount}</span>
              {annDrafts > 0 && (
                <span className="kpi-sub-pill">{annDrafts} draft{annDrafts > 1 ? 's' : ''}</span>
              )}
            </div>
            <span className="kpi-meta">Live on homepage announcements pill</span>
          </div>
        </div>

        {/* Metric 2: Featured Social Posts */}
        <div
          className="admin-kpi-card glass-card clickable"
          onClick={() => onNavigateTab('features')}
          role="button"
          tabIndex={0}
        >
          <div className="kpi-icon-wrap feat-theme">
            <Share2 size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Active Social Features</span>
            <div className="kpi-number-row">
              <span className="kpi-number">{featCount}</span>
              {featDrafts > 0 && (
                <span className="kpi-sub-pill">{featDrafts} draft{featDrafts > 1 ? 's' : ''}</span>
              )}
            </div>
            <span className="kpi-meta">
              Facebook & Instagram embedded cards
            </span>
          </div>
        </div>

        {/* Metric 3: E-Library Folders */}
        <div
          className="admin-kpi-card glass-card clickable"
          onClick={() => onNavigateTab('library')}
          role="button"
          tabIndex={0}
        >
          <div className="kpi-icon-wrap drive-theme">
            <FolderGit2 size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Registered Drive Folders</span>
            <div className="kpi-number-row">
              <span className="kpi-number">{folderCount}</span>
              <span className="kpi-sub-pill">{totalFiles} total files</span>
            </div>
            <span className="kpi-meta">Synced from Google Drive</span>
          </div>
        </div>

        {/* Metric 4: System Architecture Status */}
        <div className="admin-kpi-card glass-card">
          <div className="kpi-icon-wrap health-theme">
            <Server size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Cloud Backend Status</span>
            <div className="kpi-number-row">
              <span className="kpi-number" style={{ fontSize: '1.25rem', color: '#69F0AE' }}>
                {isSupabaseConfigured ? 'CONNECTED' : 'LOCAL DEV'}
              </span>
              <span className="kpi-sub-pill green-pill">
                {isSupabaseConfigured ? 'Supabase Free' : 'Offline Mode'}
              </span>
            </div>
            <span className="kpi-meta">
              {isSupabaseConfigured
                ? 'PostgreSQL + Google Drive Architecture'
                : 'Local fallback active'}
            </span>
          </div>
        </div>
      </div>

      {/* Live Module Coverage Summary (computed strictly from live Supabase records) */}
      <div className="admin-section-box glass-card cloud-health-box">
        <div className="section-box-header">
          <div className="header-icon-title">
            <Layers size={18} className="header-icon" style={{ color: '#4FC3F7' }} />
            <h3>Live Content Summary</h3>
          </div>
          <span className="activity-count-badge">Synced from Supabase</span>
        </div>

        <div className="cloud-health-grid">
          <div
            className="cloud-health-card"
            style={{ cursor: 'pointer' }}
            onClick={() => onNavigateTab('transparency')}
            role="button"
            tabIndex={0}
          >
            <div className="cloud-card-header">
              <FileText size={18} style={{ color: '#4FC3F7' }} />
              <span className="cloud-card-title">TransparEnCE Reports</span>
            </div>
            <div className="cloud-card-body">
              <div className="cloud-stat-row">
                <span className="stat-name">Total Records:</span>
                <span className="stat-val">{metrics?.transparency?.total ?? 0}</span>
              </div>
              <div className="cloud-stat-row">
                <span className="stat-name">Accomplishments:</span>
                <span className="stat-val">{metrics?.transparency?.accomplishments ?? 0}</span>
              </div>
              <div className="cloud-stat-row">
                <span className="stat-name">Financial Audits:</span>
                <span className="stat-val">{metrics?.transparency?.financial ?? 0}</span>
              </div>
            </div>
          </div>

          <div
            className="cloud-health-card"
            style={{ cursor: 'pointer' }}
            onClick={() => onNavigateTab('ece-share')}
            role="button"
            tabIndex={0}
          >
            <div className="cloud-card-header">
              <Wrench size={18} style={{ color: '#FFD54F' }} />
              <span className="cloud-card-title">ECE-Share Inventory</span>
            </div>
            <div className="cloud-card-body">
              <div className="cloud-stat-row">
                <span className="stat-name">Tracked Apparatus:</span>
                <span className="stat-val">{metrics?.eceShare?.totalItems ?? 0}</span>
              </div>
              <div className="cloud-stat-row">
                <span className="stat-name">Available:</span>
                <span className="stat-val">{metrics?.eceShare?.availableItems ?? 0}</span>
              </div>
              <div className="cloud-stat-row">
                <span className="stat-name">Borrowed:</span>
                <span className="stat-val">{metrics?.eceShare?.borrowedItems ?? 0}</span>
              </div>
            </div>
          </div>

          <div
            className="cloud-health-card"
            style={{ cursor: 'pointer' }}
            onClick={() => onNavigateTab('library')}
            role="button"
            tabIndex={0}
          >
            <div className="cloud-card-header">
              <HardDrive size={18} style={{ color: '#81C784' }} />
              <span className="cloud-card-title">E-Library Catalog</span>
            </div>
            <div className="cloud-card-body">
              <div className="cloud-stat-row">
                <span className="stat-name">Published Folders:</span>
                <span className="stat-val">{folderCount}</span>
              </div>
              <div className="cloud-stat-row">
                <span className="stat-name">Draft Folders:</span>
                <span className="stat-val">{metrics?.library.draftFolders ?? 0}</span>
              </div>
              <div className="cloud-stat-row">
                <span className="stat-name">Indexed Drive Files:</span>
                <span className="stat-val">{totalFiles}</span>
              </div>
            </div>
          </div>

          <div
            className="cloud-health-card"
            style={{ cursor: 'pointer' }}
            onClick={() => onNavigateTab('logs')}
            role="button"
            tabIndex={0}
          >
            <div className="cloud-card-header">
              <History size={18} style={{ color: '#BA68C8' }} />
              <span className="cloud-card-title">Activity Audit Trail</span>
            </div>
            <div className="cloud-card-body">
              <div className="cloud-stat-row">
                <span className="stat-name">Recent Actions:</span>
                <span className="stat-val">{recentLogs.length}</span>
              </div>
              <div className="cloud-stat-row">
                <span className="stat-name">FB / IG Posts:</span>
                <span className="stat-val">
                  {metrics?.features.facebook ?? 0} FB / {metrics?.features.instagram ?? 0} IG
                </span>
              </div>
              <div className="cloud-stat-row">
                <span className="stat-name">Backend:</span>
                <span className="stat-val">
                  {isSupabaseConfigured ? 'Supabase PostgreSQL' : 'Not Configured'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Quick Actions + Activity Feed */}
      <div className="admin-two-col-grid">
        {/* Left Column: Quick Publishing Launchpad */}
        <div className="admin-section-box glass-card">
          <div className="section-box-header">
            <div className="header-icon-title">
              <Layers size={18} className="header-icon" />
              <h3>Publishing Quick Actions</h3>
            </div>
          </div>

          <div className="quick-actions-list">
            <div
              className="quick-action-item"
              onClick={onOpenCreateAnnouncement}
            >
              <div className="action-item-icon ann-bg">
                <Megaphone size={20} />
              </div>
              <div className="action-item-details">
                <span className="action-title">Create Announcement</span>
                <span className="action-desc">
                  Post urgent memos, general assembly notices, and academic bulletins with real-time preview.
                </span>
              </div>
              <ExternalLink size={16} className="action-arrow" />
            </div>

            <div
              className="quick-action-item"
              onClick={onOpenCreateFeature}
            >
              <div className="action-item-icon feat-bg">
                <Share2 size={20} />
              </div>
              <div className="action-item-details">
                <span className="action-title">Feature Social Media Post</span>
                <span className="action-desc">
                  Paste any Facebook or Instagram post URL to auto-extract embeds and highlight on the homepage.
                </span>
              </div>
              <ExternalLink size={16} className="action-arrow" />
            </div>

            <div
              className="quick-action-item"
              onClick={onOpenCreateFolder}
            >
              <div className="action-item-icon drive-bg">
                <FolderGit2 size={20} />
              </div>
              <div className="action-item-details">
                <span className="action-title">Register E-Library Folder</span>
                <span className="action-desc">
                  Paste a Google Drive folder link to instantly catalog lecture notes, reviewer PDFs, and laboratory files.
                </span>
              </div>
              <ExternalLink size={16} className="action-arrow" />
            </div>
          </div>
        </div>

        {/* Right Column: Recent Admin Activity Feed */}
        <div className="admin-section-box glass-card">
          <div className="section-box-header">
            <div className="header-icon-title">
              <Clock size={18} className="header-icon" />
              <h3>Recent Officer Activity</h3>
            </div>
            <span className="activity-count-badge">Audit Trail</span>
          </div>

          <div className="activity-feed-list">
            {recentLogs.length === 0 ? (
              <div className="activity-empty-state">
                <CheckCircle2 size={32} style={{ color: 'var(--text-dim)', marginBottom: '0.5rem' }} />
                <p>No recent activity logs recorded yet.</p>
              </div>
            ) : (
              recentLogs.slice(0, 7).map((log) => {
                let badgeClass = 'badge-blue';
                if (log.action === 'publish') badgeClass = 'badge-green';
                if (log.action === 'delete') badgeClass = 'badge-red';
                if (log.action === 'sync') badgeClass = 'badge-purple';
                if (log.action === 'unpublish') badgeClass = 'badge-amber';

                const timeFormatted = new Date(log.timestamp).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div key={log.id} className="activity-feed-item">
                    <div className="activity-dot-line">
                      <div className={`activity-dot ${badgeClass}`} />
                    </div>
                    <div className="activity-content">
                      <div className="activity-top-row">
                        <span className={`activity-action-pill ${badgeClass}`}>
                          {log.action.toUpperCase()}
                        </span>
                        <span className="activity-time">{timeFormatted}</span>
                      </div>
                      <div className="activity-title-text">{log.targetTitle}</div>
                      <div className="activity-author">
                        By {log.officerName} ({log.officerEmail})
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
