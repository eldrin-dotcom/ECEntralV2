import React from 'react';
import { Search, Sun, Moon, Shield } from 'lucide-react';
import type { ThemeMode } from '../types';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenAdmin: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onNavigateHome?: () => void;
  siteName?: string;
  logoUrl?: string;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenAdmin,
  searchQuery,
  onSearchChange,
  onNavigateHome,
  siteName = 'ECENTRAL',
  logoUrl,
}) => {
  const effectiveLogo =
    logoUrl && logoUrl.trim() && logoUrl !== '/LogoJIECEP.png'
      ? logoUrl.trim()
      : '/JIECEPGraduationCapLogo.png';

  return (
    <header className="site-header">
      {/* Brand / Logo */}
      <button
        type="button"
        className="brand-container"
        onClick={() => {
          onNavigateHome?.();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        aria-label={`${siteName} Home`}
      >
        <img
          src={effectiveLogo}
          alt={`${siteName} — JIECEP PUP Maragondon Campus`}
          className="brand-logo-img"
          width={80}
          height={44}
          decoding="async"
          fetchPriority="high"
        />
      </button>

      {/* Header Actions */}
      <div className="header-actions">
        {/* Search Pill (Desktop Input / Mobile Action Icon) */}
        <div
          className="search-bar"
          onClick={() => {
            if (window.innerWidth <= 768) {
              onOpenSearch();
            }
          }}
        >
          <input
            type="text"
            className="search-input"
            placeholder="Search resources, topics..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onOpenSearch();
            }}
          />
          <button
            type="button"
            className="search-icon-btn"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSearch();
            }}
            title="Search"
            aria-label="Search"
          >
            <Search size={20} />
          </button>
        </div>

        {/* Theme Toggle (Dark #041566 vs Light #1b88c5) - Hidden in desktop, accessible via admin */}
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light (#1b88c5)' : 'Dark (#041566)'} Mode`}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Admin Portal Gateway */}
        <button
          type="button"
          className="admin-badge-btn"
          onClick={onOpenAdmin}
          title="Admin Content Portal"
          aria-label="Admin Portal"
        >
          <Shield size={20} />
        </button>
      </div>
    </header>
  );
};
