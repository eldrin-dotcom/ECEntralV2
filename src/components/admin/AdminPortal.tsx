import React, { useState, useEffect, useCallback } from 'react';
import '../../styles/admin.css';
import {
  LayoutDashboard,
  Megaphone,
  Share2,
  FolderGit2,
  FileText,
  Wrench,
  HeartHandshake,
  Building2,
  Settings,
  ShieldCheck,
  History,
  LogOut,
  ExternalLink,
  Sun,
  Moon,
  Menu,
  X,
  User,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import type {
  AdminUser,
  AdminMetrics,
  Announcement,
  FeatureItem,
  LibraryFolder,
  TransparencyReportItem,
  EceShareItem,
  EceShareLoan,
  DutyOfficer,
  SafeSpaceCategory,
  VentSubmission,
  OfficerRecord,
  OrgInfoRecord,
  SiteSettings,
  AdminUserRecord,
  AdminActivityLog,
  AdminRoleType,
  ItemStatus,
  ThemeMode,
} from '../../types';
import { supabase } from '../../lib/supabase';
import {
  checkSession,
  logoutOfficer,
  computeAdminMetrics,
  fetchAdminAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  toggleAnnouncementStatus,
  deleteAnnouncement,
  fetchAdminFeatures,
  createFeaturedPost,
  updateFeaturedPost,
  reorderFeaturedPosts,
  toggleFeaturedPostStatus,
  deleteFeaturedPost,
  fetchAdminLibraryFolders,
  registerLibraryFolder,
  updateLibraryFolder,
  syncLibraryFolder,
  toggleLibraryFolderStatus,
  deleteLibraryFolder,
  fetchAdminTransparency,
  createTransparencyReport,
  updateTransparencyReport,
  toggleTransparencyStatus,
  deleteTransparencyReport,
  fetchAdminEceShareItems,
  createEceShareItem,
  updateEceShareItem,
  toggleEceShareItemStatus,
  adjustEceShareStock,
  bulkImportEceShareItems,
  deleteEceShareItem,
  fetchAdminEceShareLoans,
  approveEceShareLoan,
  markEceShareLoanReturned,
  rejectEceShareLoan,
  createDirectEceShareLoan,
  deleteEceShareLoan,
  fetchDutyOfficer,
  updateDutyOfficer,
  fetchSafeSpaceChannels,
  updateSafeSpaceChannel,
  fetchAdminSafeSpaceVents,
  moderateSafeSpaceVent,
  deleteSafeSpaceVent,
  createSafeSpaceVent,
  updateDiscordLink,
  fetchOrgInfo,
  updateOrgInfo,
  fetchOfficers,
  createOfficer,
  updateOfficer,
  deleteOfficer,
  fetchContactInfo,
  updateContactInfo,
  fetchSiteSettings,
  updateSiteSettings,
  fetchAdminUsers,
  inviteAdminUser,
  updateAdminUserRole,
  toggleAdminUserActive,
  deleteAdminUser,
  fetchActivityLogs,
} from '../../services/api';
import { CURRENT_DUTY_OFFICER } from '../../data/eceShareData';
import { ABOUT_DATA } from '../../data/aboutData';
import { AdminAuthView } from './AdminAuthView';
import { AdminDashboardOverview } from './AdminDashboardOverview';
import { AdminAnnouncementsManager } from './AdminAnnouncementsManager';
import { AdminFeaturedPostsManager } from './AdminFeaturedPostsManager';
import { AdminLibraryManager } from './AdminLibraryManager';
import { AdminTransparencyManager } from './AdminTransparencyManager';
import { AdminEceShareManager } from './AdminEceShareManager';
import { AdminSafeSpaceManager } from './AdminSafeSpaceManager';
import { AdminAboutManager } from './AdminAboutManager';
import { AdminSettingsManager } from './AdminSettingsManager';
import { AdminUsersManager } from './AdminUsersManager';
import { AdminActivityLogsView } from './AdminActivityLogsView';
import { TransparencyReportModal } from '../TransparencyReportModal';

export type AdminTab =
  | 'dashboard'
  | 'logs'
  | 'announcements'
  | 'features'
  | 'library'
  | 'transparency'
  | 'ece-share'
  | 'safe-space'
  | 'about'
  | 'settings'
  | 'admins';

interface AdminPortalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onContentUpdated?: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
  onContentUpdated,
}) => {
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [deniedEmail, setDeniedEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Live Data States
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [features, setFeatures] = useState<FeatureItem[]>([]);
  const [libraryFolders, setLibraryFolders] = useState<LibraryFolder[]>([]);
  const [transparencyReports, setTransparencyReports] = useState<TransparencyReportItem[]>([]);
  const [eceShareItems, setEceShareItems] = useState<EceShareItem[]>([]);
  const [eceShareLoans, setEceShareLoans] = useState<EceShareLoan[]>([]);
  const [loansTableMissing, setLoansTableMissing] = useState(false);
  const [dutyOfficer, setDutyOfficer] = useState<DutyOfficer>(CURRENT_DUTY_OFFICER);
  const [safeChannels, setSafeChannels] = useState<SafeSpaceCategory[]>([]);
  const [safeVents, setSafeVents] = useState<VentSubmission[]>([]);
  const [orgInfo, setOrgInfo] = useState<OrgInfoRecord>({
    orgNameLine1: ABOUT_DATA.orgNameLine1,
    orgHighlight: ABOUT_DATA.orgHighlight,
    orgChapter: ABOUT_DATA.orgChapter,
    motto: ABOUT_DATA.motto,
    mission: ABOUT_DATA.mission,
    vision: ABOUT_DATA.vision,
    officersTerm: ABOUT_DATA.officersTerm,
    committeeTerm: ABOUT_DATA.committeeTerm,
  });
  const [officers, setOfficers] = useState<OfficerRecord[]>([]);
  const [contacts, setContacts] = useState(ABOUT_DATA.contacts);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    siteName: 'ECENTRAL',
    logoUrl: '/LogoJIECEP.png',
    footerText: 'Junior Institute of Electronics Engineers of the Philippines - PUP Maragondon Campus',
    announcementBanner: 'WELCOME TO ECENTRAL 2.0 • THE OFFICIAL ACADEMIC & RESOURCE HUB OF JIECEP PUP-MC',
    isBannerActive: true,
    email: 'pupmbjiecep@gmail.com',
    facebookName: 'Junior Institute of Electronics Engineers of the Philippines - PUP MC',
    facebookUrl: 'https://facebook.com',
    instagramName: 'JIECEP - PUPMC',
    instagramUrl: 'https://instagram.com',
  });
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<AdminActivityLog[]>([]);

  // Creation Modals Control
  const [isCreateAnnouncementOpen, setIsCreateAnnouncementOpen] = useState(false);
  const [isCreateFeatureOpen, setIsCreateFeatureOpen] = useState(false);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [isCreateReportOpen, setIsCreateReportOpen] = useState(false);
  const [isCreateItemOpen, setIsCreateItemOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState<TransparencyReportItem | null>(null);

  // Global Toast Feedback
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Load Admin Data across all CMS modules
  const loadAdminData = useCallback(async () => {
    try {
      const [
        ann,
        feat,
        lib,
        trans,
        share,
        loansResult,
        duty,
        chan,
        vents,
        org,
        offs,
        cnts,
        settings,
        users,
        logs,
      ] = await Promise.all([
        fetchAdminAnnouncements(),
        fetchAdminFeatures(),
        fetchAdminLibraryFolders(),
        fetchAdminTransparency(),
        fetchAdminEceShareItems(),
        fetchAdminEceShareLoans().catch(() => ({ loans: [] as EceShareLoan[], tableMissing: true })),
        fetchDutyOfficer(),
        fetchSafeSpaceChannels(),
        fetchAdminSafeSpaceVents(),
        fetchOrgInfo(),
        fetchOfficers(),
        fetchContactInfo(),
        fetchSiteSettings(),
        fetchAdminUsers(),
        fetchActivityLogs(),
      ]);

      setMetrics(
        computeAdminMetrics({
          announcements: ann,
          features: feat,
          libraryFolders: lib,
          transparencyReports: trans,
          eceShareItems: share,
          activityLogs: logs,
        })
      );
      setAnnouncements(ann);
      setFeatures(feat);
      setLibraryFolders(lib);
      setTransparencyReports(trans);
      setEceShareItems(share);
      setEceShareLoans(loansResult.loans);
      setLoansTableMissing(loansResult.tableMissing);
      setDutyOfficer(duty);
      setSafeChannels(chan);
      setSafeVents(vents);
      setOrgInfo(org);
      setOfficers(offs);
      setContacts(cnts);
      setSiteSettings(settings);
      setAdminUsers(users);
      setActivityLogs(logs);
    } catch (err: any) {
      console.error('[AdminPortal] Error loading CMS data:', err);
      showToast(err?.message || 'Failed to load CMS data.', 'error');
    }
  }, [showToast]);

  const verifyCurrentSession = useCallback(async () => {
    setIsCheckingAuth(true);
    const res = await checkSession();

    if (res.authenticated && res.user) {
      setCurrentUser(res.user);
      setDeniedEmail(null);
      setAuthError(null);
    } else {
      setCurrentUser(null);
      setDeniedEmail(res.deniedEmail || null);
      setAuthError(res.error || null);
    }
    setIsCheckingAuth(false);
  }, []);

  // Verify Supabase session on open and listen to auth state changes (deferred outside Supabase auth lock)
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    let pendingTimer: number | null = null;

    const runCheck = async () => {
      setIsCheckingAuth(true);
      const res = await checkSession();
      if (!isMounted) return;

      if (res.authenticated && res.user) {
        setCurrentUser(res.user);
        setDeniedEmail(null);
        setAuthError(null);
      } else {
        setCurrentUser(null);
        if (res.deniedEmail) {
          setDeniedEmail(res.deniedEmail);
        }
        if (res.error) {
          setAuthError(res.error);
        }
      }
      setIsCheckingAuth(false);
    };

    void runCheck();

    if (!supabase) {
      return () => {
        isMounted = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        // Defer outside Supabase's internal auth lock to ensure JWT is attached to PostgREST queries
        if (pendingTimer !== null) window.clearTimeout(pendingTimer);
        pendingTimer = window.setTimeout(() => {
          if (isMounted) void runCheck();
        }, 0);
      } else if (event === 'SIGNED_OUT') {
        if (isMounted) {
          setCurrentUser(null);
        }
      }
    });

    return () => {
      isMounted = false;
      if (pendingTimer !== null) window.clearTimeout(pendingTimer);
      subscription.unsubscribe();
    };
  }, [isOpen]);

  // Fetch CMS data once authenticated
  useEffect(() => {
    if (!currentUser || !isOpen) return;
    let active = true;

    const run = async () => {
      if (!active) return;
      await loadAdminData();
    };

    void run();
    return () => {
      active = false;
    };
  }, [currentUser, isOpen, loadAdminData]);

  if (!isOpen) return null;

  // Handle Logout
  const handleLogout = async () => {
    await logoutOfficer();
    setCurrentUser(null);
    setDeniedEmail(null);
    showToast('Signed out of officer portal.');
  };

  // Loading state while verifying OAuth callback / session
  if (isCheckingAuth) {
    return (
      <div className="admin-portal-wrapper">
        <div className="admin-auth-overlay">
          <div className="admin-auth-card glass-card" style={{ padding: '2.5rem 2rem' }}>
            <RefreshCw size={28} className="spin" style={{ color: '#4FC3F7', marginBottom: '1rem' }} />
            <h3 style={{ margin: '0 0 0.4rem' }}>Verifying Officer Authorization...</h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-dim)' }}>
              Checking active session against the JIECEP PUP-MC allowlist.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // If user is not authenticated, show Supabase Officer Sign-In Gateway
  if (!currentUser) {
    return (
      <div className="admin-portal-wrapper">
        <AdminAuthView
          deniedEmail={deniedEmail}
          externalError={authError}
          onClearDenied={() => {
            setDeniedEmail(null);
            setAuthError(null);
          }}
          onSignedIn={verifyCurrentSession}
          onCancel={onClose}
        />
      </div>
    );
  }

  const displayRoleLabel =
    currentUser.role === 'super_admin' || currentUser.role === 'Head Administrator'
      ? 'Super Admin'
      : 'Admin / Editor';

  return (
    <div className="admin-portal-wrapper">
      {/* GLOBAL TOAST NOTIFICATION */}
      {toast && (
        <div
          className="admin-toast-banner"
          role="status"
          style={
            toast.type === 'error'
              ? { background: 'rgba(183, 28, 28, 0.95)', borderColor: '#FF8A80' }
              : undefined
          }
        >
          {toast.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* =====================================================================
          ADMIN SIDEBAR (Desktop Fixed, Mobile Collapsible Drawer)
          ===================================================================== */}
      <aside className={`admin-sidebar glass-card ${isMobileNavOpen ? 'mobile-open' : ''}`}>
        {/* Sidebar Brand Header */}
        <div className="sidebar-brand-header">
          <div className="brand-logo-emblem">
            <img src="/LogoJIECEP.png" alt="JIECEP Logo" />
          </div>
          <div className="brand-titles">
            <span className="brand-ecentral">ECENTRAL</span>
            <span className="brand-portal-sub">PUP-MC CMS</span>
          </div>
          <button
            type="button"
            className="mobile-close-sidebar-btn"
            onClick={() => setIsMobileNavOpen(false)}
            aria-label="Close Navigation"
          >
            <X size={20} />
          </button>
        </div>

        {/* 1. OVERVIEW SECTION */}
        <div className="sidebar-nav-section">
          <span className="nav-group-title">OVERVIEW</span>
          <nav className="nav-items-group">
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('dashboard');
                setIsMobileNavOpen(false);
              }}
            >
              <LayoutDashboard size={18} className="nav-icon" />
              <span className="nav-label">Dashboard</span>
            </button>
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'logs' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('logs');
                setIsMobileNavOpen(false);
              }}
            >
              <History size={18} className="nav-icon" />
              <span className="nav-label">Activity Logs</span>
            </button>
          </nav>
        </div>

        {/* 2. CONTENT MANAGEMENT */}
        <div className="sidebar-nav-section">
          <span className="nav-group-title">CONTENT MANAGEMENT</span>
          <nav className="nav-items-group">
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'announcements' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('announcements');
                setIsMobileNavOpen(false);
              }}
            >
              <Megaphone size={18} className="nav-icon" />
              <span className="nav-label">Announcements</span>
              {announcements.length > 0 && (
                <span className="nav-count-badge">{announcements.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'features' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('features');
                setIsMobileNavOpen(false);
              }}
            >
              <Share2 size={18} className="nav-icon" />
              <span className="nav-label">Featured Posts</span>
              {features.length > 0 && (
                <span className="nav-count-badge">{features.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'library' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('library');
                setIsMobileNavOpen(false);
              }}
            >
              <FolderGit2 size={18} className="nav-icon" />
              <span className="nav-label">E-Library G-Drive</span>
              {libraryFolders.length > 0 && (
                <span className="nav-count-badge">{libraryFolders.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'transparency' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('transparency');
                setIsMobileNavOpen(false);
              }}
            >
              <FileText size={18} className="nav-icon" />
              <span className="nav-label">Transparency</span>
              {transparencyReports.length > 0 && (
                <span className="nav-count-badge">{transparencyReports.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'ece-share' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('ece-share');
                setIsMobileNavOpen(false);
              }}
            >
              <Wrench size={18} className="nav-icon" />
              <span className="nav-label">ECE-Share Equipment</span>
              {eceShareLoans.some((l) => l.status === 'pending') ? (
                <span
                  className="nav-count-badge"
                  style={{ background: 'rgba(255, 193, 7, 0.25)', color: '#ffd54f' }}
                  title="Pending student borrow requests"
                >
                  {eceShareLoans.filter((l) => l.status === 'pending').length}
                </span>
              ) : (
                eceShareItems.length > 0 && (
                  <span className="nav-count-badge">{eceShareItems.length}</span>
                )
              )}
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'safe-space' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('safe-space');
                setIsMobileNavOpen(false);
              }}
            >
              <HeartHandshake size={18} className="nav-icon" />
              <span className="nav-label">Safe SpaECE Desk</span>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'about' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('about');
                setIsMobileNavOpen(false);
              }}
            >
              <Building2 size={18} className="nav-icon" />
              <span className="nav-label">About Us & Officers</span>
            </button>
          </nav>
        </div>

        {/* 3. SYSTEM MANAGEMENT */}
        <div className="sidebar-nav-section">
          <span className="nav-group-title">SYSTEM & SECURITY</span>
          <nav className="nav-items-group">
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('settings');
                setIsMobileNavOpen(false);
              }}
            >
              <Settings size={18} className="nav-icon" />
              <span className="nav-label">Website Settings</span>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'admins' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('admins');
                setIsMobileNavOpen(false);
              }}
            >
              <ShieldCheck size={18} className="nav-icon" />
              <span className="nav-label">Officer Access</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer: Officer Profile & Logout */}
        <div className="sidebar-footer">
          <div className="officer-mini-profile">
            {currentUser.picture ? (
              <img
                src={currentUser.picture}
                alt={currentUser.name}
                className="officer-avatar"
              />
            ) : (
              <div className="officer-avatar-placeholder">
                <User size={18} />
              </div>
            )}
            <div className="officer-info">
              <span className="officer-name" title={currentUser.name}>
                {currentUser.name}
              </span>
              <span className="officer-role">{displayRoleLabel}</span>
            </div>
          </div>

          <div className="sidebar-quick-actions">
            <button
              type="button"
              className="sidebar-action-btn danger"
              onClick={handleLogout}
              title="Sign Out"
            >
              <LogOut size={15} />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile drawer */}
      {isMobileNavOpen && (
        <div
          className="admin-mobile-backdrop"
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}

      {/* =====================================================================
          MAIN DASHBOARD WORKSPACE
          ===================================================================== */}
      <div className="admin-main-viewport">
        {/* Top Header Bar */}
        <header className="admin-topbar glass-card">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-hamburger-btn"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open Admin Menu"
            >
              <Menu size={22} />
            </button>

            <div className="current-tab-title-wrap">
              <h1 className="current-tab-title">
                {activeTab === 'dashboard' && 'Executive Dashboard Overview'}
                {activeTab === 'logs' && 'Administrative Audit Logs'}
                {activeTab === 'announcements' && 'Announcements Management'}
                {activeTab === 'features' && 'Featured Social Media Posts'}
                {activeTab === 'library' && 'E-Library Google Drive Materials'}
                {activeTab === 'transparency' && 'TransparEnCE Reports CMS'}
                {activeTab === 'ece-share' && 'ECE-Share Apparatus Inventory'}
                {activeTab === 'safe-space' && 'Safe SpaECE Community Desk'}
                {activeTab === 'about' && 'About Us & Officers Directory'}
                {activeTab === 'settings' && 'Global Website Settings'}
                {activeTab === 'admins' && 'Officer Access & Authorization'}
              </h1>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="ghost-btn public-site-btn"
              onClick={onClose}
              title="Return to the live public website"
            >
              <ExternalLink size={16} />
              <span className="hide-mobile">View Public Site</span>
            </button>

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              title={`Switch Theme (Current: ${theme})`}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              className="icon-action-btn danger hide-desktop"
              onClick={handleLogout}
              title="Sign Out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Tab Content Display */}
        <main className="admin-tab-content">
          {activeTab === 'dashboard' && (
            <AdminDashboardOverview
              metrics={metrics}
              onNavigateTab={(tab) => setActiveTab(tab as AdminTab)}
              onOpenCreateAnnouncement={() => {
                setActiveTab('announcements');
                setIsCreateAnnouncementOpen(true);
              }}
              onOpenCreateFeature={() => {
                setActiveTab('features');
                setIsCreateFeatureOpen(true);
              }}
              onOpenCreateFolder={() => {
                setActiveTab('library');
                setIsCreateFolderOpen(true);
              }}
            />
          )}

          {activeTab === 'logs' && <AdminActivityLogsView logs={activityLogs} />}

          {activeTab === 'announcements' && (
            <AdminAnnouncementsManager
              announcements={announcements}
              onCreate={async (data) => {
                await createAnnouncement(data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Announcement saved successfully.');
              }}
              onUpdate={async (id, data) => {
                await updateAnnouncement(id, data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Announcement updated.');
              }}
              onToggleStatus={async (id, status) => {
                await toggleAnnouncementStatus(id, status);
                await loadAdminData();
                onContentUpdated?.();
                showToast(`Announcement ${status === 'published' ? 'published' : 'unpublished'}.`);
              }}
              onDelete={async (id) => {
                await deleteAnnouncement(id);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Announcement deleted.');
              }}
              isCreateOpen={isCreateAnnouncementOpen}
              onOpenCreate={() => setIsCreateAnnouncementOpen(true)}
              onCloseCreate={() => setIsCreateAnnouncementOpen(false)}
            />
          )}

          {activeTab === 'features' && (
            <AdminFeaturedPostsManager
              features={features}
              onCreate={async (data) => {
                await createFeaturedPost(data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Featured post added.');
              }}
              onUpdate={async (id, data) => {
                await updateFeaturedPost(id, data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Featured post updated.');
              }}
              onReorder={async (ids) => {
                await reorderFeaturedPosts(ids);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Cards reordered.');
              }}
              onToggleStatus={async (id, status) => {
                await toggleFeaturedPostStatus(id, status);
                await loadAdminData();
                onContentUpdated?.();
                showToast(`Featured post ${status === 'published' ? 'published' : 'unpublished'}.`);
              }}
              onDelete={async (id) => {
                await deleteFeaturedPost(id);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Featured post removed.');
              }}
              isCreateOpen={isCreateFeatureOpen}
              onOpenCreate={() => setIsCreateFeatureOpen(true)}
              onCloseCreate={() => setIsCreateFeatureOpen(false)}
            />
          )}

          {activeTab === 'library' && (
            <AdminLibraryManager
              folders={libraryFolders}
              onCreate={async (data) => {
                await registerLibraryFolder(data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Google Drive folder cataloged in E-Library.');
              }}
              onUpdate={async (id, data) => {
                await updateLibraryFolder(id, data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Folder details updated.');
              }}
              onSync={async (id) => {
                const updated = await syncLibraryFolder(id);
                await loadAdminData();
                onContentUpdated?.();
                showToast(`Synchronized ${updated.files?.length || 0} files from Google Drive.`);
                return updated;
              }}
              onToggleStatus={async (id, status) => {
                await toggleLibraryFolderStatus(id, status);
                await loadAdminData();
                onContentUpdated?.();
                showToast(`Folder ${status === 'published' ? 'published' : 'unpublished'}.`);
              }}
              onDelete={async (id) => {
                await deleteLibraryFolder(id);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Folder registration removed. Google Drive files untouched.');
              }}
              isCreateOpen={isCreateFolderOpen}
              onOpenCreate={() => setIsCreateFolderOpen(true)}
              onCloseCreate={() => setIsCreateFolderOpen(false)}
            />
          )}

          {activeTab === 'transparency' && (
            <AdminTransparencyManager
              reports={transparencyReports}
              onCreateReport={async (data) => {
                const rep = await createTransparencyReport(data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Transparency report saved.');
                return rep;
              }}
              onUpdateReport={async (id, data) => {
                const rep = await updateTransparencyReport(id, data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Transparency report updated.');
                return rep;
              }}
              onToggleStatus={async (id, status) => {
                const rep = await toggleTransparencyStatus(id, status);
                await loadAdminData();
                onContentUpdated?.();
                showToast(`Report ${status === 'published' ? 'published' : 'unpublished'}.`);
                return rep;
              }}
              onDeleteReport={async (id) => {
                await deleteTransparencyReport(id);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Transparency report deleted.');
              }}
              isOpenCreateModal={isCreateReportOpen}
              onOpenCreateModal={() => setIsCreateReportOpen(true)}
              onCloseCreateModal={() => setIsCreateReportOpen(false)}
              onSelectPreview={(rep) => setPreviewReport(rep)}
            />
          )}

          {activeTab === 'ece-share' && (
            <AdminEceShareManager
              items={eceShareItems}
              loans={eceShareLoans}
              loansTableMissing={loansTableMissing}
              dutyOfficer={dutyOfficer}
              onCreateItem={async (data) => {
                const itm = await createEceShareItem(data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Apparatus added to inventory.');
                return itm;
              }}
              onUpdateItem={async (id, data) => {
                const itm = await updateEceShareItem(id, data);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Equipment updated.');
                return itm;
              }}
              onToggleStatus={async (id, status: ItemStatus) => {
                const itm = await toggleEceShareItemStatus(id, status);
                await loadAdminData();
                onContentUpdated?.();
                showToast(`Apparatus status changed to ${status}.`);
                return itm;
              }}
              onAdjustStock={async (id, delta) => {
                const itm = await adjustEceShareStock(id, delta);
                await loadAdminData();
                onContentUpdated?.();
                showToast(
                  `Live stock updated: ${itm.availableQuantity ?? 0}/${itm.quantity ?? 1} available.`
                );
                return itm;
              }}
              onBulkImport={async (rows) => {
                const summary = await bulkImportEceShareItems(rows);
                await loadAdminData();
                onContentUpdated?.();
                showToast(
                  `Imported ${summary.total} items (${summary.created} added, ${summary.updated} updated).`
                );
                return summary;
              }}
              onDeleteItem={async (id) => {
                await deleteEceShareItem(id);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Apparatus removed from inventory.');
              }}
              onUpdateDutyOfficer={async (officer) => {
                const updated = await updateDutyOfficer(officer);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Laboratory custodian schedule updated.');
                return updated;
              }}
              onApproveLoan={async (loanId) => {
                await approveEceShareLoan(loanId);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Equipment released — public stock availability updated automatically.');
              }}
              onMarkLoanReturned={async (loanId) => {
                await markEceShareLoanReturned(loanId);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Equipment marked returned — public stock restored automatically.');
              }}
              onRejectLoan={async (loanId) => {
                await rejectEceShareLoan(loanId);
                await loadAdminData();
                showToast('Borrow request declined.');
              }}
              onCreateDirectLoan={async (input) => {
                await createDirectEceShareLoan(input);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Walk-in loan recorded — public stock updated automatically.');
              }}
              onDeleteLoan={async (loanId) => {
                await deleteEceShareLoan(loanId);
                await loadAdminData();
                showToast('Loan history entry removed.');
              }}
              isOpenCreateModal={isCreateItemOpen}
              onOpenCreateModal={() => setIsCreateItemOpen(true)}
              onCloseCreateModal={() => setIsCreateItemOpen(false)}
            />
          )}

          {activeTab === 'safe-space' && (
            <AdminSafeSpaceManager
              channels={safeChannels}
              vents={safeVents}
              discordUrl={siteSettings.discordUrl}
              onUpdateChannel={async (id, updates) => {
                await updateSafeSpaceChannel(id, updates);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Safe Space channel updated.');
              }}
              onUpdateDiscordUrl={async (url) => {
                await updateDiscordLink(url);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Discord link updated.');
              }}
              onModerateVent={async (id, status) => {
                await moderateSafeSpaceVent(id, status);
                await loadAdminData();
                onContentUpdated?.();
                showToast(`Community note ${status === 'published' ? 'approved' : 'hidden'}.`);
              }}
              onDeleteVent={async (id) => {
                await deleteSafeSpaceVent(id);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Community note deleted.');
              }}
              onCreateVent={async (data) => {
                await createSafeSpaceVent(data, true);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Note posted to Safe Space.');
              }}
            />
          )}

          {activeTab === 'about' && (
            <AdminAboutManager
              orgInfo={orgInfo}
              officers={officers}
              contacts={contacts}
              onUpdateOrgInfo={async (info) => {
                await updateOrgInfo(info);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Organization profile updated.');
              }}
              onUpdateContacts={async (cnts) => {
                await updateContactInfo(cnts);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Contact channels updated.');
              }}
              onCreateOfficer={async (off) => {
                await createOfficer(off);
                await loadAdminData();
                onContentUpdated?.();
                showToast('New officer added to roster.');
              }}
              onUpdateOfficer={async (id, off) => {
                await updateOfficer(id, off);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Officer details updated.');
              }}
              onDeleteOfficer={async (id) => {
                await deleteOfficer(id);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Officer removed.');
              }}
            />
          )}

          {activeTab === 'settings' && (
            <AdminSettingsManager
              settings={siteSettings}
              onUpdateSettings={async (settings) => {
                await updateSiteSettings(settings);
                await loadAdminData();
                onContentUpdated?.();
                showToast('Global website settings saved.');
              }}
            />
          )}

          {activeTab === 'admins' && (
            <AdminUsersManager
              currentUser={currentUser}
              adminUsers={adminUsers}
              onInviteAdmin={async (email, name, role) => {
                await inviteAdminUser(email, name, role);
                await loadAdminData();
                showToast(`Authorized officer ${email}`);
              }}
              onUpdateRole={async (id, role: AdminRoleType) => {
                await updateAdminUserRole(id, role);
                await loadAdminData();
                showToast('Officer role changed.');
              }}
              onToggleActive={async (id, isActive) => {
                await toggleAdminUserActive(id, isActive);
                await loadAdminData();
                showToast(`Officer account ${isActive ? 'activated' : 'deactivated'}.`);
              }}
              onDeleteAdmin={async (id) => {
                await deleteAdminUser(id);
                await loadAdminData();
                showToast('Officer access revoked.');
              }}
            />
          )}
        </main>
      </div>
      <TransparencyReportModal
        report={previewReport}
        onClose={() => setPreviewReport(null)}
      />
    </div>
  );
};
