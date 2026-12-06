import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../types/csc';
import { WorldClockDropdown } from './WorldClockDropdown';

export type AppSection =
  | 'home'
  | 'universities'
  | 'compare'
  | 'neet-predictor'
  | 'counsellors'
  | 'jr-sr-ship'
  | 'portals'
  | 'resources';

interface NavbarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  compareCount: number;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
  onBookCounselling: () => void;
}

export function Navbar({
  activeSection,
  onNavigate,
  compareCount,
  currentUser,
  onOpenAuth,
  onBookCounselling,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'universities', label: 'Universities' },
    { id: 'compare', label: compareCount > 0 ? `Compare (${compareCount})` : 'Compare' },
    { id: 'neet-predictor', label: 'NEET UG & PG' },
    { id: 'counsellors', label: 'Counsellors' },
    { id: 'jr-sr-ship', label: 'JR/SR ship' },
    { id: 'portals', label: currentUser ? `${currentUser.role.toUpperCase()} Portal` : 'Portals' },
  ];

  const handleNav = (id: AppSection) => {
    if (id === 'portals' && !currentUser) {
      onOpenAuth();
    } else {
      onNavigate(id);
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigate('home');
            setMobileOpen(false);
          }}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0F294A] whitespace-nowrap shrink-0 hover:text-teal-700 transition-colors cursor-pointer"
        >
          CSC <span className="underline decoration-2 underline-offset-4 decoration-teal-700">GlobalPath</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] xl:text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#0F294A] text-[#0F294A] font-semibold'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Country-Wise World Clock & Primary Action CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <WorldClockDropdown />

          <button
            type="button"
            onClick={onBookCounselling}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Counselling
          </button>

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`block w-full text-left px-3 py-2.5 text-sm rounded-md ${
                  isActive
                    ? 'bg-slate-100 text-[#0F294A] font-semibold'
                    : 'font-medium text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              onBookCounselling();
              setMobileOpen(false);
            }}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F294A] rounded-lg"
          >
            Book Counselling
          </button>
        </div>
      )}
    </header>
  );
}
