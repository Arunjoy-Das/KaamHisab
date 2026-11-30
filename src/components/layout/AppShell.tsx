import React from 'react';
import {
  BarChart3,
  Clock,
  Hammer,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Mic,
  RefreshCw,
  UserCircle2,
  X,
} from 'lucide-react';
import { DemoBadge } from '@/components/common/DemoBadge';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useKaamHisaab } from '@/context/KaamHisaabContext';
import { cn } from '@/lib/utils';

export type AppTab =
  | 'dashboard'
  | 'voice'
  | 'work'
  | 'ledger'
  | 'reports'
  | 'history'
  | 'profile';

interface NavItemConfig {
  id: AppTab;
  icon: React.ComponentType<{ className?: string }>;
  getLabel: (nav: ReturnType<typeof useKaamHisaab>['t']['nav']) => string;
}

export const APP_NAV_ITEMS: readonly NavItemConfig[] = [
  { id: 'dashboard', icon: LayoutDashboard, getLabel: (nav) => nav.dashboard },
  { id: 'work', icon: Hammer, getLabel: (nav) => nav.work },
  { id: 'voice', icon: Mic, getLabel: (nav) => nav.voice },
  { id: 'ledger', icon: IndianRupee, getLabel: (nav) => nav.ledger },
  { id: 'reports', icon: BarChart3, getLabel: (nav) => nav.reports },
  { id: 'history', icon: Clock, getLabel: (nav) => nav.history },
  { id: 'profile', icon: UserCircle2, getLabel: (nav) => nav.profile },
] as const;

export interface AppShellProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  children: React.ReactNode;
  onLogout?: () => void;
  onExitDemo?: () => void;
}

export function AppShell({
  activeTab,
  onTabChange,
  children,
  onLogout,
  onExitDemo,
}: AppShellProps) {
  const {
    profile,
    language,
    setLanguage,
    t,
    storageMode,
    authState,
    isDemoMode,
    notification,
    dismissNotification,
    error,
    clearError,
    retryAuth,
    reloadState,
  } = useKaamHisaab();

  const badgeLabel =
    storageMode === 'supabase'
      ? isDemoMode
        ? t.app.cloudDemoBadge
        : t.app.cloudProdBadge
      : isDemoMode
        ? t.app.demoBadge
        : t.app.localStorageBadge;

  const exitLabel = onLogout
    ? (t.auth?.logoutBtn ?? 'Log Out')
    : (t.auth?.exitDemoBtn ?? 'Exit Demo');

  return (
    <div className="min-h-dvh bg-[#F6EDE8] text-[#161110] lg:pl-68">
      {/* Single responsive navigation: dark obsidian/maroon bottom bar on mobile, left sidebar on desktop */}
      <nav
        aria-label="Primary Navigation"
        className={cn(
          'fixed bottom-0 inset-x-0 z-40 border-t border-[#3B1013] bg-[#000000] text-[#F6EDE8]',
          'lg:inset-y-0 lg:left-0 lg:right-auto lg:w-68 lg:border-t-0 lg:border-r lg:border-[#3B1013] lg:bg-[#000000] lg:flex lg:flex-col',
        )}
      >
        {/* Desktop Brand Header */}
        <div className="hidden lg:flex flex-col gap-3 border-b border-[#3B1013] bg-[#3B1013]/65 px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none border border-[#E5240A]/50 bg-[#E5240A] text-[#F6EDE8]">
              <IndianRupee className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-editorial-display text-base text-[#F6EDE8] truncate">
                {t.app.name}
              </p>
              <p className="font-editorial-body text-xs text-[#EBD1BA] leading-snug line-clamp-2 mt-0.5">
                {t.app.tagline}
              </p>
            </div>
          </div>
          <div className="h-[1px] w-full bg-[#E5240A]/40 animate-hero-rule" />
        </div>

        {/* Navigation Links */}
        <div className="flex items-center justify-between gap-0.5 overflow-x-auto px-1.5 py-1.5 lg:flex-col lg:items-stretch lg:gap-1 lg:px-3 lg:py-4 lg:overflow-y-auto">
          {APP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isVoice = item.id === 'voice';
            const label = item.getLabel(t.nav);

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'group flex shrink-0 flex-col lg:flex-row items-center justify-center lg:justify-start gap-1 lg:gap-3 rounded-none transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] cursor-pointer',
                  'min-h-[50px] min-w-[54px] px-2 py-1.5 lg:px-4 lg:py-3 border-t-2 lg:border-t-0 lg:border-l-2',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]',
                  isActive
                    ? 'bg-[#3B1013] text-[#F6EDE8] border-[#E5240A]'
                    : isVoice
                      ? 'bg-[#3B1013]/45 text-[#F6EDE8] border-[#E5240A]/50 hover:bg-[#E5240A] hover:text-[#F6EDE8] hover:border-[#E5240A]'
                      : 'border-transparent text-[#EBD1BA] hover:bg-[#3B1013]/50 hover:text-[#F6EDE8]',
                )}
              >
                <Icon
                  className={cn(
                    'h-5 w-5 shrink-0 transition-transform duration-200',
                    isActive && 'text-[#E5240A]',
                    isVoice && isActive && 'scale-110',
                  )}
                  aria-hidden="true"
                />
                <span className="font-sans text-[10px] lg:text-xs font-bold uppercase tracking-[0.06em] leading-none lg:leading-snug truncate">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Desktop Worker Footer Card */}
        {profile && (
          <div className="hidden lg:block mt-auto border-t border-[#3B1013] bg-[#3B1013]/40 p-4">
            <button
              type="button"
              onClick={() => onTabChange('profile')}
              className="w-full rounded-none border border-[#E5240A]/30 bg-[#000000] p-3.5 text-left transition-colors duration-200 hover:border-[#E5240A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
            >
              <p className="font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#F6EDE8] truncate">
                {profile.name}
              </p>
              <p className="font-editorial-body text-xs text-[#EBD1BA] truncate mt-0.5">
                {profile.trade} · {profile.location}
              </p>
            </button>
            {(onLogout ?? onExitDemo) && (
              <button
                type="button"
                onClick={() => {
                  void (onLogout ?? onExitDemo)?.();
                }}
                className="mt-2.5 w-full min-h-[44px] flex items-center justify-center gap-2 rounded-none border border-[#E5240A]/35 bg-transparent px-3 py-2 font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#F6EDE8] hover:bg-[#E5240A] hover:border-[#E5240A] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{exitLabel}</span>
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#3B1013]/20 bg-[#F6EDE8]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-none border border-[#3B1013] bg-[#3B1013] text-[#F6EDE8]">
              <IndianRupee className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="lg:hidden font-editorial-display text-sm text-[#3B1013]">
                  {t.app.name}
                </span>
                <DemoBadge
                  mode={storageMode}
                  isDemoData={isDemoMode}
                  label={badgeLabel}
                  onClick={() => onTabChange('profile')}
                />
              </div>
              <p className="hidden sm:block font-editorial-body text-xs text-[#5C4A46] truncate mt-0.5">
                {t.app.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <LanguageSwitcher
              value={language}
              onChange={(lang) => {
                void setLanguage(lang);
              }}
              ariaLabel={t.app.languageLabel}
            />
            <Button
              type="button"
              variant={activeTab === 'voice' ? 'primary' : 'amber'}
              size="sm"
              onClick={() => onTabChange('voice')}
              aria-label={t.voice.tapToSpeak}
              className="min-h-[48px] px-4 rounded-none font-bold"
            >
              <Mic className="h-4 w-4 shrink-0 text-[#E5240A]" aria-hidden="true" />
              <span className="hidden sm:inline">{t.nav.voice}</span>
            </Button>
            {(onLogout ?? onExitDemo) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void (onLogout ?? onExitDemo)?.();
                }}
                aria-label={exitLabel}
                className="lg:hidden min-h-[48px] px-3 rounded-none"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 lg:pb-12">
        {notification && (
          <div className="mb-4">
            <Alert
              variant={
                notification.type === 'error'
                  ? 'destructive'
                  : notification.type === 'warning'
                    ? 'warning'
                    : notification.type === 'success'
                      ? 'success'
                      : 'info'
              }
              className="flex items-center justify-between gap-3"
            >
              <AlertDescription className="font-medium">
                {notification.message}
              </AlertDescription>
              <button
                type="button"
                onClick={dismissNotification}
                aria-label={t.common.close}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-none hover:bg-[#3B1013]/10 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Alert>
          </div>
        )}

        {error && (
          <div className="mb-4">
            <Alert
              variant="destructive"
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <AlertDescription className="font-medium flex-1 min-w-[200px]">
                {error}
              </AlertDescription>
              <div className="flex items-center gap-2 shrink-0">
                {storageMode === 'supabase' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (
                        authState.status === 'expired' ||
                        authState.status === 'error'
                      ) {
                        void retryAuth();
                      } else {
                        void reloadState();
                      }
                    }}
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>{t.profile.authRetry}</span>
                  </Button>
                )}
                <button
                  type="button"
                  onClick={clearError}
                  aria-label={t.common.close}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-none hover:bg-[#3B1013]/10 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </Alert>
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
