import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Globe2,
  IndianRupee,
  Lock,
  Mic,
  ShieldCheck,
  Smartphone,
  Volume2,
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

const VOICE_SPECIMENS = [
  {
    langLabel: 'ଓଡ଼ିଆ · ODIA',
    langCode: 'or',
    spoken: '“ଆଜି ୮ ଘଣ୍ଟା କାମ, ଦୈନିକ ମଜୁରି ୬୦୦ ଟଙ୍କା”',
    intent: 'WORK SHIFT',
    amount: '₹600',
    detail: '8 hrs · Confirmed before save',
  },
  {
    langLabel: 'हिन्दी · HINDI',
    langCode: 'hi',
    spoken: '“आज ठेकेदार से ५०० रुपये नकद मिले”',
    intent: 'WAGE PAYMENT',
    amount: '₹500',
    detail: 'Credited to employer ledger',
  },
  {
    langLabel: 'ENGLISH · HINGLISH',
    langCode: 'en',
    spoken: '“2 hours overtime today, ₹150 extra”',
    intent: 'OVERTIME',
    amount: '+₹150',
    detail: 'Added to daily earnings',
  },
] as const;

export function LandingPage({
  onNavigate,
  language,
  onLanguageChange,
}: LandingPageProps) {
  const t = getTranslations(language);
  const supabaseConfigured = isSupabaseConfigured();
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(max-width: 639px)').matches;
    const conn = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const slowConnection =
      Boolean(conn?.saveData) ||
      conn?.effectiveType === '2g' ||
      conn?.effectiveType === 'slow-2g';

    if (!reducedMotion && !isSmallScreen && !slowConnection) {
      setShouldLoadVideo(true);
    }
  }, []);

  useEffect(() => {
    if (!shouldLoadVideo) return;
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    if (typeof video.play === 'function') {
      const playResult = video.play() as Promise<void> | undefined;
      playResult?.catch?.(() => {
        // Static poster remains visible if browser blocks autoplay
      });
    }
  }, [shouldLoadVideo]);

  return (
    <div className="min-h-dvh bg-[#F6EDE8] text-[#161110]">
      {/* Editorial Header */}
      <header className="border-b border-[#3B1013] bg-[#000000] text-[#F6EDE8]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none border border-[#E5240A]/50 bg-[#3B1013] text-[#F6EDE8]">
              <IndianRupee className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-sans text-base sm:text-lg font-bold uppercase tracking-[0.08em] text-[#F6EDE8]">
                {t.app.name}
              </p>
              <p className="font-sans text-[11px] font-bold tracking-[0.06em] text-[#EBD1BA]">
                କାମହିସାବ · कामहिसाब
              </p>
            </div>
          </div>

          <LanguageSwitcher
            value={language}
            onChange={onLanguageChange}
            showIcon
            ariaLabel={t.app.languageLabel}
          />
        </div>
      </header>

      <main>
        {/* 1. HERO SECTION — Cinematic Background Video + Obsidian/Maroon Editorial Ledger */}
        <section className="relative overflow-hidden bg-[#000000] text-[#F6EDE8] border-b border-[#3B1013]">
          {/* Hero Background Media Layer (Poster fallback + optimized desktop video) */}
          <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
            <img
              src="/media/hero-workers-poster.jpg"
              alt=""
              loading="eager"
              decoding="async"
              className="h-full w-full object-cover object-center opacity-85"
            />
            {shouldLoadVideo && (
              <video
                ref={videoRef}
                className="hidden sm:block motion-reduce:hidden absolute inset-0 h-full w-full object-cover object-center opacity-90"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                poster="/media/hero-workers-poster.jpg"
              >
                <source src="/media/hero-workers.mp4" type="video/mp4" />
              </video>
            )}
            {/* Balanced black + subtle deep-maroon tint + localized text-side gradient */}
            <div className="absolute inset-0 bg-[#000000]/35" />
            <div className="absolute inset-0 bg-[#3B1013]/15" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#000000]/60 via-[#000000]/20 to-[#000000]/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/55 via-transparent to-[#000000]/20" />
          </div>

          <div className="relative z-10 mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
              {/* Left Editorial Headline & Entry Actions */}
              <div className="lg:col-span-7 animate-header-in">
                <div className="inline-flex items-center gap-2 border border-[#E5240A]/50 bg-[#3B1013] px-3 py-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-[#F6EDE8]">
                  <span
                    className="h-1.5 w-1.5 bg-[#E5240A]"
                    aria-hidden="true"
                  />
                  <span>{t.landing.badge}</span>
                </div>

                <div
                  className="mt-6 h-[2px] w-20 bg-[#E5240A] animate-hero-rule"
                  aria-hidden="true"
                />

                <h1 className="mt-6 font-sans text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-[0.05em] leading-[1.15] text-[#F6EDE8]">
                  {t.landing.tagline}
                </h1>

                <p className="mt-5 max-w-2xl font-serif text-base sm:text-lg leading-relaxed text-[#EBD1BA]">
                  {t.landing.subtitle}
                </p>

                {/* Primary Entry Actions */}
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {supabaseConfigured && (
                    <div className="border border-[#E5240A]/40 bg-[#3B1013] p-5 flex flex-col justify-between">
                      <div>
                        <div className="inline-flex items-center gap-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-[#EBD1BA]">
                          <ShieldCheck
                            className="h-3.5 w-3.5 text-[#E5240A]"
                            aria-hidden="true"
                          />
                          <span>Supabase Cloud</span>
                        </div>
                        <h2 className="mt-2.5 font-sans text-sm font-bold uppercase tracking-[0.06em] text-[#F6EDE8]">
                          {t.landing.loginTitle}
                        </h2>
                        <p className="mt-1.5 font-serif text-xs sm:text-sm text-[#EBD1BA]/90 leading-relaxed">
                          {t.landing.loginDesc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate('auth')}
                        className="mt-5 inline-flex w-full min-h-[50px] items-center justify-between gap-2 rounded-none border border-[#E5240A] bg-[#E5240A] px-5 py-3 font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.06em] text-[#F6EDE8] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:bg-[#C41D07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6EDE8] cursor-pointer"
                      >
                        <span>{t.landing.loginCta}</span>
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <div
                    className={`border border-[#F6EDE8]/20 bg-[#161110] p-5 flex flex-col justify-between ${
                      !supabaseConfigured ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <div>
                      <div className="inline-flex items-center gap-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-[#EBD1BA]">
                        <WifiOff
                          className="h-3.5 w-3.5 text-[#E5240A]"
                          aria-hidden="true"
                        />
                        <span>{t.app.demoBadge}</span>
                      </div>
                      <h2 className="mt-2.5 font-sans text-sm font-bold uppercase tracking-[0.06em] text-[#F6EDE8]">
                        {t.landing.exploreDemoTitle}
                      </h2>
                      <p className="mt-1.5 font-serif text-xs sm:text-sm text-[#EBD1BA]/90 leading-relaxed">
                        {t.landing.exploreDemoDesc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('demo')}
                      className="mt-5 inline-flex w-full min-h-[50px] items-center justify-between gap-2 rounded-none border border-[#F6EDE8]/40 bg-[#F6EDE8] px-5 py-3 font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.06em] text-[#000000] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:bg-[#EBD1BA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A] cursor-pointer"
                    >
                      <span>{t.landing.exploreDemoCta}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="mt-4 font-serif text-xs text-[#EBD1BA]/80">
                  {t.landing.demoOfflineNote}
                </p>
              </div>

              {/* Right Architectural Ledger Specimen */}
              <div className="lg:col-span-5">
                <div className="border border-[#E5240A]/35 bg-[#3B1013] p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3 border-b border-[#F6EDE8]/15 pb-4">
                    <div>
                      <p className="font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-[#EBD1BA]">
                        LIVE LEDGER SPECIMEN
                      </p>
                      <p className="mt-0.5 font-sans text-sm font-bold uppercase tracking-[0.05em] text-[#F6EDE8]">
                        {t.landing.title} · RAMESH MAJHI
                      </p>
                    </div>
                    <span className="border border-[#E5240A]/50 bg-[#000000] px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[0.08em] text-[#F6EDE8]">
                      CONFIRMED
                    </span>
                  </div>

                  {/* Voice Transcript Strip */}
                  <div className="mt-5 border border-[#F6EDE8]/15 bg-[#000000] p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#E5240A] bg-[#E5240A] text-[#F6EDE8]">
                        <Mic className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-sans text-[10px] font-bold uppercase tracking-[0.08em] text-[#EBD1BA]">
                          VOICE ENTRY · ଓଡ଼ିଆ / हिन्दी / EN
                        </p>
                        <p className="mt-1 font-serif text-sm text-[#F6EDE8]">
                          &ldquo;Today 8 hours work, ₹600 daily wage&rdquo;
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Tabular Rupee Breakdown */}
                  <div className="mt-5 grid grid-cols-3 border border-[#F6EDE8]/15 divide-x divide-[#F6EDE8]/15 bg-[#000000]/50">
                    <div className="p-3.5">
                      <p className="font-sans text-[10px] font-bold uppercase tracking-[0.08em] text-[#EBD1BA]">
                        Earned
                      </p>
                      <p className="mt-1.5 font-money text-base sm:text-lg font-bold text-[#F6EDE8]">
                        ₹8,300
                      </p>
                    </div>
                    <div className="p-3.5">
                      <p className="font-sans text-[10px] font-bold uppercase tracking-[0.08em] text-[#EBD1BA]">
                        Paid
                      </p>
                      <p className="mt-1.5 font-money text-base sm:text-lg font-bold text-[#F6EDE8]">
                        ₹4,700
                      </p>
                    </div>
                    <div className="bg-[#E5240A]/20 p-3.5">
                      <p className="font-sans text-[10px] font-bold uppercase tracking-[0.08em] text-[#F6EDE8]">
                        Balance Due
                      </p>
                      <p className="mt-1.5 font-money text-base sm:text-lg font-bold text-[#F6EDE8]">
                        ₹3,350
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F6EDE8]/15 pt-4 font-sans text-[11px] font-bold uppercase tracking-[0.06em] text-[#EBD1BA]">
                    <span>0% DOUBLE DEDUCTION</span>
                    <span className="text-[#F6EDE8]">ADVANCE SEPARATED</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. HUMAN STORYTELLING — Warm Ivory */}
        <section className="bg-[#F6EDE8] text-[#161110] border-b border-[#3B1013]/15">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-[#E5240A]">
                  01 / WHY KAAMHISAAB EXISTS
                </p>
                <h2 className="mt-3 font-sans text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em] leading-tight text-[#3B1013]">
                  EVERY HOUR EARNED DESERVES AN UNBREAKABLE RECORD.
                </h2>
              </div>

              <div className="lg:col-span-7 space-y-5 font-serif text-base sm:text-lg leading-relaxed text-[#161110]">
                <p>
                  Across construction sites, farms, workshops, and households, millions of daily
                  wage earners rely on memory or torn paper slips to track their livelihood. When
                  advances, overtime, and partial cash payments mix together, workers lose what
                  they rightfully earned.
                </p>
                <p className="text-[#5C4A46]">
                  KaamHisaab turns a ten-second spoken note in Odia, Hindi, or English into an
                  accurate, permanent financial ledger — keeping earned wages, cash payments, and
                  advances cleanly separated.
                </p>

                <div className="mt-6 border-l-2 border-[#E5240A] bg-[#F2E5DE] p-5">
                  <p className="font-serif text-sm sm:text-base italic text-[#3B1013]">
                    &ldquo;Before, I never knew how much advance was already cut from my weekly
                    wage. Now every shift and every rupee sits clearly in front of me.&rdquo;
                  </p>
                  <p className="mt-2 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-[#5C4A46]">
                    RAMESH MAJHI · SAMPLE MASON LEDGER IN DEMO MODE
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. HOW KAAMHISAAB WORKS — Soft Blush */}
        <section className="bg-[#F2E5DE] text-[#161110] border-b border-[#3B1013]/15">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
            <div className="max-w-2xl">
              <p className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-[#E5240A]">
                02 / HOW KAAMHISAAB WORKS
              </p>
              <h2 className="mt-3 font-sans text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em] text-[#3B1013]">
                THREE STEPS FROM SPOKEN WORD TO VERIFIED BALANCE.
              </h2>
            </div>

            <div className="mt-10 grid border border-[#3B1013]/20 bg-[#F6EDE8] divide-y divide-[#3B1013]/20 lg:grid-cols-3 lg:divide-y-0 lg:divide-x">
              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-money text-xs font-bold text-[#E5240A]">01</span>
                  <Mic className="h-5 w-5 text-[#3B1013]" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-sans text-base font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                  SPEAK OR ENTER NATURALLY
                </h3>
                <p className="mt-2.5 font-serif text-sm leading-relaxed text-[#5C4A46]">
                  Tap the microphone and speak in Odia, Hindi, Hinglish, or English — or log shifts
                  and payments directly with large touch controls.
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-money text-xs font-bold text-[#E5240A]">02</span>
                  <CheckCircle2 className="h-5 w-5 text-[#3B1013]" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-sans text-base font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                  REVIEW BEFORE SAVING
                </h3>
                <p className="mt-2.5 font-serif text-sm leading-relaxed text-[#5C4A46]">
                  Nothing is saved behind your back. Inspect the parsed date, employer, hours, and
                  rupee amount, edit if needed, then confirm.
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-money text-xs font-bold text-[#E5240A]">03</span>
                  <Calculator className="h-5 w-5 text-[#3B1013]" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-sans text-base font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                  TRACK EXACT BALANCE DUE
                </h3>
                <p className="mt-2.5 font-serif text-sm leading-relaxed text-[#5C4A46]">
                  See total earnings, cash received, open advances, and net payable balance per
                  employer — audited to the last rupee.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. VOICE SHOWCASE — Deep Maroon */}
        <section className="bg-[#3B1013] text-[#F6EDE8] border-b border-[#000000]">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-[#E5240A]">
                  03 / TRILINGUAL VOICE ENGINE
                </p>
                <h2 className="mt-3 font-sans text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em] text-[#F6EDE8]">
                  SPEAK IN YOUR OWN LANGUAGE.
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 border border-[#F6EDE8]/25 bg-[#000000] px-4 py-2 font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#EBD1BA]">
                <Volume2 className="h-4 w-4 text-[#E5240A]" aria-hidden="true" />
                <span>VOICE CONFIRMATION READBACK</span>
              </div>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {VOICE_SPECIMENS.map((item) => (
                <article
                  key={item.langLabel}
                  className="border border-[#F6EDE8]/20 bg-[#000000] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-[#F6EDE8]/15 pb-3">
                      <span className="font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-[#EBD1BA]">
                        {item.langLabel}
                      </span>
                      <span className="border border-[#E5240A]/50 px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-[0.08em] text-[#E5240A]">
                        {item.intent}
                      </span>
                    </div>
                    <p
                      lang={item.langCode}
                      className="mt-5 font-serif text-base sm:text-lg leading-relaxed text-[#F6EDE8]"
                    >
                      {item.spoken}
                    </p>
                  </div>

                  <div className="mt-6 flex items-baseline justify-between border-t border-[#F6EDE8]/15 pt-4">
                    <span className="font-serif text-xs text-[#EBD1BA]">{item.detail}</span>
                    <span className="font-money text-lg font-bold text-[#F6EDE8]">
                      {item.amount}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CORE FEATURES — Warm Ivory */}
        <section className="bg-[#F6EDE8] text-[#161110] border-b border-[#3B1013]/15">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
            <div className="max-w-2xl">
              <p className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-[#E5240A]">
                04 / BUILT FOR DAILY WAGE REALITY
              </p>
              <h2 className="mt-3 font-sans text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em] text-[#3B1013]">
                DISCIPLINED ACCOUNTING WITHOUT COMPLEXITY.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="border border-[#3B1013]/20 bg-[#F2E5DE] p-6">
                <Mic className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
                <h3 className="mt-4 font-sans text-sm font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                  {t.landing.highlights.voiceFirst.title}
                </h3>
                <p className="mt-2 font-serif text-sm leading-relaxed text-[#5C4A46]">
                  {t.landing.highlights.voiceFirst.desc}
                </p>
              </div>

              <div className="border border-[#3B1013]/20 bg-[#F2E5DE] p-6">
                <BookOpen className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
                <h3 className="mt-4 font-sans text-sm font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                  {t.landing.highlights.transparentLedger.title}
                </h3>
                <p className="mt-2 font-serif text-sm leading-relaxed text-[#5C4A46]">
                  {t.landing.highlights.transparentLedger.desc}
                </p>
              </div>

              <div className="border border-[#3B1013]/20 bg-[#F2E5DE] p-6">
                <Smartphone className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
                <h3 className="mt-4 font-sans text-sm font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                  {t.landing.highlights.offlineReady.title}
                </h3>
                <p className="mt-2 font-serif text-sm leading-relaxed text-[#5C4A46]">
                  {t.landing.highlights.offlineReady.desc}
                </p>
              </div>

              <div className="border border-[#3B1013]/20 bg-[#F2E5DE] p-6">
                <Clock className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
                <h3 className="mt-4 font-sans text-sm font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                  OVERTIME &amp; SHIFT RATES
                </h3>
                <p className="mt-2 font-serif text-sm leading-relaxed text-[#5C4A46]">
                  Record standard hours alongside overtime pay so extra work on site is always
                  counted accurately.
                </p>
              </div>

              <div className="border border-[#3B1013]/20 bg-[#F2E5DE] p-6">
                <Globe2 className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
                <h3 className="mt-4 font-sans text-sm font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                  MULTI-EMPLOYER TRACKING
                </h3>
                <p className="mt-2 font-serif text-sm leading-relaxed text-[#5C4A46]">
                  Work with multiple contractors or sites and view clean per-employer balances and
                  monthly summaries.
                </p>
              </div>

              <div className="border border-[#3B1013]/20 bg-[#F2E5DE] p-6">
                <Lock className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
                <h3 className="mt-4 font-sans text-sm font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                  PRIVATE &amp; EXPORTABLE
                </h3>
                <p className="mt-2 font-serif text-sm leading-relaxed text-[#5C4A46]">
                  Your ledger is isolated to your account and can be exported as JSON whenever you
                  need a personal backup.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. TRUST & ACCESSIBILITY — Warm Muted Cream */}
        <section className="bg-[#EBD1BA] text-[#161110] border-b border-[#3B1013]/20">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-[#3B1013]">
                  05 / ACCESSIBILITY &amp; TRUST
                </p>
                <h2 className="mt-3 font-sans text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em] text-[#3B1013]">
                  HIGH CONTRAST. ZERO GUESSWORK.
                </h2>
              </div>

              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-3">
                <div className="border border-[#3B1013]/25 bg-[#F6EDE8] p-5">
                  <p className="font-money text-2xl font-bold text-[#3B1013]">48px+</p>
                  <p className="mt-2 font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                    LARGE TOUCH TARGETS
                  </p>
                  <p className="mt-1.5 font-serif text-xs text-[#5C4A46]">
                    Designed for quick one-handed use on any phone screen.
                  </p>
                </div>

                <div className="border border-[#3B1013]/25 bg-[#F6EDE8] p-5">
                  <p className="font-money text-2xl font-bold text-[#3B1013]">3 LANG</p>
                  <p className="mt-2 font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                    ODIA · HINDI · ENGLISH
                  </p>
                  <p className="mt-1.5 font-serif text-xs text-[#5C4A46]">
                    Switch interface and voice parsing anytime in one tap.
                  </p>
                </div>

                <div className="border border-[#3B1013]/25 bg-[#F6EDE8] p-5">
                  <p className="font-money text-2xl font-bold text-[#3B1013]">100%</p>
                  <p className="mt-2 font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013]">
                    CONFIRM BEFORE SAVE
                  </p>
                  <p className="mt-1.5 font-serif text-xs text-[#5C4A46]">
                    Voice entries always wait for your explicit approval.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FINAL CTA — Obsidian Dark */}
        <section className="bg-[#000000] text-[#F6EDE8] border-b border-[#3B1013]">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-[#E5240A]">
                  READY TO BEGIN
                </p>
                <h2 className="mt-3 font-sans text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em] text-[#F6EDE8]">
                  KEEP YOUR WORK &amp; WAGES IN YOUR OWN HANDS.
                </h2>
                <p className="mt-3 font-serif text-sm sm:text-base text-[#EBD1BA]">
                  {t.landing.demoOfflineNote}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => onNavigate('demo')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-none border border-[#F6EDE8] bg-[#F6EDE8] px-6 py-3 font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.06em] text-[#000000] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:bg-[#EBD1BA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A] cursor-pointer"
                >
                  <span>Try Interactive Demo</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {supabaseConfigured && (
                  <button
                    type="button"
                    onClick={() => onNavigate('auth')}
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-none border border-[#E5240A] bg-[#E5240A] px-6 py-3 font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.06em] text-[#F6EDE8] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:bg-[#C41D07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6EDE8] cursor-pointer"
                  >
                    <span>Open Personal Account</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. EDITORIAL FOOTER */}
      <footer className="bg-[#000000] text-[#EBD1BA]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8 lg:px-12 font-sans text-xs font-bold uppercase tracking-[0.06em]">
          <span className="text-[#F6EDE8]">
            {t.app.name} · Build for Bharat
          </span>
          <span>କାମହିସାବ · कामहिसाब</span>
          <span>{t.app.tagline}</span>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
