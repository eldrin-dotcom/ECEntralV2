import React, { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import type {
  ThemeMode,
  NavTabId,
  Announcement,
  FeatureItem,
  LessonItem,
  TransparencyReportItem,
  EceShareItem,
  DutyOfficer,
  SafeSpaceCategory,
  VentSubmission,
  OfficerRecord,
  OrgInfoRecord,
  SiteSettings,
  LibraryFolder,
} from './types';
import { INITIAL_ANNOUNCEMENTS, INITIAL_FEATURES } from './data/mockData';
import {
  fetchPublicAnnouncements,
  fetchPublicFeatures,
  fetchPublicLibraryFolders,
  fetchPublicTransparency,
  fetchPublicEceShareItems,
  fetchDutyOfficer,
  fetchSafeSpaceChannels,
  fetchSafeSpaceVents,
  fetchOrgInfo,
  fetchOfficers,
  fetchSiteSettings,
} from './services/api';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Announcements } from './components/Announcements';
import { Features } from './components/Features';
import { Navbar } from './components/Navbar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SearchModal } from './components/SearchModal';
import { SectionModal } from './components/SectionModal';
import { AboutPage } from './components/AboutPage';
import { LibraryPage } from './components/LibraryPage';
import { TransparencyPage } from './components/TransparencyPage';
import { EceSharePage } from './components/EceSharePage';
import { SafeSpacePage } from './components/SafeSpacePage';
import { TransparencyReportModal } from './components/TransparencyReportModal';
import { EceShareModal } from './components/EceShareModal';
import { SafeSpaceModal } from './components/SafeSpaceModal';

// Code-split AdminPortal so public visitors never download the 11-module CMS chunk
const AdminPortal = lazy(() =>
  import('./components/admin/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

export const App: React.FC = () => {
  // Theme State: 'dark' (#041566) or 'light' (#1b88c5)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('ecentral_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  // Navigation State with URL Hash Sync
  const getInitialTab = (): NavTabId => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.replace('#', '') as NavTabId;
      const validTabs: NavTabId[] = [
        'home',
        'library',
        'transparence',
        'ece-share',
        'safe-spaece',
        'about',
      ];
      if (validTabs.includes(hash)) return hash;
    }
    return 'home';
  };

  const [activeTab, setActiveTab] = useState<NavTabId>(getInitialTab);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Admin Portal State
  const [isAdminOpen, setIsAdminOpen] = useState(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#admin') {
      return true;
    }
    return false;
  });

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'admin') {
        setIsAdminOpen(true);
        return;
      }
      const validTabs: NavTabId[] = [
        'home',
        'library',
        'transparence',
        'ece-share',
        'safe-spaece',
        'about',
      ];
      if (validTabs.includes(hash as NavTabId)) {
        setActiveTab(hash as NavTabId);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Item Modals / Reader State
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<FeatureItem | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<LessonItem | null>(null);
  const [selectedReport, setSelectedReport] = useState<TransparencyReportItem | null>(null);
  const [selectedEceShareItem, setSelectedEceShareItem] = useState<EceShareItem | null>(null);
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
  const [safeSpaceModalMode, setSafeSpaceModalMode] = useState<'concern' | 'anonymous' | null>(null);

  // Live Content States
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem('ecentral_announcements');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cached announcements', e);
      }
    }
    return INITIAL_ANNOUNCEMENTS;
  });

  const [features, setFeatures] = useState<FeatureItem[]>(() => {
    const saved = localStorage.getItem('ecentral_features');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cached features', e);
      }
    }
    return INITIAL_FEATURES;
  });

  const [libraryFolders, setLibraryFolders] = useState<LibraryFolder[]>([]);
  const [transparencyReports, setTransparencyReports] = useState<TransparencyReportItem[]>([]);
  const [eceShareItems, setEceShareItems] = useState<EceShareItem[]>([]);
  const [dutyOfficer, setDutyOfficer] = useState<DutyOfficer | undefined>();
  const [safeChannels, setSafeChannels] = useState<SafeSpaceCategory[]>([]);
  const [safeVents, setSafeVents] = useState<VentSubmission[]>([]);
  const [orgInfo, setOrgInfo] = useState<OrgInfoRecord | undefined>();
  const [officers, setOfficers] = useState<OfficerRecord[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | undefined>();

  // Track which tab datasets have been fetched to avoid redundant Supabase egress
  const loadedTabsRef = useRef<Set<string>>(new Set());

  // Core Home essentials (3 queries instead of 11 on initial load)
  const loadCoreContent = useCallback(async () => {
    try {
      const [liveAnnouncements, liveFeatures, liveSettings] = await Promise.all([
        fetchPublicAnnouncements(),
        fetchPublicFeatures(),
        fetchSiteSettings(),
      ]);

      if (liveAnnouncements && liveAnnouncements.length > 0) {
        setAnnouncements(liveAnnouncements);
        localStorage.setItem('ecentral_announcements', JSON.stringify(liveAnnouncements));
      }
      if (liveFeatures && liveFeatures.length > 0) {
        setFeatures(liveFeatures);
        localStorage.setItem('ecentral_features', JSON.stringify(liveFeatures));
      }
      if (liveSettings) setSiteSettings(liveSettings);
    } catch (err) {
      console.warn('[App] Could not load core backend data, using cached seed:', err);
    }
  }, []);

  // Lazily fetch tab-specific datasets only when a visitor opens that tab
  const loadTabContent = useCallback(async (tab: NavTabId, force = false) => {
    if (tab === 'home' || tab === 'admin') return;
    if (!force && loadedTabsRef.current.has(tab)) return;
    loadedTabsRef.current.add(tab);

    try {
      if (tab === 'library') {
        const liveFolders = await fetchPublicLibraryFolders();
        if (liveFolders) setLibraryFolders(liveFolders);
      } else if (tab === 'transparence') {
        const liveTransparency = await fetchPublicTransparency();
        if (liveTransparency) setTransparencyReports(liveTransparency);
      } else if (tab === 'ece-share') {
        const [liveEceShare, liveDuty] = await Promise.all([
          fetchPublicEceShareItems(),
          fetchDutyOfficer(),
        ]);
        if (liveEceShare) setEceShareItems(liveEceShare);
        if (liveDuty) setDutyOfficer(liveDuty);
      } else if (tab === 'safe-spaece') {
        const [liveChannels, liveVents] = await Promise.all([
          fetchSafeSpaceChannels(),
          fetchSafeSpaceVents(),
        ]);
        if (liveChannels) setSafeChannels(liveChannels);
        if (liveVents) setSafeVents(liveVents);
      } else if (tab === 'about') {
        const [liveOrg, liveOfficers] = await Promise.all([fetchOrgInfo(), fetchOfficers()]);
        if (liveOrg) setOrgInfo(liveOrg);
        if (liveOfficers) setOfficers(liveOfficers);
      }
    } catch (err) {
      loadedTabsRef.current.delete(tab);
      console.warn(`[App] Failed to load data for tab "${tab}":`, err);
    }
  }, []);

  // Load searchable datasets when Universal Search opens
  const loadSearchDatasets = useCallback(async () => {
    await Promise.all([
      loadTabContent('library'),
      loadTabContent('transparence'),
      loadTabContent('ece-share'),
    ]);
  }, [loadTabContent]);

  // Refresh core + active tab after Admin CMS edits
  const refreshAfterAdminUpdate = useCallback(async () => {
    loadedTabsRef.current.clear();
    await loadCoreContent();
    await loadTabContent(activeTab, true);
  }, [activeTab, loadCoreContent, loadTabContent]);

  // Initial mount: load Home essentials only
  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadCoreContent();
    };
    void run();
    return () => {
      active = false;
    };
  }, [loadCoreContent]);

  // Lazy load datasets when switching tabs
  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadTabContent(activeTab);
    };
    void run();
    return () => {
      active = false;
    };
  }, [activeTab, loadTabContent]);

  // Lazy load searchable datasets when SearchModal opens
  useEffect(() => {
    if (!isSearchOpen) return;
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadSearchDatasets();
    };
    void run();
    return () => {
      active = false;
    };
  }, [isSearchOpen, loadSearchDatasets]);

  // Global Escape key handler to close open public modals cleanly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (isSearchOpen) setIsSearchOpen(false);
      if (selectedAnnouncement) setSelectedAnnouncement(null);
      if (selectedFeature) setSelectedFeature(null);
      if (selectedReport) setSelectedReport(null);
      if (selectedEceShareItem) setSelectedEceShareItem(null);
      if (isBorrowModalOpen) setIsBorrowModalOpen(false);
      if (safeSpaceModalMode) setSafeSpaceModalMode(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isSearchOpen,
    selectedAnnouncement,
    selectedFeature,
    selectedReport,
    selectedEceShareItem,
    isBorrowModalOpen,
    safeSpaceModalMode,
  ]);

  // Sync Theme with DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ecentral_theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navigateToTab = (tab: NavTabId) => {
    if (tab !== 'library') {
      setSelectedLesson(null);
    }
    setActiveTab(tab);
    window.location.hash = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-layout">
      {/* Ambient Lighting & Streaks */}
      <div className="ambient-glow-wrapper">
        <div className="ambient-orb-top-right" />
        <div className="ambient-orb-center" />
        <div className="ambient-streak" />
        <div className="ambient-flare-left" />
        <div className="ambient-flare-top-right" />
      </div>

      {/* Central Watermark Emblem (JIECEP Hexagonal Badge) */}
      <div className="center-watermark" aria-hidden="true">
        <img src="/LogoJIECEP.png" alt="JIECEP PUP Maragondon Campus Seal" />
      </div>

      {/* PC & Mobile Floating Navigation System */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'admin') {
            setIsAdminOpen(true);
            window.location.hash = 'admin';
            return;
          }
          navigateToTab(tab);
        }}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        onCloseDrawer={() => setIsDrawerOpen(false)}
      />

      {/* Main Content Flow wrapped in ErrorBoundary */}
      <main className="main-content">
        {/* Header Bar */}
        <Header
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenAdmin={() => {
            setIsAdminOpen(true);
            window.location.hash = 'admin';
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigateHome={() => navigateToTab('home')}
          siteName={siteSettings?.siteName}
          logoUrl={siteSettings?.logoUrl}
        />

        <ErrorBoundary
          fallbackTitle="This section encountered an unexpected issue"
          onReset={() => navigateToTab('home')}
        >
          {/* ==================== TAB ROUTING ==================== */}

          {/* 1. HOME TAB */}
          {activeTab === 'home' && (
            <div className="home-layout-wrapper">
              <Hero />
              <Announcements
                announcements={announcements}
                onSelectAnnouncement={(ann) => setSelectedAnnouncement(ann)}
              />
              <Features
                features={features}
                onSelectFeature={(feat) => setSelectedFeature(feat)}
              />
            </div>
          )}

          {/* 2. E-LIBRARY TAB (Inline Google Drive Preview — No Modal) */}
          {activeTab === 'library' && (
            <LibraryPage
              theme={theme}
              selectedLesson={selectedLesson}
              onSelectLesson={(lesson) => setSelectedLesson(lesson)}
              searchQuery={searchQuery}
              publishedFolders={libraryFolders}
            />
          )}

          {/* 3. TRANSPARENCE REPORT TAB */}
          {activeTab === 'transparence' && (
            <TransparencyPage
              theme={theme}
              onSelectReport={(report) => setSelectedReport(report)}
              searchQuery={searchQuery}
              reports={transparencyReports}
            />
          )}

          {/* 4. ECE-SHARE COMMUNITY TAB */}
          {activeTab === 'ece-share' && (
            <EceSharePage
              theme={theme}
              onSelectItem={(item) => setSelectedEceShareItem(item)}
              onOpenBorrowModal={() => setIsBorrowModalOpen(true)}
              borrowFormUrl={siteSettings?.borrowFormUrl}
              searchQuery={searchQuery}
              items={eceShareItems}
              dutyOfficer={dutyOfficer}
            />
          )}

          {/* 5. SAFE SPA-ECE TAB */}
          {activeTab === 'safe-spaece' && (
            <SafeSpacePage
              theme={theme}
              onOpenConcernModal={() => setSafeSpaceModalMode('concern')}
              onOpenAnonymousModal={() => setSafeSpaceModalMode('anonymous')}
              channels={safeChannels}
              vents={safeVents}
              discordUrl={siteSettings?.discordUrl}
              safeSpaceFormUrl={siteSettings?.safeSpaceFormUrl}
              nglUrl={siteSettings?.nglUrl}
              facebookUrl={siteSettings?.facebookUrl}
            />
          )}

          {/* 6. ABOUT US TAB */}
          {activeTab === 'about' && (
            <AboutPage
              theme={theme}
              onNavigateHome={() => navigateToTab('home')}
              orgInfo={orgInfo}
              officers={officers}
              contacts={
                siteSettings
                  ? {
                      email: siteSettings.email,
                      facebook: siteSettings.facebookName,
                      facebookUrl: siteSettings.facebookUrl,
                      instagram: siteSettings.instagramName,
                      instagramUrl: siteSettings.instagramUrl,
                    }
                  : undefined
              }
            />
          )}
        </ErrorBoundary>
      </main>

      {/* ==================== INTERACTIVE DETAIL MODALS ==================== */}

      {/* Transparency Report Modal */}
      <TransparencyReportModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
      />

      {/* ECE-Share Item & Borrow Requisition Modal */}
      <EceShareModal
        item={selectedEceShareItem}
        isOpenRequestForm={isBorrowModalOpen}
        borrowFormUrl={siteSettings?.borrowFormUrl}
        returnFormUrl={siteSettings?.returnFormUrl}
        dutyOfficer={dutyOfficer}
        onClose={() => {
          setSelectedEceShareItem(null);
          setIsBorrowModalOpen(false);
        }}
      />

      {/* Safe SpaECE Concern / Anonymous Venting Modal */}
      <SafeSpaceModal
        mode={safeSpaceModalMode}
        safeSpaceFormUrl={siteSettings?.safeSpaceFormUrl}
        nglUrl={siteSettings?.nglUrl}
        onClose={() => setSafeSpaceModalMode(null)}
      />

      {/* Announcements & Features Modal */}
      <SectionModal
        selectedAnnouncement={selectedAnnouncement}
        selectedFeature={selectedFeature}
        onClose={() => {
          setSelectedAnnouncement(null);
          setSelectedFeature(null);
        }}
        onOpenAdmin={() => {
          setIsAdminOpen(true);
          window.location.hash = 'admin';
        }}
      />

      {/* Universal Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        announcements={announcements}
        features={features}
        libraryFolders={libraryFolders}
        transparencyReports={transparencyReports}
        eceShareItems={eceShareItems}
        onSelectAnnouncement={(ann) => setSelectedAnnouncement(ann)}
        onSelectFeature={(feat) => setSelectedFeature(feat)}
        onSelectLesson={(lesson) => setSelectedLesson(lesson)}
        onSelectReport={(report) => setSelectedReport(report)}
        onSelectItem={(item) => setSelectedEceShareItem(item)}
        onNavigateTab={(tab) => navigateToTab(tab)}
      />

      {/* ==================== LAZY-LOADED ADMIN CMS PORTAL ==================== */}
      {isAdminOpen && (
        <ErrorBoundary
          fallbackTitle="Admin Portal encountered an error"
          onReset={() => setIsAdminOpen(false)}
        >
          <Suspense
            fallback={
              <div className="admin-portal-wrapper">
                <div className="admin-auth-overlay">
                  <div className="admin-auth-card glass-card" style={{ padding: '2.5rem 2rem' }}>
                    <h3 style={{ margin: '0 0 0.4rem' }}>Loading Officer Portal...</h3>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                      Preparing ECENTRAL Content Management System.
                    </p>
                  </div>
                </div>
              </div>
            }
          >
            <AdminPortal
              isOpen={isAdminOpen}
              onClose={() => {
                setIsAdminOpen(false);
                if (window.location.hash === '#admin') {
                  window.location.hash = activeTab;
                }
                void refreshAfterAdminUpdate();
              }}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onContentUpdated={refreshAfterAdminUpdate}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
};

export default App;
