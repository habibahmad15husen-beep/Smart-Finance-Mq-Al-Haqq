-- SMART FINANCE MQ ALHAQQ
-- Database guru dan mukafaah untuk DUA lembaga.
-- Aman dijalankan ulang: memakai IF NOT EXISTS / DROP CONSTRAINT IF EXISTS.
-- Tidak menghapus data transaksi yang sudah ada.

-- A. DATA GURU
CREATE TABLE IF NOT EXISTS public.finance_teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.finance_institutions(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text,
  active boolean NOT NULL DEFAULT true,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- B. PENUGASAN GURU. Satu guru dapat mengajar beberapa kelas.
CREATE TABLE IF NOT EXISTS public.finance_teacher_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.finance_institutions(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES public.finance_teachers(id) ON DELETE CASCADE,
  class_level text NOT NULL,
  class_type text NOT NULL DEFAULT 'regular'
    CHECK (class_type IN ('regular','non_regular','semi_private')),
  duration_minutes integer,
  rate_amount numeric(14,2) NOT NULL CHECK (rate_amount > 0),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Penyesuaian bila tabel penugasan sudah dibuat dengan versi SQL sebelumnya.
ALTER TABLE public.finance_teacher_assignments
  ADD COLUMN IF NOT EXISTS class_type text NOT NULL DEFAULT 'regular';

ALTER TABLE public.finance_teacher_assignments
  DROP CONSTRAINT IF EXISTS finance_teacher_assignments_class_level_check;

ALTER TABLE public.finance_teacher_assignments
  DROP CONSTRAINT IF EXISTS finance_teacher_assignment_duration_check;

ALTER TABLE public.finance_teacher_assignments
  DROP CONSTRAINT IF EXISTS finance_teacher_assignments_class_type_check;

ALTER TABLE public.finance_teacher_assignments
  ADD CONSTRAINT finance_teacher_assignments_class_type_check
  CHECK (class_type IN ('regular','non_regular','semi_private'));

-- C. DAFTAR TARIF ACUAN PER LEMBAGA, LEVEL, JENIS KELAS, DAN DURASI.
CREATE TABLE IF NOT EXISTS public.finance_mukafaah_rate_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.finance_institutions(id) ON DELETE CASCADE,
  class_type text NOT NULL CHECK (class_type IN ('regular','non_regular','semi_private')),
  class_level text NOT NULL,
  duration_minutes integer,
  rate_amount numeric(14,2) NOT NULL CHECK (rate_amount > 0),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_mukafaah_rate_unique
ON public.finance_mukafaah_rate_rules
(institution_id, class_type, class_level, duration_minutes)
NULLS NOT DISTINCT;

-- D. CATATAN PERTEMUAN
CREATE TABLE IF NOT EXISTS public.finance_teacher_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.finance_institutions(id) ON DELETE CASCADE,
  assignment_id uuid NOT NULL REFERENCES public.finance_teacher_assignments(id) ON DELETE RESTRICT,
  session_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'completed'
    CHECK (status IN ('completed','cancelled')),
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- E. PEMBAYARAN MUKAFAAH PER GURU DAN PERIODE
CREATE TABLE IF NOT EXISTS public.finance_teacher_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.finance_institutions(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES public.finance_teachers(id) ON DELETE RESTRICT,
  period_month date NOT NULL,
  total_amount numeric(14,2) NOT NULL CHECK (total_amount >= 0),
  payment_date date,
  payment_method text CHECK (
    payment_method IS NULL OR lower(payment_method) IN ('cash','tunai','transfer')
  ),
  status text NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid','paid')),
  note text,
  transaction_id uuid REFERENCES public.finance_transactions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT finance_teacher_payment_period_first
    CHECK (EXTRACT(DAY FROM period_month) = 1)
);

-- F. RINCIAN PEMBAYARAN PER KELAS. Tarif disimpan sebagai snapshot histori.
CREATE TABLE IF NOT EXISTS public.finance_teacher_payment_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.finance_teacher_payments(id) ON DELETE CASCADE,
  assignment_id uuid REFERENCES public.finance_teacher_assignments(id) ON DELETE SET NULL,
  class_level text NOT NULL,
  class_type text NOT NULL DEFAULT 'regular',
  duration_minutes integer,
  sessions_count integer NOT NULL CHECK (sessions_count >= 0),
  rate_amount numeric(14,2) NOT NULL CHECK (rate_amount >= 0),
  subtotal numeric(14,2) NOT NULL CHECK (subtotal >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- G. INDEKS
CREATE INDEX IF NOT EXISTS idx_finance_teachers_institution
  ON public.finance_teachers(institution_id);
CREATE INDEX IF NOT EXISTS idx_finance_teacher_assignments_teacher
  ON public.finance_teacher_assignments(teacher_id);
CREATE INDEX IF NOT EXISTS idx_finance_teacher_sessions_assignment_date
  ON public.finance_teacher_sessions(assignment_id, session_date);
CREATE INDEX IF NOT EXISTS idx_finance_teacher_payments_institution_period
  ON public.finance_teacher_payments(institution_id, period_month);
CREATE INDEX IF NOT EXISTS idx_finance_teacher_payment_items_payment
  ON public.finance_teacher_payment_items(payment_id);

-- H. RLS AKTIF
ALTER TABLE public.finance_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_teacher_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_mukafaah_rate_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_teacher_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_teacher_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_teacher_payment_items ENABLE ROW LEVEL SECURITY;

-- Anggota lembaga dapat membaca; admin lembaga dapat mengelola.
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'finance_teachers',
    'finance_teacher_assignments',
    'finance_teacher_sessions',
    'finance_teacher_payments',
    'finance_mukafaah_rate_rules'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_member_select', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (public.is_finance_member(institution_id))',
      t || '_member_select', t
    );
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_admin_all', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.is_finance_admin(institution_id)) WITH CHECK (public.is_finance_admin(institution_id))',
      t || '_admin_all', t
    );
  END LOOP;
END $$;

-- Item pembayaran mengakses lembaga melalui tabel pembayaran induk.
DROP POLICY IF EXISTS finance_teacher_payment_items_member_select
  ON public.finance_teacher_payment_items;
CREATE POLICY finance_teacher_payment_items_member_select
ON public.finance_teacher_payment_items
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.finance_teacher_payments p
    WHERE p.id = payment_id
      AND public.is_finance_member(p.institution_id)
  )
);

DROP POLICY IF EXISTS finance_teacher_payment_items_admin_all
  ON public.finance_teacher_payment_items;
CREATE POLICY finance_teacher_payment_items_admin_all
ON public.finance_teacher_payment_items
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.finance_teacher_payments p
    WHERE p.id = payment_id
      AND public.is_finance_admin(p.institution_id)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.finance_teacher_payments p
    WHERE p.id = payment_id
      AND public.is_finance_admin(p.institution_id)
  )
);

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.finance_teachers,
  public.finance_teacher_assignments,
  public.finance_mukafaah_rate_rules,
  public.finance_teacher_sessions,
  public.finance_teacher_payments,
  public.finance_teacher_payment_items
TO authenticated;

-- I. TARIF BAKU MARKAZ QURAN KHAIRU UMMAH (kode lembaga L001).
INSERT INTO public.finance_mukafaah_rate_rules
  (institution_id, class_type, class_level, duration_minutes, rate_amount)
SELECT i.id, v.class_type, v.class_level, v.duration_minutes, v.rate_amount
FROM public.finance_institutions i
CROSS JOIN (VALUES
  ('regular','Iqro',NULL::integer,50000::numeric),
  ('regular','Pra Quran',NULL::integer,50000::numeric),
  ('regular','Qiroatul Quran',NULL::integer,50000::numeric),
  ('regular','Pra Tahfizh',NULL::integer,50000::numeric),
  ('regular','Tahfizh',90,70000::numeric),
  ('regular','Tahfizh',120,93000::numeric)
) AS v(class_type, class_level, duration_minutes, rate_amount)
WHERE i.code = 'L001'
AND NOT EXISTS (
  SELECT 1 FROM public.finance_mukafaah_rate_rules r
  WHERE r.institution_id = i.id
    AND r.class_type = v.class_type
    AND r.class_level = v.class_level
    AND r.duration_minutes IS NOT DISTINCT FROM v.duration_minutes
);

-- J. TARIF BAKU LTTQ AL HAQQ BERAU (kode lembaga L002).
INSERT INTO public.finance_mukafaah_rate_rules
  (institution_id, class_type, class_level, duration_minutes, rate_amount)
SELECT i.id, 'regular', v.class_level, v.duration_minutes, v.rate_amount
FROM public.finance_institutions i
CROSS JOIN (VALUES
  ('Asasi 1',30,25000::numeric),('Asasi 1',60,50000::numeric),('Asasi 1',90,75000::numeric),('Asasi 1',120,100000::numeric),
  ('Asasi 2',30,25000::numeric),('Asasi 2',60,50000::numeric),('Asasi 2',90,75000::numeric),('Asasi 2',120,100000::numeric),
  ('Tilawah Asasi',30,25000::numeric),('Tilawah Asasi',60,50000::numeric),('Tilawah Asasi',90,75000::numeric),('Tilawah Asasi',120,100000::numeric),
  ('Tamhidi',30,25000::numeric),('Tamhidi',60,50000::numeric),('Tamhidi',90,75000::numeric),('Tamhidi',120,100000::numeric),
  ('Tawasuthi',30,25000::numeric),('Tawasuthi',60,50000::numeric),('Tawasuthi',90,75000::numeric),('Tawasuthi',120,100000::numeric),
  ('Tilawah Tawasuthi',30,25000::numeric),('Tilawah Tawasuthi',60,50000::numeric),('Tilawah Tawasuthi',90,75000::numeric),('Tilawah Tawasuthi',120,100000::numeric),
  ('Idadi',30,25000::numeric),('Idadi',60,50000::numeric),('Idadi',90,75000::numeric),('Idadi',120,100000::numeric),
  ('Takmili',30,25000::numeric),('Takmili',60,50000::numeric),('Takmili',90,75000::numeric),('Takmili',120,100000::numeric),
  ('Tahsini',30,25000::numeric),('Tahsini',60,50000::numeric),('Tahsini',90,75000::numeric),('Tahsini',120,100000::numeric),
  ('Itqon',30,25000::numeric),('Itqon',60,50000::numeric),('Itqon',90,75000::numeric),('Itqon',120,100000::numeric)
) AS v(class_level, duration_minutes, rate_amount)
WHERE i.code = 'L002'
AND NOT EXISTS (
  SELECT 1 FROM public.finance_mukafaah_rate_rules r
  WHERE r.institution_id = i.id
    AND r.class_type = 'regular'
    AND r.class_level = v.class_level
    AND r.duration_minutes = v.duration_minutes
);

-- Tarif nonreguler dan semi privat diisi admin saat membuat penugasan:
-- rentang Rp50.000 s.d. Rp150.000 per pertemuan.
-- Kolom rate_amount memungkinkan nominal yang disepakati untuk setiap guru/kelas.
-- Satu guru boleh memiliki beberapa assignment dengan tarif yang berbeda.
