import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  X,
  Home,
  BookOpen,
  Eye,
  Users,
  HeartHandshake,
  Info,
  Shield,
} from 'lucide-react';
import type { NavTabId } from '../types';

interface NavbarProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  isDrawerOpen: boolean;
  onToggleDrawer: () => void;
  onCloseDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  isDrawerOpen,
  onToggleDrawer,
  onCloseDrawer,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  // Responsive screen detection
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 1024
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        isDrawerOpen &&
        drawerRef.current &&
        !drawerRef.current.contains(e.target as Node)
      ) {
        onCloseDrawer();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        onCloseDrawer();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, onCloseDrawer]);

  const navItems = [
    { id: 'home' as NavTabId, label: 'Home', icon: Home },
    { id: 'library' as NavTabId, label: 'Library', icon: BookOpen },
    { id: 'transparence' as NavTabId, label: 'TransparEnCE Report', icon: Eye },
    { id: 'ece-share' as NavTabId, label: 'ECE-Share', icon: Users },
    { id: 'safe-spaece' as NavTabId, label: 'Safe SpaECE', icon: HeartHandshake },
    { id: 'about' as NavTabId, label: 'About Us', icon: Info },
  ];

  return (
    <>
      {/* ======================================================================
          PC NAVIGATION: Left Vertical Capsule Dock & Slideout Drawer
          ====================================================================== */}
      <nav className="pc-nav-wrapper" ref={drawerRef} aria-label="Main Navigation">
        {/* Vertical Capsule Dock (Mockup 1.png) */}
        <div className="pc-capsule-dock">
          {/* Hamburger Menu Toggle Icon */}
          <button
            type="button"
            className="dock-icon-btn"
            onClick={onToggleDrawer}
            data-tooltip={isDrawerOpen ? 'Close Menu' : 'Expand Menu'}
            aria-label={isDrawerOpen ? 'Close Menu' : 'Expand Menu'}
            aria-expanded={isDrawerOpen}
          >
            <Menu size={24} strokeWidth={2} />
          </button>

          {/* Core Tab Icons */}
          {navItems.map((item) => {
            const IconComp = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`dock-icon-btn ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseDrawer();
                }}
                data-tooltip={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <IconComp size={24} strokeWidth={2} />
              </button>
            );
          })}
        </div>

        {/* Slide-out Menu Drawer (Mockup 2.png) */}
        <div className={`pc-nav-drawer ${isDrawerOpen ? 'open' : ''}`}>
          {/* Menu Header Item */}
          <button
            type="button"
            className="drawer-item"
            onClick={onCloseDrawer}
          >
            <Menu size={26} strokeWidth={2} />
            <span className="drawer-label">Menu</span>
          </button>

          {/* Labeled Menu Items */}
          {navItems.map((item) => {
            const IconComp = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`drawer-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseDrawer();
                }}
              >
                <IconComp size={26} strokeWidth={2} />
                <span className="drawer-label">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            className="drawer-item"
            style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '0.85rem' }}
            onClick={() => {
              onSelectTab('admin');
              onCloseDrawer();
            }}
          >
            <Shield size={26} strokeWidth={2} style={{ color: 'var(--accent, #4FC3F7)' }} />
            <span className="drawer-label" style={{ color: 'var(--text-engineers)' }}>Officer Portal</span>
          </button>
        </div>
      </nav>

      {/* ======================================================================
          MOBILE NAVIGATION: Floating Bottom Capsule Dock (7 items matching mockup)
          ====================================================================== */}
      <nav className="mobile-nav-dock" aria-label="Mobile Navigation">
        {/* Mobile Menu Toggle Button (First slot matching mockup) */}
        <button
          type="button"
          className={`mobile-dock-btn ${isDrawerOpen ? 'active' : ''}`}
          onClick={onToggleDrawer}
          title="All Navigation Tabs"
          aria-label="Toggle All Sections"
        >
          <Menu size={20} strokeWidth={2} />
        </button>

        {/* All Navigation Tabs: Home, Library, TransparEnCE, ECE-Share, Safe SpaECE, About Us */}
        {navItems.map((item) => {
          const IconComp = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-dock-btn ${isActive ? 'active' : ''}`}
              onClick={() => {
                onSelectTab(item.id);
                onCloseDrawer();
              }}
              title={item.label}
              aria-label={item.label}
            >
              <IconComp size={20} strokeWidth={2} />
            </button>
          );
        })}
      </nav>

      {/* ======================================================================
          MOBILE BOTTOM SHEET DRAWER (Sliding Up from Bottom)
          ====================================================================== */}
      {isMobile && isDrawerOpen && (
        <div className="mobile-drawer-backdrop" onClick={onCloseDrawer}>
          <div
            className="mobile-bottom-sheet"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
          >
            <div className="mobile-sheet-header">
              <div className="mobile-sheet-handle" />
              <div className="mobile-sheet-title-row">
                <span className="mobile-sheet-title">Navigation Menu</span>
                <button
                  type="button"
                  className="mobile-sheet-close-btn"
                  onClick={onCloseDrawer}
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="mobile-sheet-items">
              {navItems.map((item) => {
                const IconComp = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`mobile-sheet-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      onSelectTab(item.id);
                      onCloseDrawer();
                    }}
                  >
                    <div className="mobile-sheet-icon">
                      <IconComp size={22} strokeWidth={2} />
                    </div>
                    <span className="mobile-sheet-label">{item.label}</span>
                    {isActive && <div className="mobile-sheet-active-pill" />}
                  </button>
                );
              })}

              <button
                type="button"
                className="mobile-sheet-item"
                style={{ marginTop: '0.5rem', borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}
                onClick={() => {
                  onSelectTab('admin');
                  onCloseDrawer();
                }}
              >
                <div className="mobile-sheet-icon">
                  <Shield size={22} strokeWidth={2} style={{ color: '#4FC3F7' }} />
                </div>
                <span className="mobile-sheet-label" style={{ color: 'var(--text-engineers)' }}>
                  Officer Admin Portal
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
