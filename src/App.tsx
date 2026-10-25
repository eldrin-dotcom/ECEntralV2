import React, { useState, useEffect } from 'react';
import type { ThemeMode, NavTabId, Announcement, FeatureItem } from './types';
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

export const App: React.FC = () => {
  // Theme State: 'dark' (#041566) or 'light' (#1b88c5)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('ecentral_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  // Navigation State
  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Admin Modal State
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Content Selection for Modal View
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<FeatureItem | null>(null);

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
          setActiveTab(tab);
          if (tab === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        onCloseDrawer={() => setIsDrawerOpen(false)}
      />

      {/* Main Content Area */}
      <main className="main-content">
        {/* Header Bar */}
        <Header
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenAdmin={() => setIsAdminOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigateHome={() => {
            setActiveTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {activeTab === 'about' ? (
          <AboutPage
            theme={theme}
            onNavigateHome={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            {/* Hero Headline */}
            <Hero />

            {/* Announcements Module */}
            <Announcements
              announcements={announcements}
              onSelectAnnouncement={(ann) => setSelectedAnnouncement(ann)}
            />

            {/* Features Module */}
            <Features
              features={features}
              onSelectFeature={(feat) => setSelectedFeature(feat)}
            />
          </>
        )}
      </main>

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

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        announcements={announcements}
        features={features}
        onSelectAnnouncement={(ann) => setSelectedAnnouncement(ann)}
        onSelectFeature={(feat) => setSelectedFeature(feat)}
      />

      {/* Interactive Section / Detail Modal for Navigation Tabs */}
      <SectionModal
        activeSection={activeTab}
        selectedAnnouncement={selectedAnnouncement}
        selectedFeature={selectedFeature}
        onClose={() => {
          setActiveTab('home');
          setSelectedAnnouncement(null);
          setSelectedFeature(null);
        }}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />
    </div>
  );
};

export default App;
