-- KaamHisaab Initial Supabase Migration (Idempotent)
-- Aligned 1:1 with src/lib/storage/supabaseAdapter.ts
-- Do not apply automatically; review and run via Supabase CLI or SQL Editor.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Worker Profiles
CREATE TABLE IF NOT EXISTS public.workers (
  id TEXT PRIMARY KEY,
  auth_user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  trade TEXT NOT NULL DEFAULT 'Mason / Rajmistri',
  location TEXT NOT NULL DEFAULT 'Cuttack, Odisha',
  default_daily_wage NUMERIC(10, 2) NOT NULL DEFAULT 600 CHECK (default_daily_wage >= 0),
  default_overtime_rate_per_hour NUMERIC(10, 2) NOT NULL DEFAULT 100 CHECK (default_overtime_rate_per_hour >= 0),
  preferred_language TEXT NOT NULL DEFAULT 'or' CHECK (preferred_language IN ('or', 'hi', 'en')),
  is_demo_profile BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure auth_user_id defaults to auth.uid() even if table was created earlier without the default
ALTER TABLE public.workers
  ALTER COLUMN auth_user_id SET DEFAULT auth.uid();

-- 2. Employers / Contractors / Sites
CREATE TABLE IF NOT EXISTS public.employers (
  id TEXT PRIMARY KEY,
  worker_id TEXT NOT NULL REFERENCES public.workers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  site_location TEXT,
  contact_phone TEXT,
  default_daily_wage NUMERIC(10, 2) CHECK (default_daily_wage IS NULL OR default_daily_wage >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Daily Work & Overtime Records
CREATE TABLE IF NOT EXISTS public.work_records (
  id TEXT PRIMARY KEY,
  worker_id TEXT NOT NULL REFERENCES public.workers(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  employer_id TEXT NOT NULL REFERENCES public.employers(id) ON DELETE RESTRICT,
  employer_name TEXT NOT NULL,
  hours_worked NUMERIC(5, 2) NOT NULL DEFAULT 8 CHECK (hours_worked >= 0 AND hours_worked <= 24),
  daily_wage NUMERIC(10, 2) NOT NULL CHECK (daily_wage >= 0),
  overtime_hours NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (overtime_hours >= 0 AND overtime_hours <= 24),
  overtime_pay NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (overtime_pay >= 0),
  notes TEXT,
  confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('voice', 'manual', 'demo')),
  raw_transcript TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Financial Transactions (Wage Payments, Advances, Recoveries, Adjustments)
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY,
  worker_id TEXT NOT NULL REFERENCES public.workers(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('wage_payment', 'advance', 'advance_recovery', 'adjustment')),
  amount NUMERIC(10, 2) NOT NULL CHECK (type = 'adjustment' OR amount >= 0),
  employer_id TEXT REFERENCES public.employers(id) ON DELETE SET NULL,
  employer_name TEXT,
  related_advance_id TEXT REFERENCES public.transactions(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('voice', 'manual', 'demo')),
  raw_transcript TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
DROP INDEX IF EXISTS public.idx_workers_auth_user_id;
CREATE UNIQUE INDEX IF NOT EXISTS idx_workers_auth_user_id ON public.workers(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_employers_worker_id ON public.employers(worker_id);
CREATE INDEX IF NOT EXISTS idx_work_records_worker_date ON public.work_records(worker_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_worker_date ON public.transactions(worker_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_related_advance ON public.transactions(related_advance_id);

-- Updated-at trigger function (hardened search_path)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_workers_updated_at ON public.workers;
CREATE TRIGGER trg_workers_updated_at
  BEFORE UPDATE ON public.workers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_employers_updated_at ON public.employers;
CREATE TRIGGER trg_employers_updated_at
  BEFORE UPDATE ON public.employers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_work_records_updated_at ON public.work_records;
CREATE TRIGGER trg_work_records_updated_at
  BEFORE UPDATE ON public.work_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_transactions_updated_at ON public.transactions;
CREATE TRIGGER trg_transactions_updated_at
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Row Level Security (RLS)
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Drop legacy broad policies if present
DROP POLICY IF EXISTS "Workers can manage own profile" ON public.workers;
DROP POLICY IF EXISTS "Workers can manage own employers" ON public.employers;
DROP POLICY IF EXISTS "Workers can manage own work records" ON public.work_records;
DROP POLICY IF EXISTS "Workers can manage own transactions" ON public.transactions;

-- Policies: public.workers
DROP POLICY IF EXISTS "workers_select_own" ON public.workers;
CREATE POLICY "workers_select_own"
  ON public.workers
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = auth_user_id);

DROP POLICY IF EXISTS "workers_insert_own" ON public.workers;
CREATE POLICY "workers_insert_own"
  ON public.workers
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = auth_user_id);

DROP POLICY IF EXISTS "workers_update_own" ON public.workers;
CREATE POLICY "workers_update_own"
  ON public.workers
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = auth_user_id)
  WITH CHECK ((SELECT auth.uid()) = auth_user_id);

DROP POLICY IF EXISTS "workers_delete_own" ON public.workers;
CREATE POLICY "workers_delete_own"
  ON public.workers
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = auth_user_id);

-- Policies: public.employers
DROP POLICY IF EXISTS "employers_select_own" ON public.employers;
CREATE POLICY "employers_select_own"
  ON public.employers
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = employers.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "employers_insert_own" ON public.employers;
CREATE POLICY "employers_insert_own"
  ON public.employers
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = employers.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "employers_update_own" ON public.employers;
CREATE POLICY "employers_update_own"
  ON public.employers
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = employers.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = employers.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "employers_delete_own" ON public.employers;
CREATE POLICY "employers_delete_own"
  ON public.employers
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = employers.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

-- Policies: public.work_records
DROP POLICY IF EXISTS "work_records_select_own" ON public.work_records;
CREATE POLICY "work_records_select_own"
  ON public.work_records
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = work_records.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "work_records_insert_own" ON public.work_records;
CREATE POLICY "work_records_insert_own"
  ON public.work_records
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = work_records.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "work_records_update_own" ON public.work_records;
CREATE POLICY "work_records_update_own"
  ON public.work_records
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = work_records.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = work_records.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "work_records_delete_own" ON public.work_records;
CREATE POLICY "work_records_delete_own"
  ON public.work_records
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = work_records.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

-- Policies: public.transactions
DROP POLICY IF EXISTS "transactions_select_own" ON public.transactions;
CREATE POLICY "transactions_select_own"
  ON public.transactions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = transactions.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "transactions_insert_own" ON public.transactions;
CREATE POLICY "transactions_insert_own"
  ON public.transactions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = transactions.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "transactions_update_own" ON public.transactions;
CREATE POLICY "transactions_update_own"
  ON public.transactions
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = transactions.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = transactions.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "transactions_delete_own" ON public.transactions;
CREATE POLICY "transactions_delete_own"
  ON public.transactions
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
      WHERE w.id = transactions.worker_id AND w.auth_user_id = (SELECT auth.uid())
    )
  );
