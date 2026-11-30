# KaamHisaab (`କାମହିସାବ` / `कामहिसाब`)

> **Your Work. Your Wages. Your Voice.**  
> *ଆପଣଙ୍କ କାମ। ଆପଣଙ୍କ ମଜୁରି। ଆପଣଙ୍କ ସ୍ୱର।* · *आपका काम। आपकी मजदूरी। आपकी आवाज़।*

KaamHisaab is a **voice-first, multilingual daily-wage and financial tracking web application** built for daily-wage and informal-sector workers across Odisha and India.

---

## 1. Project Overview & Problem Statement

### The Problem
Millions of daily-wage construction, masonry, and informal-sector workers track their workdays, overtime hours, partial cash/UPI wage payments, and cash advances across multiple contractors using fragile paper notebooks or memory. This leads to:
- **Unrecorded shifts and overtime** when workers are too tired or busy to fill out complex forms.
- **Disputed balances and double deductions** when cash advances are confused with wage payments.
- **Language and literacy barriers** in English-only financial apps.

### The Solution
KaamHisaab replaces paper notebooks and mental math with:
1. **Voice-First Multilingual Logging**: Speak naturally in **Odia (`or`)**, **Hindi (`hi`)**, **Hinglish / Odia-English**, or **English (`en`)**—with an always-available editable text fallback for noisy job sites or unsupported browsers.
2. **Human-in-the-Loop Safety**: Parsed voice drafts are **never saved silently**. Every entry highlights missing fields (date, wage, hours, amount) and requires explicit user confirmation.
3. **Transparent Financial Accounting**: Every Dashboard figure includes an expandable **"How is this calculated?"** audit breakdown and strictly separates cash advances from advance recoveries to prevent double deductions.
4. **Public Demo + Optional Cloud Sync**: Judges and first-time visitors can explore the full application immediately in **Demo Mode** without credentials, or sign in with **Supabase** for isolated, persistent cloud storage.

---

## 2. Features & Supported Languages

### Supported Languages
- **Odia (`or` / ଓଡ଼ିଆ)** — `or-IN` speech recognition & synthesis, Odia digits (`୦–୯`), and Odia number words (`ପାଞ୍ଚ ଶହ`, `ହଜାର`).
- **Hindi (`hi` / हिन्दी)** — `hi-IN` speech recognition & synthesis, Devanagari digits (`०–९`), Hindi number words, and **Hinglish** support.
- **English (`en`)** — `en-IN` speech recognition & synthesis, `1k` / `1.5k` shorthand, and full UI localization.

### Core Modules (All 7 Connected Modules)
1. **Dashboard (`DashboardPage`)**: Metric cards for **Total Earnings**, **Payments Received**, **Outstanding Balance** (with Open Advances & Net Payable After Open Advances), and **Working Days**, plus an expandable *"How is this calculated?"* formula strip, unconfirmed entries banner, quick Voice Assistant, and recent activity feed.
2. **Voice Assistant (`VoiceAssistantPage`)**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition` + `speechSynthesis`) with multilingual rule-based NLU (`src/lib/voice/nluParser.ts`), sample phrases, editable transcript box, and explicit **Confirm & Save**.
3. **Daily Work Records (`WorkRecordsPage`)**: Log shifts with date, employer/site (including Quick Add Employer), hours worked, daily wage, overtime hours/pay, notes, and confirmation status.
4. **Payment Ledger (`PaymentLedgerPage`)**: Filterable tabs and audit rules for **Wage Payments** (`wage_payment`), **Advances** (`advance`), **Advance Recoveries** (`advance_recovery`), and **Adjustments** (`adjustment`), with validation preventing over-recovery.
5. **Earnings Reports (`ReportsPage`)**: Interactive **Daily**, **Weekly**, and **Monthly** Recharts bar charts comparing earnings vs. payments/advances, plus an **Employer Summary** breakdown table.
6. **Work History (`WorkHistoryPage`)**: Searchable, filterable chronological ledger with inline edit modals, confirm/unconfirm toggles, and delete confirmation dialogs.
7. **Worker Profile & Settings (`ProfilePage`)**: Worker profile details, default daily wage and overtime rate, preferred language, employer directory, JSON backup export, Reset Demo Data, and live cloud/auth status.

### Entry & Auth Flow
- **Landing Page (`LandingPage`)**: Mobile-first entry screen with **Explore Demo** and **Login / Register** paths.
- **Auth Page (`AuthPage`)**: Email/Password **Sign In**, **Register**, **Start as Guest** (anonymous Supabase trial), and a **Phone OTP (Coming Soon)** roadmap tab.

---

## 3. Technology Stack & Architecture

### Tech Stack
- **Frontend**: React `^18.3.1`, TypeScript `^5.8.2`, Vite `^6.2.5`
- **Styling & Icons**: Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `clsx`, `tailwind-merge`
- **Charts**: `recharts`
- **Voice**: Browser Web Speech API (`SpeechRecognition` + `speechSynthesis`) + custom multilingual NLU (`src/lib/voice/nluParser.ts`)
- **Backend (Optional)**: Supabase (`@supabase/supabase-js` `^2.49.4`) with PostgreSQL & Row-Level Security (RLS)
- **Testing**: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`

### Architecture & Financial Formula
- **Design System**: *"Earth Modern"* palette (deep forest green `#14452F`, warm ivory `#FAF7F2` / `#F3EDE2`, muted terracotta/amber `#C26D1F`), `48px+` touch targets, mobile bottom navigation bar + desktop left sidebar, and Indic web fonts (`Noto Sans Oriya`, `Noto Sans Devanagari`, `Plus Jakarta Sans`, `JetBrains Mono`).
- **State & Storage Abstraction (`src/lib/storage/`)**:
  - `StorageAdapter` contract in `src/types/kaamhisaab.ts`.
  - `LocalStorageAdapter`: Powers **Demo Mode** and offline usage under `localStorage` key `kaamhisaab_v1_state` (with realistic Odisha demo data for `Ramesh Majhi`).
  - `SupabaseStorageAdapter`: Powers **Cloud Synced** mode with explicit `restoreSession()`, `signInWithEmail()`, `signUpWithEmail()`, `signInAnonymously()`, and `signOut()`. Never falls back silently to `localStorage` when a production cloud operation fails.
- **Deterministic Financial Engine (`src/lib/finance/calculations.ts`)**:
  ```text
  totalEarnings               = confirmedWorkEarnings + confirmedOvertimeEarnings
  outstandingBalance          = totalEarnings
                              - confirmedWagePayments
                              - recoverableAdvanceDeductions
                              + applicableAdjustments
  openAdvanceBalance          = totalAdvancesTaken - recoverableAdvanceDeductions
  netPayableAfterOpenAdvances = outstandingBalance - max(0, openAdvanceBalance)
  ```

### Project Structure
```text
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vite.config.ts
├── vitest.config.ts
├── docs/
│   └── SETUP.md
├── supabase/
│   ├── migrations/
│   │   └── 20261128000001_init_kaamhisaab.sql
│   └── schema.sql
└── src/
    ├── App.tsx                  # Entry mode gate (landing / demo / auth / authenticated)
    ├── main.tsx
    ├── index.css                # Earth Modern theme tokens
    ├── types/kaamhisaab.ts
    ├── data/demoData.ts
    ├── context/KaamHisaabContext.tsx
    ├── hooks/useVoiceAssistant.ts
    ├── components/
    │   ├── common/              # DemoBadge, EmptyState, LanguageSwitcher, StatCard
    │   ├── layout/              # AppShell (responsive nav + Exit Demo / Sign Out)
    │   ├── ui/                  # Alert, Badge, Button, Card, Dialog, Input, Label, Select, Tabs
    │   └── voice/               # VoiceAssistantPanel
    ├── lib/
    │   ├── finance/             # calculations.ts, summaries.ts, calculations.test.ts
    │   ├── i18n/                # translations.ts (or, hi, en)
    │   ├── storage/             # localStorageAdapter.ts, supabaseAdapter.ts, index.ts
    │   └── voice/               # nluParser.ts, speechService.ts, nluParser.test.ts
    ├── pages/                   # LandingPage, AuthPage, DashboardPage, VoiceAssistantPage,
    │                            # WorkRecordsPage, PaymentLedgerPage, ReportsPage,
    │                            # WorkHistoryPage, ProfilePage
    └── test/                    # setup.ts, appIntegration.test.tsx, supabaseIntegration.test.ts
```

---

## 4. Screenshots & Live UI Preview

> All UI screens are immediately explorable in **Demo Mode** without creating an account or configuring Supabase.

| Screen | What to Expect |
| --- | --- |
| **Landing Page** | Earth Modern hero (`କାମହିସାବ` / `KaamHisaab`), 3 multilingual feature highlights, **Start Demo** CTA, and **Login / Create Account** CTA (shown when Supabase is configured). |
| **Demo Dashboard** | `Ramesh Majhi` sample profile, `Demo Data` badge, 4 financial metric cards, expandable *"How is this calculated?"* formula strip, and quick Voice Assistant. |
| **Voice Assistant** | Mic button with wave animation, Odia/Hindi/English sample phrases, editable transcript input, parsed draft card, and explicit **Confirm & Save**. |
| **Reports & Ledger** | Daily/Weekly/Monthly Recharts bar charts, Employer Summary table, and separate tabs for Wage Payments, Advances, Recoveries, and Adjustments. |
| **Auth Page** | Email **Sign In**, **Register**, **Start as Guest**, and **Phone (Coming Soon)** tabs. |

---

## 5. Installation & Setup Instructions

### Prerequisites
- Node.js `18+` (recommended `20+`)
- `npm` `9+`

### Quick Start
```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run typecheck and unit/integration tests
npx tsc --noEmit
npx vitest run

# 4. Build production bundle
npm run build
npm run preview
```

---

## 6. Environment Configuration (`.env.example`)

Copy `.env.example` to `.env.local` if you want to enable optional Supabase cloud persistence:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

- `VITE_SUPABASE_ANON_KEY` is also supported as a fallback for `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Never** commit `.env`, `.env.local`, or service-role keys. `.gitignore` excludes all `.env*.local` files.

---

## 7. Demo Mode Instructions (Zero Credentials Required)

KaamHisaab works out of the box with **no `.env.local` file and no Supabase account**:
1. Run `npm install && npm run dev` and open the local URL in your browser.
2. On the **Landing Page**, click **Start Demo** (`ଡେମୋ ଆରମ୍ଭ କରନ୍ତୁ`).
3. Explore all 7 modules with pre-seeded realistic Odisha construction worker data (`Ramesh Majhi`).
4. Add or edit work records, payments, or voice entries—all demo changes stay in browser `localStorage` (`kaamhisaab_v1_state`) and never touch any remote user database.
5. Click **Exit Demo** in the sidebar footer to return to the Landing Page.

---

## 8. Supabase Configuration (Real Authentication & Data)

To enable persistent cloud accounts and multi-device sync:
1. Create a Supabase project at [supabase.com](https://supabase.com).
2. In **Authentication → Providers**:
   - Enable **Email** (for Sign In / Register).
   - Optionally enable **Anonymous Sign-Ins** (for **Start as Guest**).
3. Run [`supabase/migrations/20261128000001_init_kaamhisaab.sql`](supabase/migrations/20261128000001_init_kaamhisaab.sql) in the Supabase **SQL Editor** (creates `workers`, `employers`, `work_records`, `transactions`, indexes, triggers, and RLS policies).
4. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. Restart `npm run dev`. The Landing Page will now show **Login / Create Account** alongside **Start Demo**, and signed-in sessions restore automatically on browser reload.

For complete deployment notes (including Vercel), see [docs/SETUP.md](docs/SETUP.md).

---

## 9. Security & Row-Level Security (RLS)

- **Strict RLS on All 4 Tables**: `public.workers`, `public.employers`, `public.work_records`, and `public.transactions` all have Row-Level Security enabled with `TO authenticated` policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) scoped to `auth.uid()`.
- **Per-User Worker Scoping**: Worker records are keyed by `worker-${userId}` and linked via `auth_user_id = auth.uid()` (with a unique index `idx_workers_auth_user_id`). Cross-user reads or forged inserts are blocked at the database layer.
- **No Exposed Secrets**: Only the public `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (or anon key) are used in the frontend. Service-role keys are never placed in frontend code or `.env.example`.
- **No Silent Cloud Fallback**: When authenticated with Supabase, `SupabaseStorageAdapter` surfaces explicit `SupabaseStorageError` diagnostics (`AUTH_FAILED`, `SESSION_EXPIRED`, `RLS_DENIED`, `NETWORK_ERROR`, etc.) instead of silently writing production data to `localStorage`.

---

## 10. Known Limitations

- **Phone OTP Login (Coming Soon)**: The **Phone** tab on `AuthPage` currently displays a planned-feature notice. Production SMS/OTP authentication requires configuring an SMS provider in Supabase Auth and is scheduled for the next release.
- **Browser Speech Recognition Support**: Live microphone dictation uses the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), which works best in Chromium-based browsers (Chrome/Edge) and may have limited `or-IN` / `hi-IN` support on some mobile or desktop browsers. Users can always type or edit transcripts directly in the text box.
- **Email Confirmation**: When Supabase Email Confirmation is enabled on the project, newly registered email users must click the confirmation link sent to their inbox before signing in.
- **Desktop vs. Mobile Exit Controls**: **Exit Demo** / **Sign Out** currently appears in the desktop left sidebar footer (`lg:` breakpoint and above).
