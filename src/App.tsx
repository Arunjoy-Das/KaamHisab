import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KaamHisaabProvider, useKaamHisaab } from '@/context/KaamHisaabContext';
import {
  createLocalStorageAdapter,
  createSupabaseStorageAdapter,
  isSupabaseConfigured,
  SupabaseStorageAdapter,
} from '@/lib/storage';
import { AppShell, type AppTab } from '@/components/layout/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { PaymentLedgerPage } from '@/pages/PaymentLedgerPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { ReportsPage } from '@/pages/ReportsPage';
import { VoiceAssistantPage } from '@/pages/VoiceAssistantPage';
import { WorkHistoryPage } from '@/pages/WorkHistoryPage';
import { WorkRecordsPage } from '@/pages/WorkRecordsPage';
import { LandingPage } from '@/pages/LandingPage';
import { AuthPage } from '@/pages/AuthPage';
import {
  getSavedLanguage,
  saveLanguagePreference,
} from '@/lib/i18n/languageStorage';
import type { AppEntryMode, LanguageCode } from '@/types/kaamhisaab';

// ─── Inner Router (rendered only when app is in "app" mode) ───────────────────

function AppRouter({ onLogout, onExitDemo }: { onLogout?: () => void; onExitDemo?: () => void }) {
  const { isLoading, t } = useKaamHisaab();
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={onLogout}
      onExitDemo={onExitDemo}
    >
      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#E6DDD0] bg-white p-8 text-base font-semibold text-[#14452F]"
        >
          {t.common.loading}
        </div>
      ) : (
        <>
          {activeTab === 'dashboard' && (
            <DashboardPage onNavigate={setActiveTab} />
          )}
          {activeTab === 'voice' && (
            <VoiceAssistantPage onNavigate={setActiveTab} />
          )}
          {activeTab === 'work' && <WorkRecordsPage />}
          {activeTab === 'ledger' && <PaymentLedgerPage />}
          {activeTab === 'reports' && <ReportsPage />}
          {activeTab === 'history' && <WorkHistoryPage />}
          {activeTab === 'profile' && <ProfilePage />}
        </>
      )}
    </AppShell>
  );
}

// ─── App Entry Gate ───────────────────────────────────────────────────────────

export function App({
  initialEntryMode = 'landing',
}: {
  initialEntryMode?: AppEntryMode;
} = {}) {
  const supabaseConfigured = isSupabaseConfigured();

  // Start at the LandingPage by default (works with or without Supabase credentials).
  // If Supabase is configured and a valid session is already stored, restoreSession()
  // below will auto-advance to 'authenticated'.
  const [entryMode, setEntryMode] = useState<AppEntryMode>(initialEntryMode);
  const [language, setLanguage] = useState<LanguageCode>(() => getSavedLanguage());

  const handleLanguageChange = useCallback((lang: LanguageCode) => {
    saveLanguagePreference(lang);
    setLanguage(lang);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const demoAdapter = useMemo(() => createLocalStorageAdapter(), []);

  // A single SupabaseStorageAdapter instance shared between AuthPage and
  // the authenticated app context. Created lazily only when Supabase is configured.
  const supabaseAdapterRef = useRef<SupabaseStorageAdapter | null>(null);
  const getSupabaseAdapter = useCallback((): SupabaseStorageAdapter => {
    if (!supabaseAdapterRef.current) {
      supabaseAdapterRef.current = createSupabaseStorageAdapter();
    }
    return supabaseAdapterRef.current;
  }, []);

  // On mount, if Supabase is configured, try to restore an existing session.
  // If one exists, skip landing and go straight to authenticated mode.
  useEffect(() => {
    if (!supabaseConfigured) return;
    const adapter = getSupabaseAdapter();
    adapter.restoreSession?.().then((auth) => {
      if (auth.status === 'authenticated') {
        setEntryMode('authenticated');
      }
    }).catch(() => {
      // ignore — stay on landing
    });
  }, [supabaseConfigured, getSupabaseAdapter]);

  const handleLogout = useCallback(async () => {
    if (supabaseAdapterRef.current) {
      await supabaseAdapterRef.current.signOut?.();
    }
    setLanguage(getSavedLanguage());
    setEntryMode('landing');
  }, []);

  const handleExitDemo = useCallback(() => {
    setLanguage(getSavedLanguage());
    setEntryMode('landing');
  }, []);

  // ── LANDING ───────────────────────────────────────────────────────────────
  if (entryMode === 'landing') {
    return (
      <LandingPage
        onNavigate={setEntryMode}
        language={language}
        onLanguageChange={handleLanguageChange}
      />
    );
  }

  // ── AUTH ──────────────────────────────────────────────────────────────────
  if (entryMode === 'auth') {
    const adapter = getSupabaseAdapter();
    return (
      <AuthPage
        adapter={adapter}
        onAuthenticated={() => setEntryMode('authenticated')}
        onNavigate={setEntryMode}
        language={language}
        onLanguageChange={handleLanguageChange}
      />
    );
  }

  // ── DEMO MODE (LocalStorage) ───────────────────────────────────────────────
  if (entryMode === 'demo') {
    return (
      <KaamHisaabProvider adapter={demoAdapter}>
        <AppRouter onExitDemo={handleExitDemo} />
      </KaamHisaabProvider>
    );
  }

  // ── AUTHENTICATED (Supabase) ───────────────────────────────────────────────
  const adapter = getSupabaseAdapter();
  return (
    <KaamHisaabProvider adapter={adapter}>
      <AppRouter onLogout={handleLogout} />
    </KaamHisaabProvider>
  );
}

export default App;
