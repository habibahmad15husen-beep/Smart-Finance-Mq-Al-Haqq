-- Smart Finance MQ Alhaqq: pemeriksaan struktur database (READ ONLY)
-- Jalankan di Supabase SQL Editor. Script ini hanya membaca metadata, tidak mengubah data.

select
  table_name,
  column_name,
  data_type,
  is_nullable,
  column_default
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'finance_institutions',
    'finance_members',
    'finance_categories',
    'finance_transactions',
    'finance_recurring_expenses',
    'finance_teachers',
    'finance_teacher_payments',
    'finance_opening_balances'
  )
order by table_name, ordinal_position;

-- Kebijakan RLS untuk tabel keuangan yang sudah ada.
select
  schemaname,
  tablename,
  policyname,
  roles,
  cmd,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename like 'finance_%'
order by tablename, policyname;

-- Status RLS tiap tabel.
select
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname like 'finance_%'
order by c.relname;
