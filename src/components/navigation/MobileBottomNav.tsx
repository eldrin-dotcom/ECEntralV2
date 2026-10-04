import React, { useState, useEffect, useRef } from 'react';
import { Home, BookOpen, Share2, Heart, MoreHorizontal, FileText, Users } from 'lucide-react';
import { MOBILE_NAV_ITEMS, MOBILE_MORE_ITEMS } from '../../lib/constants';

interface MobileBottomNavProps {
  currentPath: string;
}

const iconMap: Record<string, React.FC<{ size?: number; className?: string }>> = {
  home: Home,
  library: BookOpen,
  share: Share2,
  heart: Heart,
  more: MoreHorizontal,
};

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ currentPath }) => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMoreOpen(false);
      }
    };
    if (isMoreOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMoreOpen]);

  // More item icons (not in MOBILE_MORE_ITEMS constant)
  const moreItemIcons: Record<string, React.FC<{ size?: number; className?: string }>> = {
    '/transparency': FileText,
    '/about': Users,
  };

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-50 transition-transform duration-[250ms] ease-out">
      <div className="w-full bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-2xl border-t border-slate-200/80 dark:border-white/5 shadow-[0_-8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_-8px_32px_rgba(0,0,0,0.4)] rounded-t-3xl px-4 pt-3 pb-[max(env(safe-area-inset-bottom),24px)] flex items-center justify-around">
        {MOBILE_NAV_ITEMS.filter(item => item.icon !== 'more').map((item) => {
          const isActive = item.href === '/'
            ? currentPath === '/'
            : currentPath.startsWith(item.href);
          const IconComponent = iconMap[item.icon] ?? Home;
          return (
            <a
              key={item.href}
              href={item.href}
              className="relative flex flex-col items-center justify-center gap-0.5 py-1 px-1 w-[4.2rem] rounded-2xl transition-all duration-[200ms] ease-out group"
            >
              {isActive && (
                <span className="absolute top-0 w-8 h-1 bg-gradient-to-r from-[#29C4F0] to-[#1E88E5] rounded-full shadow-[0_2px_8px_rgba(30,136,229,0.5)] -mt-1.5 animate-in fade-in zoom-in duration-[250ms]" />
              )}
              <IconComponent 
                size={22} 
                className={`transition-all duration-[250ms] ${isActive ? 'text-[#1E88E5] dark:text-[#29C4F0] scale-110' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`} 
              />
              <span className={`text-[10px] font-bold tracking-wide transition-colors duration-[250ms] ${isActive ? 'nav-active-indicator' : 'text-slate-600 dark:text-slate-400'}`}>
                {item.label}
              </span>
            </a>
          );
        })}

        {/* More Button */}
        <div className="relative flex flex-col items-center justify-center" ref={moreMenuRef}>
          <button
            type="button"
            onClick={() => setIsMoreOpen(!isMoreOpen)}
            className="relative flex flex-col items-center justify-center gap-0.5 py-1 px-1 w-[4.2rem] rounded-2xl transition-all duration-[200ms] ease-out group outline-none"
            aria-label="More navigation options"
            aria-expanded={isMoreOpen}
          >
            {isMoreOpen && (
              <span className="absolute top-0 w-8 h-1 bg-gradient-to-r from-[#29C4F0] to-[#1E88E5] rounded-full shadow-[0_2px_8px_rgba(30,136,229,0.5)] -mt-1.5 animate-in fade-in zoom-in duration-[250ms]" />
            )}
            <MoreHorizontal 
              size={22} 
              className={`transition-all duration-[250ms] ${isMoreOpen ? 'text-[#1E88E5] dark:text-[#29C4F0] scale-110' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`} 
            />
            <span className={`text-[10px] font-bold tracking-wide transition-colors duration-[250ms] ${isMoreOpen ? 'nav-active-indicator' : 'text-slate-600 dark:text-slate-400'}`}>
              More
            </span>
          </button>

          {/* More Popup Menu */}
          {isMoreOpen && (
            <div className="absolute bottom-[calc(100%+12px)] right-0 bg-white/95 dark:bg-[#131C31]/95 backdrop-blur-xl rounded-3xl shadow-[0_16px_48px_-12px_rgba(122,134,154,0.3)] dark:shadow-[0_16px_48px_-12px_rgba(0,0,0,0.5)] border border-slate-100/50 dark:border-white/5 p-2 min-w-[180px] animate-in slide-in-from-bottom-2 fade-in duration-[200ms] ease-out">
              <div className="flex flex-col space-y-1">
                {MOBILE_MORE_ITEMS.map((item) => {
                  const isActive = currentPath.startsWith(item.href);
                  const IconComponent = moreItemIcons[item.href] ?? FileText;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMoreOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-[14px] font-bold transition-all duration-[200ms] ${
                        isActive
                          ? 'bg-[#EEF3F8] dark:bg-white/10 text-[#1E88E5] dark:text-[#29C4F0]'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <IconComponent size={18} className={isActive ? 'text-[#1E88E5] dark:text-[#29C4F0]' : 'text-slate-500 dark:text-slate-400'} />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
