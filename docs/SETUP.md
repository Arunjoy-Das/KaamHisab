# KaamHisaab Setup & Deployment Guide

This guide covers local development setup, optional Supabase PostgreSQL configuration, Vercel deployment, and browser Web Speech API compatibility.

---

## 1. Prerequisites

- **Node.js** 18+ (verified on Node v26.13.1) and **npm**
- A modern browser (Chrome or Edge recommended for Web Speech API voice recognition; any modern browser works with the built-in text fallback)

> **Windows PowerShell Note**: If PowerShell ExecutionPolicy blocks `npm.ps1`, run `npm.cmd` and `npx.cmd` instead of `npm` / `npx`.

---

## 2. Local Setup

```bash
# Install dependencies
npm.cmd install

# Start Vite development server
npm.cmd run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

By default—without any `.env` file—KaamHisaab starts in **Local Storage mode** (`kaamhisaab_v1_state`) preloaded with clearly labelled demonstration data for **Ramesh Majhi** (Cuttack, Odisha).

### Verify TypeScript, Tests, and Production Build

```bash
# TypeScript type checks
npx.cmd tsc --noEmit
npx.cmd tsc -b

# Run all unit & integration tests (Vitest + Testing Library)
npx.cmd vitest run

# Build production bundle and preview locally
npm.cmd run build
npm.cmd run preview -- --port 4173
```

---

## 3. Environment Variables

Copy `.env.example` to `.env.local` if you want to connect a Supabase backend:

```ini
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

> **Backwards compatibility**: `VITE_SUPABASE_ANON_KEY` is also supported as a fallback if `VITE_SUPABASE_PUBLISHABLE_KEY` is not set.

- **Never commit `.env.local` or secrets to Git.**
- `src/lib/storage/supabaseAdapter.ts` reads **only** `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY` (falling back to `import.meta.env.VITE_SUPABASE_ANON_KEY`).
- If `VITE_SUPABASE_URL` or both key variables are empty/omitted, `getStorageAdapter()` in `src/lib/storage/index.ts` automatically selects `LocalStorageAdapter`.
- When Supabase env vars are configured, `getStorageAdapter()` uses `SupabaseStorageAdapter` strictly (with automatic anonymous session authentication and **no silent fallback** to `localStorage`, so cloud errors or expired sessions surface clearly with a retry action).

---

## 4. Supabase Schema & Anonymous Auth Setup (`supabase/migrations/20261128000001_init_kaamhisaab.sql`)

1. Create a new project in [Supabase](https://supabase.com/).
2. Enable **Anonymous Sign-Ins**:
   - In the Supabase dashboard, open **Authentication → Providers** (or **Authentication → Sign In / Providers**), enable **Allow anonymous sign-ins**, and save.
   - `SupabaseStorageAdapter` calls `supabase.auth.signInAnonymously()` automatically when no session is active so every browser/user gets an isolated `auth.uid()` under Row Level Security.
3. Open **SQL Editor** in the Supabase dashboard (or use the Supabase CLI with `supabase/migrations/`).
4. Copy and run [`supabase/migrations/20261128000001_init_kaamhisaab.sql`](../supabase/migrations/20261128000001_init_kaamhisaab.sql) (or [`supabase/schema.sql`](../supabase/schema.sql)). This idempotent migration provisions:
   - `public.workers` — worker profile (`auth_user_id UUID NOT NULL DEFAULT auth.uid()` with unique index `idx_workers_auth_user_id`), default wage/overtime rates, `preferred_language` (`or` | `hi` | `en`), and `is_demo_profile`
   - `public.employers` — employer/contractor directory linked to `worker_id`
   - `public.work_records` — daily work & overtime shifts with `confirmed`, `source` (`voice` | `manual` | `demo`), and `ON DELETE RESTRICT` employer FK
   - `public.transactions` — `wage_payment`, `advance`, `advance_recovery` (with optional `related_advance_id`), and `adjustment`
   - Indexes, hardened `public.set_updated_at()` triggers (`SECURITY INVOKER SET search_path = public`), and per-operation `TO authenticated` **Row Level Security (RLS)** policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) scoping every row to `auth.uid()`.
5. Copy your **Project URL** (`VITE_SUPABASE_URL`) and **publishable key** (`VITE_SUPABASE_PUBLISHABLE_KEY`, or legacy anon public key as `VITE_SUPABASE_ANON_KEY`) from **Project Settings → API** into `.env.local`.

> **RLS & Production vs. Demo Behavior**: When connected to Supabase, a brand-new authenticated user starts with a clean production profile (`Cloud Synced (Supabase)`) and empty work/payment lists rather than auto-seeded demo rows. You can click **Reset Demo Data** on the Profile page at any time to load user-isolated demo data (`Cloud Demo (Supabase)`).

---

## 5. Vercel Deployment Guide

KaamHisaab is a static-friendly Vite React SPA and deploys cleanly to Vercel:

1. Push your repository to GitHub / GitLab / Bitbucket.
2. In the [Vercel Dashboard](https://vercel.com/), click **Add New → Project** and import the repository.
3. Confirm the build settings (auto-detected by Vercel for Vite):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. *(Optional)* Under **Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY` for legacy keys)
   Omit these if you want the deployed site to run in standalone Local Storage / Demo mode.
5. Click **Deploy**.
6. Ensure your deployed site is served over **HTTPS** (Vercel provides HTTPS automatically), as browser microphone permissions (`SpeechRecognition`) require a secure context (`https://` or `localhost`).

---

## 6. Browser Speech API Compatibility Notes

KaamHisaab uses standard browser Web APIs in [`src/lib/voice/speechService.ts`](../src/lib/voice/speechService.ts):

- **Speech Recognition (`SpeechRecognition` / `webkitSpeechRecognition`)**:
  - Supported in **Google Chrome** (desktop & Android) and **Microsoft Edge** over HTTPS or `localhost`.
  - Generally **not supported** in Firefox, some embedded WebViews, or restricted/headless environments.
  - Regional language coverage (`or-IN` for Odia, `hi-IN` for Hindi, `en-IN` for Indian English) depends on the browser and OS speech service; if a browser reports `language-not-supported`, `not-supported`, `permission-denied`, `network`, or `no-speech`, KaamHisaab displays a localized explanation and keeps the **editable transcript input + Parse Text** workflow active.
- **Speech Synthesis (`window.speechSynthesis`)**:
  - Used for optional spoken balance readouts and confirmation replies.
  - `pickVoiceForLanguage()` prefers an exact BCP-47 voice (`or-IN`, `hi-IN`, `en-IN`), then language prefix, and falls back for Odia (`or`) to an installed `-IN` voice if the OS lacks a dedicated Odia TTS voice.
- **Always-Available Fallback**:
  - Every voice screen (`VoiceAssistantPage` and the Dashboard Voice Quick Bar) supports typing or editing phrases directly in Odia, Hindi, Hinglish, or English, clicking **Sample Phrases**, and reviewing/editing all parsed fields before clicking **Confirm & Save**.
