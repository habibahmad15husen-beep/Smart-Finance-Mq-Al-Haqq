-- Rapor Lintas Jenjang: isolated academic report identity and signature storage.
-- This migration is prepared on the feature branch only; it is not applied to Production.

create table if not exists public.academic_report_settings (
  institution_id uuid primary key references public.finance_institutions(id) on delete cascade,
  leader_name text not null default '',
  leader_signature_path text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

alter table public.academic_report_settings enable row level security;

drop policy if exists academic_report_settings_member_select on public.academic_report_settings;
create policy academic_report_settings_member_select
  on public.academic_report_settings for select to authenticated
  using (exists (
    select 1 from public.academic_members am
    where am.institution_id = academic_report_settings.institution_id
      and am.user_id = auth.uid()
  ));

drop policy if exists academic_report_settings_admin_manage on public.academic_report_settings;
create policy academic_report_settings_admin_manage
  on public.academic_report_settings for all to authenticated
  using (public.is_academic_admin(institution_id))
  with check (public.is_academic_admin(institution_id));

create table if not exists public.academic_teacher_report_signatures (
  institution_id uuid not null references public.finance_institutions(id) on delete cascade,
  teacher_id uuid not null references public.academic_teachers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  signature_path text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  primary key (institution_id, teacher_id),
  unique (institution_id, user_id)
);

alter table public.academic_teacher_report_signatures enable row level security;

drop policy if exists academic_teacher_report_signatures_member_select on public.academic_teacher_report_signatures;
create policy academic_teacher_report_signatures_member_select
  on public.academic_teacher_report_signatures for select to authenticated
  using (exists (
    select 1 from public.academic_members am
    where am.institution_id = academic_teacher_report_signatures.institution_id
      and am.user_id = auth.uid()
  ));

drop policy if exists academic_teacher_report_signatures_admin_manage on public.academic_teacher_report_signatures;
create policy academic_teacher_report_signatures_admin_manage
  on public.academic_teacher_report_signatures for all to authenticated
  using (public.is_academic_admin(institution_id))
  with check (public.is_academic_admin(institution_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('academic-report-signatures', 'academic-report-signatures', false, 1048576, array['image/png'])
on conflict (id) do nothing;

drop policy if exists academic_report_signatures_member_read on storage.objects;
create policy academic_report_signatures_member_read
  on storage.objects for select to authenticated
  using (
    bucket_id = 'academic-report-signatures'
    and exists (
      select 1 from public.academic_members am
      where am.institution_id::text = split_part(name, '/', 1)
        and am.user_id = auth.uid()
    )
  );

drop policy if exists academic_report_signatures_admin_insert on storage.objects;
create policy academic_report_signatures_admin_insert
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'academic-report-signatures'
    and exists (select 1 from public.finance_institutions fi where fi.id::text = split_part(name, '/', 1) and public.is_academic_admin(fi.id))
  );

drop policy if exists academic_report_signatures_admin_update on storage.objects;
create policy academic_report_signatures_admin_update
  on storage.objects for update to authenticated
  using (
    bucket_id = 'academic-report-signatures'
    and exists (select 1 from public.finance_institutions fi where fi.id::text = split_part(name, '/', 1) and public.is_academic_admin(fi.id))
  )
  with check (
    bucket_id = 'academic-report-signatures'
    and exists (select 1 from public.finance_institutions fi where fi.id::text = split_part(name, '/', 1) and public.is_academic_admin(fi.id))
  );

drop policy if exists academic_report_signatures_admin_delete on storage.objects;
create policy academic_report_signatures_admin_delete
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'academic-report-signatures'
    and exists (select 1 from public.finance_institutions fi where fi.id::text = split_part(name, '/', 1) and public.is_academic_admin(fi.id))
  );
