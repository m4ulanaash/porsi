-- =============================================================================
-- PORSI MVP v1.5 — Complete PostgreSQL Schema, Constraints, Indexes, RLS & RPCs
-- Follows Supabase & Postgres Best Practices:
--   1. All monetary amounts use BIGINT (int8) in integer IDR (no float, no int4 overflow)
--   2. All timestamps use TIMESTAMPTZ
--   3. RLS enabled on all public tables using `(select auth.uid()) = user_id` + `TO authenticated`
--   4. Composite FK `(category_id, user_id)` prevents cross-tenant category references
--   5. Explicit indexes on all foreign key and filter columns
--   6. Atomic AI monthly report quota reservation (`<= 3` per user per period)
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Shared updated_at trigger function
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. BUCKETS (Global read-only reference for the 4 core PORSI buckets)
-- -----------------------------------------------------------------------------
create table if not exists public.buckets (
  id text primary key check (id in ('needs', 'wants', 'savings', 'emergency')),
  name text not null,
  kind text not null check (kind in ('expense', 'accumulation')),
  sort_order smallint not null
);

insert into public.buckets (id, name, kind, sort_order)
values
  ('needs', 'Kebutuhan', 'expense', 1),
  ('wants', 'Keinginan', 'expense', 2),
  ('savings', 'Tabungan', 'accumulation', 3),
  ('emergency', 'Dana Darurat', 'accumulation', 4)
on conflict (id) do update
set
  name = excluded.name,
  kind = excluded.kind,
  sort_order = excluded.sort_order;

alter table public.buckets enable row level security;

grant select on public.buckets to anon, authenticated;

drop policy if exists "buckets_select_all" on public.buckets;
create policy "buckets_select_all"
  on public.buckets
  for select
  to anon, authenticated
  using (true);

-- -----------------------------------------------------------------------------
-- 3. USER_SETTINGS (1:1 per user)
-- -----------------------------------------------------------------------------
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  emergency_target_months smallint not null default 6 check (emergency_target_months between 1 and 24),
  emergency_target_amount bigint null check (emergency_target_amount is null or emergency_target_amount > 0),
  risk_profile text not null default 'moderate' check (risk_profile in ('conservative', 'moderate', 'aggressive')),
  default_needs_pct smallint not null default 50 check (default_needs_pct between 0 and 100),
  default_wants_pct smallint not null default 20 check (default_wants_pct between 0 and 100),
  default_savings_pct smallint not null default 20 check (default_savings_pct between 0 and 100),
  default_emergency_pct smallint not null default 10 check (default_emergency_pct between 0 and 100),
  timezone text not null default 'Asia/Jakarta' check (pg_catalog.char_length(pg_catalog.btrim(timezone)) between 1 and 64),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_settings_pct_sum_100 check (
    default_needs_pct + default_wants_pct + default_savings_pct + default_emergency_pct = 100
  )
);

drop trigger if exists set_user_settings_updated_at on public.user_settings;
create trigger set_user_settings_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

alter table public.user_settings enable row level security;
grant select, insert, update, delete on public.user_settings to authenticated;

drop policy if exists "user_settings_select_own" on public.user_settings;
create policy "user_settings_select_own"
  on public.user_settings for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_settings_insert_own" on public.user_settings;
create policy "user_settings_insert_own"
  on public.user_settings for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_settings_update_own" on public.user_settings;
create policy "user_settings_update_own"
  on public.user_settings for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_settings_delete_own" on public.user_settings;
create policy "user_settings_delete_own"
  on public.user_settings for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- 4. CATEGORIES (Per-user categories mapped to income or one of the 4 buckets)
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  bucket_id text null references public.buckets(id),
  name text not null check (pg_catalog.char_length(pg_catalog.btrim(name)) between 1 and 40),
  tx_kind text not null check (tx_kind in ('income', 'expense', 'transfer')),
  is_system_default boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  constraint categories_id_user_unique unique (id, user_id),
  constraint categories_kind_bucket_check check (
    (tx_kind = 'income' and bucket_id is null)
    or (tx_kind = 'expense' and bucket_id in ('needs', 'wants'))
    or (tx_kind = 'transfer' and bucket_id in ('savings', 'emergency'))
  )
);

create unique index if not exists categories_user_unique_name_idx
  on public.categories (user_id, tx_kind, coalesce(bucket_id, 'income'), lower(btrim(name)));

create index if not exists categories_user_kind_active_idx
  on public.categories (user_id, tx_kind)
  where is_archived = false;

create index if not exists categories_bucket_id_idx
  on public.categories (bucket_id);

alter table public.categories enable row level security;
grant select, insert, update, delete on public.categories to authenticated;

drop policy if exists "categories_select_own" on public.categories;
create policy "categories_select_own"
  on public.categories for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "categories_insert_own" on public.categories;
create policy "categories_insert_own"
  on public.categories for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "categories_update_own" on public.categories;
create policy "categories_update_own"
  on public.categories for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "categories_delete_own" on public.categories;
create policy "categories_delete_own"
  on public.categories for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- 5. MONTHLY_BUDGETS (Planned income & 4-bucket targets per YYYY-MM)
-- -----------------------------------------------------------------------------
create table if not exists public.monthly_budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period text not null check (period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  planned_income bigint not null default 0 check (planned_income >= 0),
  needs_budget bigint not null default 0 check (needs_budget >= 0),
  wants_budget bigint not null default 0 check (wants_budget >= 0),
  savings_target bigint not null default 0 check (savings_target >= 0),
  emergency_target bigint not null default 0 check (emergency_target >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint monthly_budgets_user_period_unique unique (user_id, period)
);

drop trigger if exists set_monthly_budgets_updated_at on public.monthly_budgets;
create trigger set_monthly_budgets_updated_at
  before update on public.monthly_budgets
  for each row execute function public.set_updated_at();

alter table public.monthly_budgets enable row level security;
grant select, insert, update, delete on public.monthly_budgets to authenticated;

drop policy if exists "monthly_budgets_select_own" on public.monthly_budgets;
create policy "monthly_budgets_select_own"
  on public.monthly_budgets for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "monthly_budgets_insert_own" on public.monthly_budgets;
create policy "monthly_budgets_insert_own"
  on public.monthly_budgets for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "monthly_budgets_update_own" on public.monthly_budgets;
create policy "monthly_budgets_update_own"
  on public.monthly_budgets for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "monthly_budgets_delete_own" on public.monthly_budgets;
create policy "monthly_budgets_delete_own"
  on public.monthly_budgets for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- 6. TRANSACTIONS (Cashflow & Accumulation Bucket Ledger)
-- -----------------------------------------------------------------------------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (
    type in (
      'income',
      'expense',
      'saving_deposit',
      'saving_withdraw',
      'emergency_deposit',
      'emergency_withdraw'
    )
  ),
  amount bigint not null check (amount > 0),
  bucket_id text null references public.buckets(id),
  category_id uuid not null,
  transaction_date date not null,
  note text not null default '' check (pg_catalog.char_length(note) <= 140),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transactions_category_user_fkey
    foreign key (category_id, user_id)
    references public.categories(id, user_id)
    on delete restrict,
  constraint transactions_type_bucket_check check (
    (type = 'income' and bucket_id is null)
    or (type = 'expense' and bucket_id in ('needs', 'wants'))
    or (type in ('saving_deposit', 'saving_withdraw') and bucket_id = 'savings')
    or (type in ('emergency_deposit', 'emergency_withdraw') and bucket_id = 'emergency')
  )
);

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, transaction_date desc, created_at desc);

create index if not exists transactions_user_bucket_date_idx
  on public.transactions (user_id, bucket_id, transaction_date);

create index if not exists transactions_category_user_idx
  on public.transactions (category_id, user_id);

create index if not exists transactions_bucket_id_idx
  on public.transactions (bucket_id);

drop trigger if exists set_transactions_updated_at on public.transactions;
create trigger set_transactions_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

alter table public.transactions enable row level security;
grant select, insert, update, delete on public.transactions to authenticated;

drop policy if exists "transactions_select_own" on public.transactions;
create policy "transactions_select_own"
  on public.transactions for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "transactions_insert_own" on public.transactions;
create policy "transactions_insert_own"
  on public.transactions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "transactions_update_own" on public.transactions;
create policy "transactions_update_own"
  on public.transactions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "transactions_delete_own" on public.transactions;
create policy "transactions_delete_own"
  on public.transactions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- 7. AI_MONTHLY_REPORTS (Cached Gemini Advisor Output + Tamper-Proof Quota)
-- -----------------------------------------------------------------------------
create table if not exists public.ai_monthly_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period text not null check (period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  generation_count smallint not null default 0 check (generation_count between 0 and 3),
  snapshot_hash text null,
  input_snapshot jsonb null,
  analysis_result jsonb null,
  model_name text null,
  generated_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ai_monthly_reports_user_period_unique unique (user_id, period)
);

drop trigger if exists set_ai_monthly_reports_updated_at on public.ai_monthly_reports;
create trigger set_ai_monthly_reports_updated_at
  before update on public.ai_monthly_reports
  for each row execute function public.set_updated_at();

-- Prevent direct client-side tampering that lowers generation_count via PostgREST
create or replace function public.guard_ai_report_quota()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.generation_count < old.generation_count
       and coalesce(pg_catalog.current_setting('porsi.allow_quota_rollback', true), '') <> 'on' then
      raise exception 'AI generation_count cannot be decreased directly';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_ai_monthly_reports_quota on public.ai_monthly_reports;
create trigger guard_ai_monthly_reports_quota
  before update on public.ai_monthly_reports
  for each row execute function public.guard_ai_report_quota();

alter table public.ai_monthly_reports enable row level security;
-- Note: DELETE is intentionally not granted to `authenticated` so users cannot delete
-- the report row to reset their monthly AI quota. Account deletion still cascades via FK.
grant select, insert, update on public.ai_monthly_reports to authenticated;

drop policy if exists "ai_reports_select_own" on public.ai_monthly_reports;
create policy "ai_reports_select_own"
  on public.ai_monthly_reports for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "ai_reports_insert_own" on public.ai_monthly_reports;
create policy "ai_reports_insert_own"
  on public.ai_monthly_reports for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "ai_reports_update_own" on public.ai_monthly_reports;
create policy "ai_reports_update_own"
  on public.ai_monthly_reports for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- 8. Atomic AI Quota Reservation RPC (Concurrency-safe, max 3/month)
-- -----------------------------------------------------------------------------
create or replace function public.reserve_ai_report_quota(
  p_period text,
  p_max_quota smallint default 3
)
returns smallint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_new_count smallint;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  insert into public.ai_monthly_reports (user_id, period, generation_count)
  values (v_uid, p_period, 1)
  on conflict (user_id, period) do update
    set generation_count = public.ai_monthly_reports.generation_count + 1,
        updated_at = pg_catalog.now()
    where public.ai_monthly_reports.generation_count < least(p_max_quota, 3::smallint)
  returning generation_count into v_new_count;

  if v_new_count is null then
    return -1::smallint;
  end if;

  return v_new_count;
end;
$$;

revoke execute on function public.reserve_ai_report_quota(text, smallint) from public, anon;
grant execute on function public.reserve_ai_report_quota(text, smallint) to authenticated;

-- Server-only rollback when upstream Gemini API returns 5xx/timeout before valid output
create or replace function public.release_ai_report_quota(
  p_user_id uuid,
  p_period text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_catalog.set_config('porsi.allow_quota_rollback', 'on', true);

  update public.ai_monthly_reports
  set generation_count = greatest(generation_count - 1, 0),
      updated_at = pg_catalog.now()
  where user_id = p_user_id
    and period = p_period
    and generation_count > 0;
end;
$$;

revoke execute on function public.release_ai_report_quota(uuid, text) from public, anon, authenticated;
grant execute on function public.release_ai_report_quota(uuid, text) to service_role;

-- -----------------------------------------------------------------------------
-- 9. Idempotent User Bootstrap (Settings + Default 4-Bucket Categories)
-- -----------------------------------------------------------------------------
create or replace function public.bootstrap_current_user()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  insert into public.user_settings (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  insert into public.categories (user_id, bucket_id, name, tx_kind, is_system_default)
  values
    -- Income categories
    (v_uid, null, 'Gaji & Upah', 'income', true),
    (v_uid, null, 'Bonus & THR', 'income', true),
    (v_uid, null, 'Freelance & Bisnis', 'income', true),
    (v_uid, null, 'Hasil Investasi', 'income', true),
    (v_uid, null, 'Pemasukan Lainnya', 'income', true),
    -- Needs (Kebutuhan)
    (v_uid, 'needs', 'Makan & Minum Pokok', 'expense', true),
    (v_uid, 'needs', 'Tempat Tinggal & Kos', 'expense', true),
    (v_uid, 'needs', 'Listrik, Air & Internet', 'expense', true),
    (v_uid, 'needs', 'Transportasi Rutin', 'expense', true),
    (v_uid, 'needs', 'Kesehatan & Obat', 'expense', true),
    (v_uid, 'needs', 'Tagihan Wajib', 'expense', true),
    -- Wants (Keinginan)
    (v_uid, 'wants', 'Nongkrong & Kopi', 'expense', true),
    (v_uid, 'wants', 'Hiburan & Streaming', 'expense', true),
    (v_uid, 'wants', 'Belanja & Hobi', 'expense', true),
    (v_uid, 'wants', 'Liburan & Jalan-jalan', 'expense', true),
    (v_uid, 'wants', 'Hadiah & Traktir', 'expense', true),
    -- Savings (Tabungan)
    (v_uid, 'savings', 'Tabungan Tujuan', 'transfer', true),
    (v_uid, 'savings', 'Modal Investasi Dingin', 'transfer', true),
    (v_uid, 'savings', 'Dana Wishlist', 'transfer', true),
    -- Emergency (Dana Darurat)
    (v_uid, 'emergency', 'Setoran Dana Darurat', 'transfer', true),
    (v_uid, 'emergency', 'Penarikan Darurat Mendesak', 'transfer', true)
  on conflict (user_id, tx_kind, coalesce(bucket_id, 'income'), lower(btrim(name)))
  do nothing;
end;
$$;

revoke execute on function public.bootstrap_current_user() from public, anon;
grant execute on function public.bootstrap_current_user() to authenticated;
