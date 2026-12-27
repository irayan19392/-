import { Globe, Moon, Sun } from 'lucide-react';
import type { ActiveView, LanguageCode } from '../types/encyclopedia';
import { getUiStrings, LANGUAGES, pickText } from '../lib/i18n';

interface FooterProps {
  lang: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (view: ActiveView) => void;
}

export function Footer({
  lang,
  onLanguageChange,
  theme,
  onToggleTheme,
  onNavigate,
}: FooterProps) {
  const t = getUiStrings(lang);

  const links: Array<{ view: ActiveView; label: string }> = [
    { view: 'landmarks', label: t.navLandmarks },
    { view: 'history', label: t.navHistory },
    { view: 'events', label: t.navEvents },
    { view: 'figures', label: t.navFigures },
    { view: 'neighborhoods', label: t.navNeighborhoods },
    { view: 'weather', label: t.weatherHeading },
    { view: 'calendar', label: t.calendarHeading },
    { view: 'assistant', label: t.navAssistant },
  ];

  return (
    <footer className="mt-20 bg-[#12372E] border-t-2 border-[#C89B54] text-[#E9DFCD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-2xl font-bold text-[#F5EFE4]">
              {pickText(lang, 'الخبراء ورياض الخبراء', 'Al-Khabra & Riyad Al-Khabra')}
            </p>
            <p className="text-[11px] font-mono-tabular tracking-[0.2em] text-[#C89B54] uppercase">
              VISIT AL-KHABRA · AL-QASSIM
            </p>
            <p className="text-sm leading-relaxed text-[#E9DFCD]/80 max-w-md pt-1">
              {t.copyright}
            </p>
          </div>

          {/* Section Links */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B54]">
              {t.exploreSections}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {links.map((item) => (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  className="text-start text-sm text-[#E9DFCD]/85 hover:text-[#E7C686] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Preferences */}
          <div className="md:col-span-3 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B54]">
              {pickText(lang, 'التفضيلات', 'Preferences')}
            </p>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#C89B54] shrink-0" />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="flex-1 px-3 py-2 text-xs border border-[#275A4B] bg-[#0D211B] text-[#F5EFE4] focus:outline-none focus:border-[#C89B54]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium border border-[#275A4B] text-[#F5EFE4] hover:border-[#C89B54] hover:text-[#E7C686] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? t.lightMode : t.darkMode}</span>
            </button>
          </div>
        </div>

        {/* Student & Supervisor Attribution Box */}
        <div className="border border-[#C89B54]/60 bg-[#0D211B] px-6 py-5 text-center space-y-2">
          <p className="font-display text-base sm:text-lg font-semibold text-[#F5EFE4] leading-relaxed">
            عمل الطلاب : <span className="text-[#E7C686]">ريان الحربي - زياد الحربي - محمد السحيباني</span>
          </p>
          <p className="text-sm sm:text-base font-medium text-[#E9DFCD]">
            اشراف الاستاذ : <span className="text-[#C89B54] font-semibold">دخيل الله الحربي</span>
          </p>
        </div>

        {/* Clean public copyright line — ZERO admin links visible to visitors */}
        <div className="pt-6 border-t border-[#1E4A3E] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E9DFCD]/70">
          <p className="font-mono-tabular">
            © {new Date().getFullYear()} {pickText(lang, 'الخبراء ورياض الخبراء', 'Al-Khabra & Riyad Al-Khabra')} · Al-Qassim, Saudi Arabia
          </p>
        </div>
      </div>
    </footer>
  );
}
