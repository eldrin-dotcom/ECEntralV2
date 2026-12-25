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
  PanelLeftClose,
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
  const mobileSheetRef = useRef<HTMLDivElement>(null);
  const mobileDockRef = useRef<HTMLElement>(null);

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
      // On mobile/tablet, .mobile-drawer-backdrop handles outside clicks cleanly;
      // running a document mousedown handler here would unmount the bottom sheet
      // before button onClick events (e.g., Officer Portal) can fire.
      if (isMobile) return;
      const target = e.target as Node;
      if (
        isDrawerOpen &&
        drawerRef.current &&
        !drawerRef.current.contains(target) &&
        !mobileSheetRef.current?.contains(target) &&
        !mobileDockRef.current?.contains(target)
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
  }, [isDrawerOpen, isMobile, onCloseDrawer]);

  const navItems = [
    { id: 'home' as NavTabId, label: 'Home', icon: Home },
    { id: 'library' as NavTabId, label: 'E-Library', icon: BookOpen },
    { id: 'transparence' as NavTabId, label: 'TransparEnCE', icon: Eye },
    { id: 'ece-share' as NavTabId, label: 'ECE-Share', icon: Users },
    { id: 'safe-spaece' as NavTabId, label: 'Safe SpaECE', icon: HeartHandshake },
    { id: 'about' as NavTabId, label: 'About Us', icon: Info },
  ];

  return (
    <>
      {/* Subtle Desktop Backdrop when expanded sidebar is open */}
      {!isMobile && isDrawerOpen && (
        <div
          className="pc-drawer-backdrop"
          onClick={onCloseDrawer}
          aria-hidden="true"
        />
      )}

      {/* ======================================================================
          PC NAVIGATION: Single Morphing Capsule Rail -> Unified Glass Sidebar
          ====================================================================== */}
      <nav className="pc-nav-wrapper" ref={drawerRef} aria-label="Main Navigation">
        {/* Collapsed Vertical Capsule Dock */}
        <div
          className={`pc-capsule-dock ${isDrawerOpen ? 'is-hidden' : ''}`}
          aria-hidden={isDrawerOpen}
        >
          <button
            type="button"
            className="dock-icon-btn dock-menu-toggle"
            onClick={onToggleDrawer}
            data-tooltip="Expand Menu"
            aria-label="Expand Menu"
            aria-expanded={isDrawerOpen}
            tabIndex={isDrawerOpen ? -1 : 0}
          >
            <Menu size={21} strokeWidth={1.9} />
          </button>

          <div className="dock-divider" aria-hidden="true" />

          <div className="dock-nav-group">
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
                  tabIndex={isDrawerOpen ? -1 : 0}
                >
                  <IconComp size={20} strokeWidth={1.85} />
                </button>
              );
            })}
          </div>

          <div className="dock-footer">
            <div className="dock-divider" aria-hidden="true" />
            <button
              type="button"
              className="dock-icon-btn dock-portal-btn"
              onClick={() => {
                onSelectTab('admin');
                onCloseDrawer();
              }}
              data-tooltip="Officer Portal"
              aria-label="Officer Portal"
              tabIndex={isDrawerOpen ? -1 : 0}
            >
              <Shield size={20} strokeWidth={1.85} />
            </button>
          </div>
        </div>

        {/* Expanded Unified Glass Sidebar (Replaces Dock at left: 0 — zero duplicate icons) */}
        <div
          className={`pc-nav-drawer ${isDrawerOpen ? 'open' : ''}`}
          aria-hidden={!isDrawerOpen}
        >
          {/* Zone 1: Clean Drawer Header */}
          <div className="drawer-header">
            <div className="drawer-header-text">
              <span className="drawer-eyebrow">NAVIGATION</span>
              <span className="drawer-brand-sub">JIECEP PUP-MC</span>
            </div>
            <button
              type="button"
              className="drawer-collapse-btn"
              onClick={onCloseDrawer}
              title="Collapse Menu"
              aria-label="Collapse Menu"
              tabIndex={isDrawerOpen ? 0 : -1}
            >
              <PanelLeftClose size={18} strokeWidth={1.9} />
            </button>
          </div>

          {/* Zone 2: Primary Single-Line Navigation Items */}
          <div className="drawer-nav-list">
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
                  aria-current={isActive ? 'page' : undefined}
                  tabIndex={isDrawerOpen ? 0 : -1}
                >
                  <span className="drawer-item-icon">
                    <IconComp size={20} strokeWidth={isActive ? 2.1 : 1.85} />
                  </span>
                  <span className="drawer-label">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Zone 3: Pinned Footer with Straight Divider */}
          <div className="drawer-footer">
            <button
              type="button"
              className="drawer-portal-btn"
              onClick={() => {
                onSelectTab('admin');
                onCloseDrawer();
              }}
              tabIndex={isDrawerOpen ? 0 : -1}
            >
              <span className="drawer-item-icon portal">
                <Shield size={19} strokeWidth={1.9} />
              </span>
              <span className="drawer-portal-label">Officer Portal</span>
              <span className="drawer-admin-badge">CMS</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ======================================================================
          MOBILE NAVIGATION: Floating Bottom Capsule Dock
          ====================================================================== */}
      <nav className="mobile-nav-dock" ref={mobileDockRef} aria-label="Mobile Navigation">
        <button
          type="button"
          className={`mobile-dock-btn ${isDrawerOpen ? 'active' : ''}`}
          onClick={onToggleDrawer}
          title="All Navigation Tabs"
          aria-label="Toggle All Sections"
          aria-expanded={isDrawerOpen}
        >
          <Menu size={20} strokeWidth={2} />
        </button>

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
              aria-current={isActive ? 'page' : undefined}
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
            ref={mobileSheetRef}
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
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <div className="mobile-sheet-icon">
                      <IconComp size={21} strokeWidth={1.9} />
                    </div>
                    <span className="mobile-sheet-label">{item.label}</span>
                    {isActive && <div className="mobile-sheet-active-pill" />}
                  </button>
                );
              })}

              <div className="mobile-sheet-divider" aria-hidden="true" />

              <button
                type="button"
                className="mobile-sheet-item mobile-portal-item"
                onClick={() => {
                  onSelectTab('admin');
                  onCloseDrawer();
                }}
              >
                <div className="mobile-sheet-icon portal">
                  <Shield size={21} strokeWidth={1.9} />
                </div>
                <span className="mobile-sheet-label">Officer Portal</span>
                <span className="drawer-admin-badge">CMS</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
