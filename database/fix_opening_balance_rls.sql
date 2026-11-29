-- Perbaikan izin menyimpan saldo awal lembaga.
-- Jalankan sekali di Supabase SQL Editor pada project Smart Finance.
-- Admin hanya dapat mengubah data lembaga yang memang menjadi anggotanya.

drop policy if exists "finance_institutions_admin_update" on public.finance_institutions;

create policy "finance_institutions_admin_update"
on public.finance_institutions
for update
to authenticated
using (public.is_finance_admin(id))
with check (public.is_finance_admin(id));

-- Verifikasi policy update sudah terpasang.
select policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename = 'finance_institutions'
  and cmd = 'UPDATE';
