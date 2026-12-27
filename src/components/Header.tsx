import { CloudSun, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { ActiveView, LanguageCode } from '../types/encyclopedia';
import { getUiStrings, pickText } from '../lib/i18n';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  lang: LanguageCode;
}

export function Header({ activeView, onNavigate, lang }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = getUiStrings(lang);

  const navItems: Array<{ view: ActiveView; label: string }> = [
    { view: 'landmarks', label: t.navLandmarks },
    { view: 'history', label: t.navHistory },
    { view: 'events', label: t.navEvents },
    { view: 'figures', label: t.navFigures },
    { view: 'neighborhoods', label: t.navNeighborhoods },
  ];

  const handleSelect = (view: ActiveView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#12372E] border-b border-[#1E4A3E] text-[#F5EFE4] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark matching Najdi oasis portal */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex flex-col items-start text-start whitespace-nowrap shrink-0 cursor-pointer group"
        >
          <span className="font-display text-xl sm:text-2xl font-bold leading-tight text-[#F5EFE4] group-hover:text-[#E7C686] transition-colors">
            {pickText(lang, 'الخبراء ورياض الخبراء', 'Al-Khabra & Riyad Al-Khabra')}
          </span>
          <span className="text-[10px] font-mono-tabular tracking-[0.2em] text-[#C89B54] uppercase leading-none">
            VISIT AL-KHABRA
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links with gold bottom bar */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleSelect(item.view)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#E7C686]'
                    : 'text-[#E9DFCD]/90 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  className={`absolute bottom-0 inset-x-0 h-0.5 bg-[#C89B54] transition-transform duration-200 origin-center ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Quick Weather icon + Gold primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('weather')}
            title={t.navWeatherCalendar}
            aria-label={t.navWeatherCalendar}
            className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-sm border transition-colors cursor-pointer ${
              activeView === 'weather' || activeView === 'calendar'
                ? 'border-[#C89B54] bg-[#C89B54]/20 text-[#E7C686]'
                : 'border-[#275A4B] text-[#E9DFCD] hover:border-[#C89B54] hover:text-[#E7C686]'
            }`}
          >
            <CloudSun className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleSelect('assistant')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-bold bg-[#C89B54] text-[#12372E] hover:bg-[#E7C686] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navAssistant}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#F5EFE4] hover:bg-[#19453A] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#1E4A3E] bg-[#0F2F27] px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => handleSelect(item.view)}
              className={`block w-full text-start px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeView === item.view
                  ? 'text-[#E7C686] bg-[#19453A]'
                  : 'text-[#E9DFCD] hover:bg-[#19453A]/60'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleSelect('weather')}
            className="block w-full text-start px-3 py-2.5 text-sm font-medium text-[#E9DFCD] hover:bg-[#19453A]/60 cursor-pointer"
          >
            {t.navWeatherCalendar}
          </button>
          <button
            type="button"
            onClick={() => handleSelect('calendar')}
            className="block w-full text-start px-3 py-2.5 text-sm font-medium text-[#E9DFCD] hover:bg-[#19453A]/60 cursor-pointer"
          >
            {t.calendarHeading}
          </button>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleSelect('assistant')}
              className="w-full py-2.5 px-4 text-sm font-bold bg-[#C89B54] text-[#12372E] cursor-pointer"
            >
              {t.navAssistant}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
