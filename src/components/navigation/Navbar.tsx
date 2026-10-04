import React from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../../lib/constants';
import { ThemeToggle } from '../ui/ThemeToggle';

export interface NavbarProps {
  currentPath: string;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath }) => {
  // Extract a readable title for mobile based on path
  const getPageTitle = (path: string) => {
    if (path === '/') return 'Home';
    const activeItem = NAV_ITEMS.find((item: any) => path.startsWith(item.href) && item.href !== '/');
    if (activeItem) return activeItem.label;
    // fallback
    const parts = path.split('/').filter(Boolean);
    if (parts.length > 0) return parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    return 'ECEntral';
  };

  const pageTitle = getPageTitle(currentPath);

  return (
    <>
      {/* Mobile Header (Hidden on Desktop) */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-xl border-b border-slate-100/50 dark:border-white/5 h-14 flex items-center px-4 justify-between transition-all duration-[250ms]">
        <div className="flex items-center gap-2">
          {pageTitle === 'Home' ? (
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              <span className="nav-active-indicator">ECE</span>ntral
            </span>
          ) : (
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">{pageTitle}</h1>
          )}
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </header>

      {/* Desktop Header (Hidden on Mobile) */}
      <nav className="hidden md:flex fixed top-4 inset-x-0 z-40 justify-center pointer-events-none px-4 transition-all duration-[250ms]">
        <div className="pointer-events-auto bg-white/80 dark:bg-[#0B1120]/80 backdrop-blur-xl border border-white/60 dark:border-white/10 shadow-[0_8px_32px_-8px_rgba(31,42,68,0.12)] dark:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.5)] rounded-full h-16 w-full max-w-[1000px] flex items-center justify-between px-6">
          
          {/* Brand */}
          <a href="/" className="flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29C4F0] rounded-md transition-transform hover:scale-105 active:scale-95">
            <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              <span className="nav-active-indicator">ECE</span>ntral
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="flex items-center gap-1 bg-slate-100/50 dark:bg-white/5 p-1 rounded-full border border-slate-200/50 dark:border-white/5">
            {NAV_ITEMS.map((item: any) => {
              const isActive = item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`relative px-5 py-2 rounded-full text-[14px] font-semibold transition-all duration-[250ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29C4F0] ${
                    isActive 
                      ? 'text-white shadow-[0_4px_16px_-4px_rgba(30,136,229,0.5)]' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/10'
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-0 bg-gradient-to-r from-[#29C4F0] to-[#1E88E5] rounded-full -z-10 animate-in fade-in zoom-in duration-[250ms]" />
                  )}
                  {item.label}
                </a>
              );
            })}
          </div>

          {/* Desktop Right Actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <a href="/login" className="text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors px-3 py-2">
              Admin
            </a>
          </div>
        </div>
      </nav>
    </>
  );
};
