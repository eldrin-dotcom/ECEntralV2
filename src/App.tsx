import React, { useState, useEffect } from 'react';
import type {
  ThemeMode,
  NavTabId,
  Announcement,
  FeatureItem,
  LessonItem,
  TransparencyReportItem,
  EceShareItem,
} from './types';
import { INITIAL_ANNOUNCEMENTS, INITIAL_FEATURES } from './data/mockData';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Announcements } from './components/Announcements';
import { Features } from './components/Features';
import { Navbar } from './components/Navbar';
import { AdminModal } from './components/AdminModal';
import { SearchModal } from './components/SearchModal';
import { SectionModal } from './components/SectionModal';
import { AboutPage } from './components/AboutPage';
import { LibraryPage } from './components/LibraryPage';
import { TransparencyPage } from './components/TransparencyPage';
import { EceSharePage } from './components/EceSharePage';
import { SafeSpacePage } from './components/SafeSpacePage';
import { LessonModal } from './components/LessonModal';
import { TransparencyReportModal } from './components/TransparencyReportModal';
import { EceShareModal } from './components/EceShareModal';
import { SafeSpaceModal } from './components/SafeSpaceModal';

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
      const validTabs: NavTabId[] = ['home', 'library', 'transparence', 'ece-share', 'safe-spaece', 'about'];
      if (validTabs.includes(hash)) return hash;
    }
    return 'home';
  };

  const [activeTab, setActiveTab] = useState<NavTabId>(getInitialTab);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as NavTabId;
      const validTabs: NavTabId[] = ['home', 'library', 'transparence', 'ece-share', 'safe-spaece', 'about'];
      if (validTabs.includes(hash)) {
        setActiveTab(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Admin Modal State
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Item Modals State
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<FeatureItem | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<LessonItem | null>(null);
  const [selectedReport, setSelectedReport] = useState<TransparencyReportItem | null>(null);
  const [selectedEceShareItem, setSelectedEceShareItem] = useState<EceShareItem | null>(null);
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
  const [safeSpaceModalMode, setSafeSpaceModalMode] = useState<'concern' | 'anonymous' | null>(null);

  // Live Announcements & Features (synced with localStorage)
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

  // Sync Theme with DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ecentral_theme', theme);
  }, [theme]);

  // Persist Announcements
  const handleSaveAnnouncements = (updated: Announcement[]) => {
    setAnnouncements(updated);
    localStorage.setItem('ecentral_announcements', JSON.stringify(updated));
  };

  // Persist Features
  const handleSaveFeatures = (updated: FeatureItem[]) => {
    setFeatures(updated);
    localStorage.setItem('ecentral_features', JSON.stringify(updated));
  };

  // Reset to default seed
  const handleResetDefaults = () => {
    if (confirm('Reset all announcements and features to original defaults?')) {
      setAnnouncements(INITIAL_ANNOUNCEMENTS);
      setFeatures(INITIAL_FEATURES);
      localStorage.removeItem('ecentral_announcements');
      localStorage.removeItem('ecentral_features');
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navigateToTab = (tab: NavTabId) => {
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
        <img src="/LogoJIECEP.png" alt="JIECEP PUP Manila Campus Seal" />
      </div>

      {/* PC & Mobile Floating Navigation System */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          navigateToTab(tab);
        }}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        onCloseDrawer={() => setIsDrawerOpen(false)}
      />

      {/* Main Content Flow */}
      <main className="main-content">
        {/* Header Bar */}
        <Header
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenAdmin={() => setIsAdminOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigateHome={() => navigateToTab('home')}
        />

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

        {/* 2. E-LIBRARY TAB */}
        {activeTab === 'library' && (
          <LibraryPage
            theme={theme}
            onSelectLesson={(lesson) => setSelectedLesson(lesson)}
            searchQuery={searchQuery}
          />
        )}

        {/* 3. TRANSPARENCE REPORT TAB */}
        {activeTab === 'transparence' && (
          <TransparencyPage
            theme={theme}
            onSelectReport={(report) => setSelectedReport(report)}
            searchQuery={searchQuery}
          />
        )}

        {/* 4. ECE-SHARE COMMUNITY TAB */}
        {activeTab === 'ece-share' && (
          <EceSharePage
            theme={theme}
            onSelectItem={(item) => setSelectedEceShareItem(item)}
            onOpenBorrowModal={() => setIsBorrowModalOpen(true)}
            searchQuery={searchQuery}
          />
        )}

        {/* 5. SAFE SPA-ECE TAB */}
        {activeTab === 'safe-spaece' && (
          <SafeSpacePage
            theme={theme}
            onOpenConcernModal={() => setSafeSpaceModalMode('concern')}
            onOpenAnonymousModal={() => setSafeSpaceModalMode('anonymous')}
          />
        )}

        {/* 6. ABOUT US TAB */}
        {activeTab === 'about' && (
          <AboutPage
            theme={theme}
            onNavigateHome={() => navigateToTab('home')}
          />
        )}
      </main>

      {/* ==================== INTERACTIVE DETAIL MODALS ==================== */}

      {/* Lesson Detail Modal */}
      <LessonModal
        lesson={selectedLesson}
        onClose={() => setSelectedLesson(null)}
      />

      {/* Transparency Report Modal */}
      <TransparencyReportModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
      />

      {/* ECE-Share Item & Borrow Requisition Modal */}
      <EceShareModal
        item={selectedEceShareItem}
        isOpenRequestForm={isBorrowModalOpen}
        onClose={() => {
          setSelectedEceShareItem(null);
          setIsBorrowModalOpen(false);
        }}
      />

      {/* Safe SpaECE Concern / Anonymous Venting Modal */}
      <SafeSpaceModal
        mode={safeSpaceModalMode}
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
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Universal Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        announcements={announcements}
        features={features}
        onSelectAnnouncement={(ann) => setSelectedAnnouncement(ann)}
        onSelectFeature={(feat) => setSelectedFeature(feat)}
        onSelectLesson={(lesson) => setSelectedLesson(lesson)}
        onSelectReport={(report) => setSelectedReport(report)}
        onSelectItem={(item) => setSelectedEceShareItem(item)}
        onNavigateTab={(tab) => navigateToTab(tab)}
      />

      {/* Admin Content Management Modal */}
      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        announcements={announcements}
        features={features}
        onSaveAnnouncements={handleSaveAnnouncements}
        onSaveFeatures={handleSaveFeatures}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
};

export default App;
