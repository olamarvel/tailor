import { useEffect, useState } from 'react';
import { seedInitialDataIfEmpty } from './core/seed';
import type { BodyForm } from './core/types';
import { AppShell, type NavTab } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GuidePage } from './pages/GuidePage';
import { MeasureMode } from './pages/MeasureMode';
import { ClientsPage } from './pages/ClientsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('guide');
  const [bodyForm, setBodyForm] = useState<BodyForm>('female');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const timer = setTimeout(() => {
      if (mounted) setReady(true);
    }, 1000);

    seedInitialDataIfEmpty()
      .catch((err) => console.error('Seed error:', err))
      .finally(() => {
        clearTimeout(timer);
        if (mounted) setReady(true);
      });

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] text-sm font-medium text-[#57534E]">
        Loading StitchGuide Atelier...
      </div>
    );
  }

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
      <ErrorBoundary key={activeTab}>
        {activeTab === 'guide' && (
          <GuidePage bodyForm={bodyForm} onBodyFormChange={setBodyForm} />
        )}
        {activeTab === 'measure' && (
          <MeasureMode
            activeSessionId={activeSessionId}
            onSelectSession={setActiveSessionId}
            bodyForm={bodyForm}
            onBodyFormChange={setBodyForm}
          />
        )}
        {activeTab === 'clients' && (
          <ClientsPage
            onOpenMeasureSession={(sessionId) => {
              setActiveSessionId(sessionId);
              setActiveTab('measure');
            }}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsPage bodyForm={bodyForm} onBodyFormChange={setBodyForm} />
        )}
      </ErrorBoundary>
    </AppShell>
  );
}

export default App;
