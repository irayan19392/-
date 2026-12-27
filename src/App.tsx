import { APIProvider } from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminPinModal } from './components/AdminPinModal';
import { AssistantView } from './components/AssistantView';
import { CalendarView } from './components/CalendarView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EventsView } from './components/EventsView';
import { FiguresView } from './components/FiguresView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { LandmarksView } from './components/LandmarksView';
import { NeighborhoodsView } from './components/NeighborhoodsView';
import { WeatherAndConverterView } from './components/WeatherAndConverterView';
import {
  INITIAL_DATA,
  loadEncyclopediaData,
  type EncyclopediaData,
} from './lib/encyclopediaService';
import { testFirestoreConnection } from './lib/firebase';
import { isRtlLanguage } from './lib/i18n';
import type { ActiveView, LanguageCode } from './types/encyclopedia';

const PUBLIC_VIEWS: ActiveView[] = [
  'home',
  'history',
  'neighborhoods',
  'landmarks',
  'events',
  'figures',
  'weather',
  'assistant',
  'calendar',
];

function parseHashView(): ActiveView {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (PUBLIC_VIEWS.includes(hash as ActiveView)) {
    return hash as ActiveView;
  }
  return 'home';
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() => parseHashView());
  const [lang, setLang] = useState<LanguageCode>(() => {
    const saved = window.localStorage.getItem('rk_lang') as LanguageCode | null;
    if (saved && ['ar', 'en', 'fr', 'ur', 'tr', 'id'].includes(saved)) return saved;
    return 'ar';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = window.localStorage.getItem('rk_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [data, setData] = useState<EncyclopediaData>(INITIAL_DATA);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>(null);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  const isRtl = isRtlLanguage(lang);
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  const refreshData = useCallback(async () => {
    const loaded = await loadEncyclopediaData();
    setData(loaded);
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void refreshData();
  }, [refreshData]);

  // Global hidden admin shortcut: Ctrl + Shift + X (works on both Arabic & English keyboards)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isX = e.code === 'KeyX' || e.key.toLowerCase() === 'x';
      if (e.ctrlKey && e.shiftKey && isX) {
        e.preventDefault();
        setPinModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveView(parseHashView());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    window.localStorage.setItem('rk_lang', lang);
  }, [lang, isRtl]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('rk_theme', theme);
  }, [theme]);

  const handleNavigate = (view: ActiveView) => {
    if (view === 'admin' && !adminUnlocked) {
      return;
    }
    setActiveView(view);
    if (view !== 'landmarks') {
      setSelectedLandmarkId(null);
    }
    if (view !== 'admin') {
      const nextHash = view === 'home' ? '#/' : `#/${view}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLandmark = (id: string) => {
    setSelectedLandmarkId(id);
    setActiveView('landmarks');
    if (window.location.hash !== '#/landmarks') {
      window.location.hash = '#/landmarks';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <APIProvider
        apiKey={mapsApiKey}
        libraries={['marker', 'places']}
        language={isRtl ? 'ar' : 'en'}
        region="SA"
      >
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="min-h-screen flex flex-col bg-[#F5EFE4] dark:bg-[#0B1E18] text-[#172B25] dark:text-[#F5EFE4] transition-colors"
        >
          {quotaExceeded && (
            <div
              dir="ltr"
              className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
            >
              <span>
                Google Maps Platform quota reached. If you are the app owner, visit{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-amber-950 hover:text-amber-800"
                >
                  maps developer site
                </a>{' '}
                for instructions to update your account.
              </span>
            </div>
          )}

          <Header activeView={activeView} onNavigate={handleNavigate} lang={lang} />

          <main className="flex-1">
            {activeView === 'home' && (
              <HomeView
                landmarks={data.landmarks}
                neighborhoods={data.neighborhoods}
                events={data.events}
                photos={data.photos}
                lang={lang}
                onNavigate={handleNavigate}
                onOpenLandmark={handleOpenLandmark}
              />
            )}
            {activeView === 'history' && (
              <HistoryView entries={data.historyEntries} lang={lang} />
            )}
            {activeView === 'figures' && (
              <FiguresView figures={data.figures} lang={lang} />
            )}
            {activeView === 'neighborhoods' && (
              <NeighborhoodsView neighborhoods={data.neighborhoods} lang={lang} />
            )}
            {activeView === 'landmarks' && (
              <LandmarksView
                landmarks={data.landmarks}
                lang={lang}
                initialLandmarkId={selectedLandmarkId}
                onClearInitialLandmark={() => setSelectedLandmarkId(null)}
              />
            )}
            {activeView === 'events' && (
              <EventsView events={data.events} lang={lang} />
            )}
            {activeView === 'weather' && (
              <WeatherAndConverterView lang={lang} onNavigate={handleNavigate} />
            )}
            {activeView === 'calendar' && (
              <CalendarView occasions={data.occasions} lang={lang} onNavigate={handleNavigate} />
            )}
            {activeView === 'assistant' && (
              <AssistantView
                landmarks={data.landmarks}
                neighborhoods={data.neighborhoods}
                events={data.events}
                historyEntries={data.historyEntries}
                lang={lang}
              />
            )}
            {activeView === 'admin' && adminUnlocked && (
              <AdminDashboard
                data={data}
                lang={lang}
                onRefresh={refreshData}
                onLockAndExit={() => setAdminUnlocked(false)}
                onNavigate={handleNavigate}
              />
            )}
          </main>

          <Footer
            lang={lang}
            onLanguageChange={setLang}
            theme={theme}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            onNavigate={handleNavigate}
          />

          <AdminPinModal
            open={pinModalOpen}
            onClose={() => setPinModalOpen(false)}
            onUnlock={() => {
              setPinModalOpen(false);
              setAdminUnlocked(true);
              setActiveView('admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      </APIProvider>
    </ErrorBoundary>
  );
}
