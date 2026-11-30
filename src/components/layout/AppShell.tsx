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

export function AppShell({ activeTab, onTabChange, children, onLogout, onExitDemo }: AppShellProps) {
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

  return (
    <div className="min-h-dvh bg-[#FAF7F2] text-[#16221B] lg:pl-68">
      {/* Single responsive navigation: bottom bar on mobile, left sidebar on desktop */}
      <nav
        aria-label="Primary Navigation"
        className={cn(
          'fixed bottom-0 inset-x-0 z-40 border-t border-[#E6DDD0] bg-white shadow-[0_-4px_20px_rgba(20,69,47,0.06)]',
          'lg:inset-y-0 lg:left-0 lg:right-auto lg:w-68 lg:border-t-0 lg:border-r lg:bg-[#F3EDE2] lg:shadow-none lg:flex lg:flex-col',
        )}
      >
        {/* Desktop Brand Header */}
        <div className="hidden lg:flex flex-col gap-3 border-b border-[#E6DDD0] bg-[#FAF7F2] px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#14452F] text-white shadow-sm">
              <IndianRupee className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-extrabold tracking-tight text-[#14452F] truncate">
                {t.app.name}
              </p>
              <p className="text-xs text-[#5B6B61] leading-snug line-clamp-2">
                {t.app.tagline}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex items-center justify-between gap-1 overflow-x-auto px-1.5 py-1.5 lg:flex-col lg:items-stretch lg:gap-1.5 lg:px-3.5 lg:py-4 lg:overflow-y-auto">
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
                  'group flex shrink-0 flex-col lg:flex-row items-center justify-center lg:justify-start gap-1 lg:gap-3 rounded-xl transition-all duration-150 cursor-pointer',
                  'min-h-[50px] min-w-[54px] px-2 py-1.5 lg:px-4 lg:py-3',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F]',
                  isVoice && !isActive
                    ? 'bg-[#E6F2EC] text-[#14452F] border border-[#1B5E3F]/25 hover:bg-[#1B5E3F] hover:text-white'
                    : isActive
                      ? 'bg-[#14452F] text-white shadow-sm'
                      : 'text-[#334239] hover:bg-white hover:text-[#14452F]',
                )}
              >
                <Icon
                  className={cn(
                    'h-5 w-5 shrink-0 transition-transform duration-150',
                    isVoice && isActive && 'scale-110',
                  )}
                  aria-hidden="true"
                />
                <span className="text-[11px] lg:text-sm font-semibold leading-none lg:leading-snug truncate">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Desktop Worker Footer Card */}
        {profile && (
          <div className="hidden lg:block mt-auto border-t border-[#E6DDD0] bg-[#FAF7F2]/90 p-4">
            <button
              type="button"
              onClick={() => onTabChange('profile')}
              className="w-full rounded-xl border border-[#E6DDD0] bg-white p-3 text-left transition-colors hover:border-[#1B5E3F]/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F]"
            >
              <p className="text-sm font-bold text-[#16221B] truncate">
                {profile.name}
              </p>
              <p className="text-xs text-[#5B6B61] truncate">
                {profile.trade} · {profile.location}
              </p>
            </button>
            {/* Logout / Exit Demo */}
            {(onLogout ?? onExitDemo) && (
              <button
                type="button"
                onClick={() => {
                  void (onLogout ?? onExitDemo)?.();
                }}
                className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl border border-[#E6DDD0] bg-white px-3 py-2.5 text-xs font-semibold text-[#C26D1F] hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3F]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {onLogout ? (t.auth?.logoutBtn ?? 'Log Out') : (t.auth?.exitDemoBtn ?? 'Exit Demo')}
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6DDD0] bg-[#FAF7F2]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#14452F] text-white">
              <IndianRupee className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="lg:hidden text-base font-extrabold tracking-tight text-[#14452F]">
                  {t.app.name}
                </span>
                <DemoBadge
                  mode={storageMode}
                  isDemoData={isDemoMode}
                  label={badgeLabel}
                  onClick={() => onTabChange('profile')}
                />
              </div>
              <p className="hidden sm:block text-xs text-[#5B6B61] truncate">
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
              className="min-h-[48px] px-3.5 rounded-full font-bold"
            >
              <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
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
                aria-label={onLogout ? (t.auth?.logoutBtn ?? 'Log Out') : (t.auth?.exitDemoBtn ?? 'Exit Demo')}
                className="lg:hidden min-h-[48px] px-3 rounded-full text-[#C26D1F]"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 lg:pb-10">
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
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl hover:bg-black/5 cursor-pointer"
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
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl hover:bg-black/5 cursor-pointer"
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
