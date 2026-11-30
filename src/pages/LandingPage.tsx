import {
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  Mic,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { getTranslations } from '@/lib/i18n/translations';
import { isSupabaseConfigured } from '@/lib/storage';
import type { AppEntryMode, LanguageCode } from '@/types/kaamhisaab';

export interface LandingPageProps {
  onNavigate: (mode: AppEntryMode) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
}

export function LandingPage({
  onNavigate,
  language,
  onLanguageChange,
}: LandingPageProps) {
  const t = getTranslations(language);
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <div className="min-h-dvh bg-[#FAF7F2] text-[#16221B] lg:grid lg:grid-cols-12">
      {/* Left Brand & Workforce Visual Panel */}
      <aside className="bg-[#14452F] text-white px-5 py-7 sm:px-8 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:px-10 lg:py-10">
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-[#FAF7F2]">
                <IndianRupee className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xl font-extrabold tracking-tight text-white">
                  {t.app.name}
                </p>
                <p className="text-[11px] font-medium text-[#D6E8DD]">
                  କାମହିସାବ · कामहिसाब
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#C26D1F] px-3 py-1 text-[11px] font-bold text-white">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {t.landing.badge}
            </span>
          </div>

          <div className="mt-7 lg:mt-10">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-snug">
              {t.landing.tagline}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#D6E8DD] leading-relaxed">
              {t.landing.subtitle}
            </p>
          </div>

          {/* Workforce Ledger & Voice Preview Visual */}
          <div className="mt-6 hidden sm:block rounded-2xl border border-white/15 bg-[#0F3524] p-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C26D1F] text-white">
                  <Mic className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#D6E8DD]">
                    Voice Entry · ଓଡ଼ିଆ / हिन्दी / EN
                  </p>
                  <p className="text-xs text-white font-medium">
                    &ldquo;Today 8 hours work, ₹600 daily wage&rdquo;
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#1B5E3F] px-2.5 py-0.5 text-[11px] font-bold text-[#D1FADF]">
                Confirmed
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-left">
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="text-[11px] text-[#B7D5C4]">Earned</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-white">
                  ₹8,300
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="text-[11px] text-[#B7D5C4]">Paid</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-white">
                  ₹4,700
                </p>
              </div>
              <div className="rounded-xl bg-[#C26D1F]/25 border border-[#C26D1F]/40 p-2.5">
                <p className="text-[11px] text-[#FDE68A]">Balance Due</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-white">
                  ₹3,350
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Highlights */}
        <div className="mt-6 hidden lg:grid gap-3 border-t border-white/15 pt-6">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FCD34D] mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-white">
                {t.landing.highlights.voiceFirst.title}
              </p>
              <p className="text-xs text-[#D6E8DD]">
                {t.landing.highlights.voiceFirst.desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FCD34D] mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-white">
                {t.landing.highlights.transparentLedger.title}
              </p>
              <p className="text-xs text-[#D6E8DD]">
                {t.landing.highlights.transparentLedger.desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FCD34D] mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-white">
                {t.landing.highlights.offlineReady.title}
              </p>
              <p className="text-xs text-[#D6E8DD]">
                {t.landing.highlights.offlineReady.desc}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Entry Actions Panel */}
      <main className="flex flex-col justify-between px-4 py-6 sm:px-8 lg:col-span-7 lg:px-12 lg:py-10">
        <div className="mx-auto flex w-full max-w-xl items-center justify-end">
          <LanguageSwitcher
            value={language}
            onChange={onLanguageChange}
            showIcon
            ariaLabel={t.app.languageLabel}
          />
        </div>

        <div className="mx-auto my-6 w-full max-w-xl space-y-4">
          <div className="mb-2">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#14452F]">
              {t.landing.title}
            </h2>
            <p className="mt-1 text-sm text-[#5B6B61]">
              {t.landing.subtitle}
            </p>
          </div>

          {/* Real Account Card (when Supabase is configured) */}
          {supabaseConfigured && (
            <section className="rounded-2xl border border-[#E6DDD0] bg-white p-5 sm:p-6 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F2EC] px-2.5 py-0.5 text-xs font-bold text-[#14452F]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Supabase Cloud
                  </div>
                  <h3 className="mt-2.5 text-lg font-bold text-[#16221B]">
                    {t.landing.loginTitle}
                  </h3>
                  <p className="mt-1 text-sm text-[#5B6B61]">
                    {t.landing.loginDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="mt-4 inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#14452F] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#1B5E3F] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F] focus-visible:ring-offset-2 cursor-pointer"
              >
                <span>{t.landing.loginCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </section>
          )}

          {/* Explore Demo Card (always available) */}
          <section className="rounded-2xl border border-[#E6DDD0] bg-[#F3EDE2] p-5 sm:p-6">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#D97706]/30 px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                {t.app.demoBadge}
              </div>
              <h3 className="mt-2.5 text-lg font-bold text-[#16221B]">
                {t.landing.exploreDemoTitle}
              </h3>
              <p className="mt-1 text-sm text-[#334239]">
                {t.landing.exploreDemoDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('demo')}
              className="mt-4 inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#C26D1F] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#A65916] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C26D1F] focus-visible:ring-offset-2 cursor-pointer"
            >
              <span>{t.landing.exploreDemoCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="mt-2.5 text-xs font-medium text-[#5B6B61]">
              {t.landing.demoOfflineNote}
            </p>
          </section>
        </div>

        <footer className="mx-auto w-full max-w-xl border-t border-[#E6DDD0] pt-4 text-xs text-[#5B6B61] flex flex-wrap items-center justify-between gap-2">
          <span>{t.app.name} · Build for Bharat</span>
          <span>{t.app.tagline}</span>
        </footer>
      </main>
    </div>
  );
}

export default LandingPage;
