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
    <div className="min-h-dvh bg-[#FAF7F2] text-[#16221B] lg:grid lg:grid-cols-12">
      {/* Left Brand Panel */}
      <aside className="bg-[#14452F] text-white px-5 py-6 sm:px-8 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:px-10 lg:py-10">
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
          </div>

          <div className="mt-6 lg:mt-10">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug">
              {t.landing.tagline}
            </h2>
            <p className="mt-2 text-sm text-[#D6E8DD] leading-relaxed">
              {t.landing.subtitle}
            </p>
          </div>

          {/* Workforce Theme Visual */}
          <div className="mt-6 hidden lg:block rounded-2xl border border-white/15 bg-[#0F3524] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FCD34D]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Worker-Isolated Cloud Ledger</span>
            </div>
            <p className="mt-2 text-sm text-[#D6E8DD] leading-relaxed">
              Every shift, overtime hour, payment, and cash advance stays private to your account with PostgreSQL Row-Level Security.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-[#B7D5C4]">Languages</p>
                <p className="mt-1 font-bold text-white">English · ଓଡ଼ିଆ · हिन्दी</p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-[#B7D5C4]">Zero-Setup Option</p>
                <p className="mt-1 font-bold text-white">Guest &amp; Demo Ready</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 hidden lg:block border-t border-white/15 pt-5">
          <button
            type="button"
            onClick={() => onNavigate('demo')}
            className="text-sm font-semibold text-[#FCD34D] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
          >
            {t.landing.exploreDemoCta} →
          </button>
        </div>
      </aside>

      {/* Right Authentication Form Panel */}
      <main className="flex flex-col justify-between px-4 py-6 sm:px-8 lg:col-span-7 lg:px-12 lg:py-10">
        {/* Top bar: Back & Language Switcher */}
        <div className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#5B6B61] hover:text-[#14452F] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F]"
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

        <div className="mx-auto my-6 w-full max-w-md">
          {!supabaseConfigured ? (
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-8 text-center shadow-xs">
              <AlertCircle className="mx-auto h-10 w-10 text-[#C26D1F] mb-3" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#334239]">
                {t.auth.supabaseNotConfigured}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('demo')}
                className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#C26D1F] px-5 py-3 text-sm font-bold text-white hover:bg-[#A65916] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C26D1F]"
              >
                {t.landing.exploreDemoCta}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E6DDD0] bg-white shadow-xs overflow-hidden">
              {/* Form Header */}
              <div className="border-b border-[#E6DDD0] bg-[#F3EDE2] px-6 py-5">
                <h1 className="text-xl font-extrabold text-[#14452F]">
                  {forgotMode ? t.auth.forgotPasswordTitle : t.auth.title}
                </h1>
                <p className="mt-1 text-sm text-[#5B6B61]">
                  {forgotMode ? t.auth.forgotPasswordDesc : t.auth.subtitle}
                </p>
              </div>

              {/* Mode Tabs */}
              {!forgotMode && (
                <div role="tablist" aria-label={t.auth.title} className="flex border-b border-[#E6DDD0]">
                  {TABS.map((item) => {
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => switchTab(item.id)}
                        className={`flex-1 min-h-[48px] px-2 py-3 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14452F] ${
                          active
                            ? 'border-b-2 border-[#14452F] text-[#14452F] bg-white'
                            : 'text-[#5B6B61] hover:text-[#14452F] bg-[#FAF7F2]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="p-6">
                {/* Error Alert */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5"
                  >
                    <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-sm font-medium text-red-800">{errorMsg}</p>
                  </div>
                )}

                {/* Success Alert */}
                {successMsg && (
                  <div
                    role="status"
                    className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-sm font-medium text-emerald-900">{successMsg}</p>
                  </div>
                )}

                {/* Forgot Password Form */}
                {forgotMode ? (
                  <form onSubmit={handleForgotPassword} noValidate className="space-y-4">
                    <div>
                      <label htmlFor="auth-reset-email" className="block text-sm font-semibold text-[#334239] mb-1.5">
                        {t.auth.emailLabel}
                      </label>
                      <input
                        id="auth-reset-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.auth.emailPlaceholder}
                        className="w-full min-h-[48px] rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#16221B] placeholder-[#8A9E94] focus:border-[#14452F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14452F]/20"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#14452F] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#1B5E3F] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F] focus-visible:ring-offset-2"
                    >
                      {pendingAction === 'reset' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      <span>{pendingAction === 'reset' ? t.auth.sendingReset : t.auth.sendResetLink}</span>
                    </button>
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(false);
                          setErrorMsg(null);
                          setSuccessMsg(null);
                        }}
                        className="text-sm font-semibold text-[#14452F] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F] rounded"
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
                          <label htmlFor="auth-signin-email" className="block text-sm font-semibold text-[#334239] mb-1.5">
                            {t.auth.emailLabel}
                          </label>
                          <input
                            id="auth-signin-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t.auth.emailPlaceholder}
                            className="w-full min-h-[48px] rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#16221B] placeholder-[#8A9E94] focus:border-[#14452F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14452F]/20"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label htmlFor="auth-signin-password" className="block text-sm font-semibold text-[#334239]">
                              {t.auth.passwordLabel}
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setForgotMode(true);
                                setErrorMsg(null);
                                setSuccessMsg(null);
                              }}
                              className="text-xs font-semibold text-[#14452F] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F] rounded"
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
                              className="w-full min-h-[48px] rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] pl-4 pr-12 py-2.5 text-sm text-[#16221B] placeholder-[#8A9E94] focus:border-[#14452F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14452F]/20"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5B6B61] hover:bg-[#E6DDD0]/50 hover:text-[#14452F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F]"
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
                          className="inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#14452F] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#1B5E3F] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F] focus-visible:ring-offset-2"
                        >
                          {pendingAction === 'signin' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                          <span>{pendingAction === 'signin' ? t.auth.signingIn : t.auth.signInBtn}</span>
                        </button>

                        <p className="text-center text-sm text-[#5B6B61]">
                          <button
                            type="button"
                            onClick={() => switchTab('register')}
                            className="font-semibold text-[#14452F] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F] rounded"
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
                          <label htmlFor="auth-register-name" className="block text-sm font-semibold text-[#334239] mb-1.5">
                            {t.auth.nameLabel}
                          </label>
                          <input
                            id="auth-register-name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t.auth.namePlaceholder}
                            className="w-full min-h-[48px] rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#16221B] placeholder-[#8A9E94] focus:border-[#14452F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14452F]/20"
                          />
                        </div>

                        <div>
                          <label htmlFor="auth-register-email" className="block text-sm font-semibold text-[#334239] mb-1.5">
                            {t.auth.emailLabel}
                          </label>
                          <input
                            id="auth-register-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t.auth.emailPlaceholder}
                            className="w-full min-h-[48px] rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#16221B] placeholder-[#8A9E94] focus:border-[#14452F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14452F]/20"
                          />
                        </div>

                        <div>
                          <label htmlFor="auth-register-password" className="block text-sm font-semibold text-[#334239] mb-1.5">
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
                              className="w-full min-h-[48px] rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] pl-4 pr-12 py-2.5 text-sm text-[#16221B] placeholder-[#8A9E94] focus:border-[#14452F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14452F]/20"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5B6B61] hover:bg-[#E6DDD0]/50 hover:text-[#14452F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F]"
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
                          className="inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#14452F] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#1B5E3F] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F] focus-visible:ring-offset-2"
                        >
                          {pendingAction === 'register' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                          <span>{pendingAction === 'register' ? t.auth.creatingAccount : t.auth.registerBtn}</span>
                        </button>

                        <p className="text-center text-sm text-[#5B6B61]">
                          <button
                            type="button"
                            onClick={() => switchTab('signin')}
                            className="font-semibold text-[#14452F] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F] rounded"
                          >
                            {t.auth.switchToLogin}
                          </button>
                        </p>
                      </form>
                    )}

                    {/* Phone OTP (Coming Soon) */}
                    {tab === 'phone' && (
                      <div className="py-2 text-center">
                        <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F2EC]">
                          <Smartphone className="h-6 w-6 text-[#14452F]" aria-hidden="true" />
                        </div>
                        <div>
                          <span className="inline-flex items-center rounded-full bg-[#C26D1F] px-3 py-0.5 text-xs font-bold text-white">
                            {t.auth.phonePlannedBadge}
                          </span>
                        </div>
                        <h2 className="mt-2.5 text-base font-bold text-[#14452F]">
                          {t.auth.phonePlannedTitle}
                        </h2>
                        <p className="mt-1.5 text-sm text-[#5B6B61]">
                          {t.auth.phonePlannedDesc}
                        </p>
                        <ul className="mt-4 space-y-2 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] p-3.5 text-left text-xs text-[#334239]">
                          {t.auth.phonePlannedSteps.map((step) => (
                            <li key={step} className="flex items-start gap-2">
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14452F]" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Guest & Demo Quick Access */}
                    <div className="relative my-5">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[#E6DDD0]" />
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="bg-white px-3 font-medium text-[#5B6B61]">
                          {t.auth.orDivider}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={handleGuestTrial}
                        className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-5 py-2.5 text-sm font-semibold text-[#16221B] transition-colors hover:border-[#14452F]/40 hover:bg-[#E6F2EC] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F]"
                      >
                        {pendingAction === 'guest' ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <User className="h-4 w-4 text-[#14452F]" aria-hidden="true" />
                        )}
                        <span>{pendingAction === 'guest' ? t.auth.startingGuest : t.auth.guestTrialBtn}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onNavigate('demo')}
                        className="inline-flex w-full min-h-[44px] items-center justify-center rounded-xl px-4 py-2 text-xs font-bold text-[#C26D1F] hover:bg-[#FEF3C7]/60 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C26D1F]"
                      >
                        {t.landing.exploreDemoCta} ({t.app.demoBadge})
                      </button>

                      <p className="text-center text-xs text-[#5B6B61]">
                        {t.auth.guestTrialHint}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <footer className="mx-auto w-full max-w-md border-t border-[#E6DDD0] pt-4 text-xs text-[#5B6B61] flex flex-wrap items-center justify-between gap-2">
          <span>{t.app.name}</span>
          <span>{t.app.tagline}</span>
        </footer>
      </main>
    </div>
  );
}

export default AuthPage;
