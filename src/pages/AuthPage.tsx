import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  IndianRupee,
  Loader2,
  ShieldCheck,
  Smartphone,
  User,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { getTranslations } from '@/lib/i18n/translations';
import { isSupabaseConfigured, SupabaseStorageAdapter } from '@/lib/storage';
import type {
  AppEntryMode,
  AuthActionResult,
  AuthErrorCode,
  LanguageCode,
} from '@/types/kaamhisaab';

type AuthTab = 'signin' | 'register' | 'phone';
type AuthActionPending = 'signin' | 'register' | 'guest' | 'reset' | null;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface AuthPageProps {
  onAuthenticated: () => void;
  onNavigate: (mode: AppEntryMode) => void;
  adapter: SupabaseStorageAdapter;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
}

export function AuthPage({
  onAuthenticated,
  onNavigate,
  adapter,
  language,
  onLanguageChange,
}: AuthPageProps) {
  const t = getTranslations(language);
  const supabaseConfigured = isSupabaseConfigured();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [forgotMode, setForgotMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pendingAction, setPendingAction] = useState<AuthActionPending>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isBusy = pendingAction !== null;

  function resolveAuthError(code: AuthErrorCode | undefined, rawMessage?: string): string {
    if (code && code in t.auth.errors) {
      return t.auth.errors[code];
    }
    return rawMessage || t.auth.errors.unknown;
  }

  function validateEmailField(): boolean {
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMsg(t.auth.validation.emailRequired);
      return false;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setErrorMsg(t.auth.validation.invalidEmail);
      return false;
    }
    return true;
  }

  function handleResult(result: AuthActionResult) {
    if (result.status === 'authenticated') {
      onAuthenticated();
      return;
    }
    if (result.requiresEmailConfirmation) {
      setSuccessMsg(t.auth.checkEmailConfirmation);
      setErrorMsg(null);
      return;
    }
    setErrorMsg(resolveAuthError(result.errorCode, result.errorMessage));
  }

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!validateEmailField()) return;
    if (!password) {
      setErrorMsg(t.auth.validation.passwordRequired);
      return;
    }
    setPendingAction('signin');
    try {
      const result = await adapter.signInWithEmail(email.trim(), password);
      handleResult(result);
    } finally {
      setPendingAction(null);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!name.trim()) {
      setErrorMsg(t.auth.validation.nameRequired);
      return;
    }
    if (!validateEmailField()) return;
    if (!password) {
      setErrorMsg(t.auth.validation.passwordRequired);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(t.auth.validation.passwordTooShort);
      return;
    }
    setPendingAction('register');
    try {
      const result = await adapter.signUpWithEmail(email.trim(), password, name.trim());
      handleResult(result);
    } finally {
      setPendingAction(null);
    }
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!validateEmailField()) return;
    setPendingAction('reset');
    try {
      const result = await adapter.resetPasswordForEmail(email.trim());
      if (result.status === 'error') {
        setErrorMsg(resolveAuthError(result.errorCode, result.errorMessage));
      } else {
        setSuccessMsg(t.auth.resetEmailSent);
      }
    } finally {
      setPendingAction(null);
    }
  }

  async function handleGuestTrial() {
    setErrorMsg(null);
    setSuccessMsg(null);
    setPendingAction('guest');
    try {
      const result = await adapter.signInAnonymously();
      handleResult(result);
    } finally {
      setPendingAction(null);
    }
  }

  function switchTab(nextTab: AuthTab) {
    setTab(nextTab);
    setForgotMode(false);
    setErrorMsg(null);
    setSuccessMsg(null);
  }

  const TABS: { id: AuthTab; label: string }[] = [
    { id: 'signin', label: t.auth.loginTab },
    { id: 'register', label: t.auth.registerTab },
    { id: 'phone', label: t.auth.phoneTab },
  ];

  return (
    <div className="min-h-dvh bg-[#F6EDE8] text-[#161110] lg:grid lg:grid-cols-12">
      {/* Left Editorial Brand Panel */}
      <aside className="bg-[#000000] text-[#F6EDE8] border-b border-[#3B1013] px-5 py-6 sm:px-8 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:border-b-0 lg:border-r lg:border-[#3B1013] lg:px-12 lg:py-12">
        <div>
          <div className="flex items-center justify-between gap-3 border-b border-[#3B1013] pb-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none border border-[#E5240A]/50 bg-[#3B1013] text-[#F6EDE8]">
                <IndianRupee className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-sans text-lg font-bold uppercase tracking-[0.08em] text-[#F6EDE8]">
                  {t.app.name}
                </p>
                <p className="font-sans text-[11px] font-medium tracking-[0.06em] text-[#EBD1BA]">
                  କାମହିସାବ · कामहिसाब
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 lg:mt-12">
            <div className="mb-4 h-[2px] w-10 bg-[#E5240A]" aria-hidden="true" />
            <h2 className="font-sans text-xl sm:text-2xl lg:text-[28px] font-bold uppercase tracking-[0.04em] text-[#F6EDE8] leading-[1.2]">
              {t.landing.tagline}
            </h2>
            <p className="mt-3.5 font-serif text-sm sm:text-base text-[#EBD1BA] leading-relaxed">
              {t.landing.subtitle}
            </p>
          </div>

          {/* Architectural Ledger Statement */}
          <div className="mt-8 hidden lg:block rounded-none border border-[#3B1013] border-l-2 border-l-[#E5240A] bg-[#3B1013]/55 p-6">
            <div className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.08em] text-[#EBD1BA]">
              <ShieldCheck className="h-4 w-4 text-[#E5240A]" aria-hidden="true" />
              <span>Worker-Isolated Cloud Ledger</span>
            </div>
            <p className="mt-3 font-serif text-sm text-[#F6EDE8]/90 leading-relaxed">
              Every shift, overtime hour, payment, and cash advance stays private to your account with PostgreSQL Row-Level Security.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#EBD1BA]/15 pt-4">
              <div>
                <p className="font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-[#EBD1BA]/70">
                  Languages
                </p>
                <p className="mt-1 font-serif text-sm font-semibold text-[#F6EDE8]">
                  English · ଓଡ଼ିଆ · हिन्दी
                </p>
              </div>
              <div>
                <p className="font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-[#EBD1BA]/70">
                  Zero-Setup Option
                </p>
                <p className="mt-1 font-serif text-sm font-semibold text-[#F6EDE8]">
                  Guest &amp; Demo Ready
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 hidden lg:flex items-center justify-between border-t border-[#3B1013] pt-6">
          <button
            type="button"
            onClick={() => onNavigate('demo')}
            className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-[#E5240A] hover:text-[#F6EDE8] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
          >
            {t.landing.exploreDemoCta} →
          </button>
        </div>
      </aside>

      {/* Right Warm Ivory Authentication Panel */}
      <main className="flex flex-col justify-between bg-[#F6EDE8] px-4 py-6 sm:px-8 lg:col-span-7 lg:px-14 lg:py-10">
        {/* Top Bar: Back & Language Switcher */}
        <div className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-none px-2 font-sans text-xs font-bold uppercase tracking-[0.08em] text-[#3B1013] hover:text-[#E5240A] cursor-pointer transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.auth.backToLanding}</span>
          </button>

          <LanguageSwitcher
            value={language}
            onChange={onLanguageChange}
            showIcon
            ariaLabel={t.app.languageLabel}
          />
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          {!supabaseConfigured ? (
            <div className="rounded-none border border-[#3B1013]/20 border-t-2 border-t-[#E5240A] bg-[#FFFFFF] p-6 sm:p-8 text-center">
              <AlertCircle className="mx-auto h-9 w-9 text-[#E5240A] mb-3" aria-hidden="true" />
              <p className="font-serif text-sm font-semibold text-[#161110]">
                {t.auth.supabaseNotConfigured}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('demo')}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-none bg-[#E5240A] px-5 py-3 font-sans text-xs font-bold uppercase tracking-[0.08em] text-[#F6EDE8] hover:bg-[#C41D07] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
              >
                {t.landing.exploreDemoCta}
              </button>
            </div>
          ) : (
            <div className="rounded-none border border-[#3B1013]/20 bg-[#FFFFFF] overflow-hidden">
              {/* Form Header */}
              <div className="border-b border-[#3B1013]/16 bg-[#F2E5DE] px-6 py-6">
                <h1 className="font-sans text-xl font-bold uppercase tracking-[0.05em] text-[#3B1013]">
                  {forgotMode ? t.auth.forgotPasswordTitle : t.auth.title}
                </h1>
                <p className="mt-1.5 font-serif text-sm text-[#5C4A46]">
                  {forgotMode ? t.auth.forgotPasswordDesc : t.auth.subtitle}
                </p>
              </div>

              {/* Mode Tabs */}
              {!forgotMode && (
                <div
                  role="tablist"
                  aria-label={t.auth.title}
                  className="grid grid-cols-3 border-b border-[#3B1013]/16"
                >
                  {TABS.map((item) => {
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => switchTab(item.id)}
                        className={`min-h-[48px] px-2 py-3 font-sans text-xs font-bold uppercase tracking-[0.06em] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E5240A] ${
                          active
                            ? 'border-b-2 border-[#E5240A] bg-[#FFFFFF] text-[#3B1013]'
                            : 'bg-[#F6EDE8] text-[#5C4A46] hover:bg-[#F2E5DE] hover:text-[#3B1013]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="p-6 sm:p-7">
                {/* Error Alert */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="mb-5 flex items-start gap-2.5 rounded-none border border-[#E5240A]/40 bg-[#FEF2F2] p-3.5"
                  >
                    <AlertCircle className="h-4 w-4 text-[#E5240A] shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="font-serif text-sm font-medium text-[#991B1B]">{errorMsg}</p>
                  </div>
                )}

                {/* Success Alert */}
                {successMsg && (
                  <div
                    role="status"
                    className="mb-5 flex items-start gap-2.5 rounded-none border border-[#14532D]/35 bg-[#ECFDF5] p-3.5"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#14532D] shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="font-serif text-sm font-medium text-[#14532D]">{successMsg}</p>
                  </div>
                )}

                {/* Forgot Password Form */}
                {forgotMode ? (
                  <form onSubmit={handleForgotPassword} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="auth-reset-email"
                        className="block font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013] mb-1.5"
                      >
                        {t.auth.emailLabel}
                      </label>
                      <input
                        id="auth-reset-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.auth.emailPlaceholder}
                        className="w-full min-h-[48px] rounded-none border border-[#3B1013]/25 bg-[#F6EDE8] px-4 py-2.5 font-serif text-sm text-[#161110] placeholder-[#7D6863] transition-colors focus:border-[#E5240A] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-none bg-[#3B1013] px-6 py-3 font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-[#F6EDE8] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:bg-[#E5240A] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A] focus-visible:ring-offset-2"
                    >
                      {pendingAction === 'reset' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      <span>{pendingAction === 'reset' ? t.auth.sendingReset : t.auth.sendResetLink}</span>
                    </button>
                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(false);
                          setErrorMsg(null);
                          setSuccessMsg(null);
                        }}
                        className="font-sans text-xs font-bold uppercase tracking-[0.05em] text-[#3B1013] hover:text-[#E5240A] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
                      >
                        {t.auth.backToSignIn}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    {/* Sign In Form */}
                    {tab === 'signin' && (
                      <form onSubmit={handleSignIn} noValidate className="space-y-4">
                        <div>
                          <label
                            htmlFor="auth-signin-email"
                            className="block font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013] mb-1.5"
                          >
                            {t.auth.emailLabel}
                          </label>
                          <input
                            id="auth-signin-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t.auth.emailPlaceholder}
                            className="w-full min-h-[48px] rounded-none border border-[#3B1013]/25 bg-[#F6EDE8] px-4 py-2.5 font-serif text-sm text-[#161110] placeholder-[#7D6863] transition-colors focus:border-[#E5240A] focus:bg-[#FFFFFF] focus:outline-none"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label
                              htmlFor="auth-signin-password"
                              className="block font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013]"
                            >
                              {t.auth.passwordLabel}
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setForgotMode(true);
                                setErrorMsg(null);
                                setSuccessMsg(null);
                              }}
                              className="font-sans text-[11px] font-bold uppercase tracking-[0.05em] text-[#3B1013] hover:text-[#E5240A] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
                            >
                              {t.auth.forgotPassword}
                            </button>
                          </div>
                          <div className="relative">
                            <input
                              id="auth-signin-password"
                              type={showPassword ? 'text' : 'password'}
                              autoComplete="current-password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder={t.auth.passwordPlaceholder}
                              className="w-full min-h-[48px] rounded-none border border-[#3B1013]/25 bg-[#F6EDE8] pl-4 pr-12 py-2.5 font-serif text-sm text-[#161110] placeholder-[#7D6863] transition-colors focus:border-[#E5240A] focus:bg-[#FFFFFF] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-none text-[#5C4A46] hover:bg-[#EBD1BA]/60 hover:text-[#3B1013] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isBusy}
                          className="inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-none bg-[#3B1013] px-6 py-3 font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-[#F6EDE8] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:bg-[#E5240A] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A] focus-visible:ring-offset-2"
                        >
                          {pendingAction === 'signin' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                          <span>{pendingAction === 'signin' ? t.auth.signingIn : t.auth.signInBtn}</span>
                        </button>

                        <p className="text-center pt-1">
                          <button
                            type="button"
                            onClick={() => switchTab('register')}
                            className="font-sans text-xs font-bold uppercase tracking-[0.05em] text-[#3B1013] hover:text-[#E5240A] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
                          >
                            {t.auth.switchToRegister}
                          </button>
                        </p>
                      </form>
                    )}

                    {/* Create Account Form */}
                    {tab === 'register' && (
                      <form onSubmit={handleRegister} noValidate className="space-y-4">
                        <div>
                          <label
                            htmlFor="auth-register-name"
                            className="block font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013] mb-1.5"
                          >
                            {t.auth.nameLabel}
                          </label>
                          <input
                            id="auth-register-name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t.auth.namePlaceholder}
                            className="w-full min-h-[48px] rounded-none border border-[#3B1013]/25 bg-[#F6EDE8] px-4 py-2.5 font-serif text-sm text-[#161110] placeholder-[#7D6863] transition-colors focus:border-[#E5240A] focus:bg-[#FFFFFF] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="auth-register-email"
                            className="block font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013] mb-1.5"
                          >
                            {t.auth.emailLabel}
                          </label>
                          <input
                            id="auth-register-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t.auth.emailPlaceholder}
                            className="w-full min-h-[48px] rounded-none border border-[#3B1013]/25 bg-[#F6EDE8] px-4 py-2.5 font-serif text-sm text-[#161110] placeholder-[#7D6863] transition-colors focus:border-[#E5240A] focus:bg-[#FFFFFF] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="auth-register-password"
                            className="block font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013] mb-1.5"
                          >
                            {t.auth.passwordLabel}
                          </label>
                          <div className="relative">
                            <input
                              id="auth-register-password"
                              type={showPassword ? 'text' : 'password'}
                              autoComplete="new-password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder={t.auth.passwordPlaceholder}
                              className="w-full min-h-[48px] rounded-none border border-[#3B1013]/25 bg-[#F6EDE8] pl-4 pr-12 py-2.5 font-serif text-sm text-[#161110] placeholder-[#7D6863] transition-colors focus:border-[#E5240A] focus:bg-[#FFFFFF] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-none text-[#5C4A46] hover:bg-[#EBD1BA]/60 hover:text-[#3B1013] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isBusy}
                          className="inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-none bg-[#3B1013] px-6 py-3 font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-[#F6EDE8] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:bg-[#E5240A] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A] focus-visible:ring-offset-2"
                        >
                          {pendingAction === 'register' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                          <span>{pendingAction === 'register' ? t.auth.creatingAccount : t.auth.registerBtn}</span>
                        </button>

                        <p className="text-center pt-1">
                          <button
                            type="button"
                            onClick={() => switchTab('signin')}
                            className="font-sans text-xs font-bold uppercase tracking-[0.05em] text-[#3B1013] hover:text-[#E5240A] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
                          >
                            {t.auth.switchToLogin}
                          </button>
                        </p>
                      </form>
                    )}

                    {/* Phone OTP (Coming Soon) */}
                    {tab === 'phone' && (
                      <div className="py-2 text-center">
                        <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-none border border-[#3B1013]/20 bg-[#F2E5DE]">
                          <Smartphone className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
                        </div>
                        <div>
                          <span className="inline-flex items-center rounded-none bg-[#E5240A] px-3 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-[#F6EDE8]">
                            {t.auth.phonePlannedBadge}
                          </span>
                        </div>
                        <h2 className="mt-3 font-sans text-base font-bold uppercase tracking-[0.05em] text-[#3B1013]">
                          {t.auth.phonePlannedTitle}
                        </h2>
                        <p className="mt-1.5 font-serif text-sm text-[#5C4A46]">
                          {t.auth.phonePlannedDesc}
                        </p>
                        <ul className="mt-4 space-y-2 rounded-none border border-[#3B1013]/16 bg-[#F6EDE8] p-4 text-left font-serif text-xs text-[#161110]">
                          {t.auth.phonePlannedSteps.map((step) => (
                            <li key={step} className="flex items-start gap-2.5">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-none bg-[#E5240A]" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Guest & Demo Quick Access */}
                    <div className="relative my-6">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[#3B1013]/16" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-[#FFFFFF] px-3 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-[#5C4A46]">
                          {t.auth.orDivider}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={handleGuestTrial}
                        className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-none border border-[#3B1013]/25 bg-[#F6EDE8] px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#3B1013] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:border-[#3B1013] hover:bg-[#F2E5DE] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
                      >
                        {pendingAction === 'guest' ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <User className="h-4 w-4 text-[#E5240A]" aria-hidden="true" />
                        )}
                        <span>{pendingAction === 'guest' ? t.auth.startingGuest : t.auth.guestTrialBtn}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onNavigate('demo')}
                        className="inline-flex w-full min-h-[48px] items-center justify-center rounded-none border border-[#E5240A]/35 bg-[#FFFFFF] px-4 py-2 font-sans text-xs font-bold uppercase tracking-[0.06em] text-[#E5240A] transition-colors duration-200 ease-[cubic-bezier(0.33,1,0.68,1)] hover:bg-[#E5240A] hover:text-[#F6EDE8] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5240A]"
                      >
                        {t.landing.exploreDemoCta} ({t.app.demoBadge})
                      </button>

                      <p className="text-center font-serif text-xs text-[#5C4A46]">
                        {t.auth.guestTrialHint}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <footer className="mx-auto w-full max-w-md border-t border-[#3B1013]/16 pt-4 font-sans text-[11px] font-bold uppercase tracking-[0.06em] text-[#5C4A46] flex flex-wrap items-center justify-between gap-2">
          <span>{t.app.name}</span>
          <span>{t.app.tagline}</span>
        </footer>
      </main>
    </div>
  );
}

export default AuthPage;
