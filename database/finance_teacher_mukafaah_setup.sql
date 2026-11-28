-- SMART FINANCE MQ ALHAQQ
-- Setup data guru dan mukafaah berdasarkan kelas
-- Jalankan di Supabase SQL Editor setelah meninjau isi script.
-- Script menambah tabel/kolom; tidak menghapus transaksi lama.

-- 1. Data guru per lembaga
CREATE TABLE IF NOT EXISTS public.finance_teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.finance_institutions(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text,
  active boolean NOT NULL DEFAULT true,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Penugasan guru. Satu guru boleh memiliki beberapa kelas.
CREATE TABLE IF NOT EXISTS public.finance_teacher_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.finance_institutions(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES public.finance_teachers(id) ON DELETE CASCADE,
  class_level text NOT NULL CHECK (class_level IN ('Iqro','Pra Quran','Qiroatul Quran','Pra Tahfizh','Tahfizh')),
  duration_minutes integer,
  rate_amount numeric(14,2) NOT NULL CHECK (rate_amount > 0),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT finance_teacher_assignment_duration_check CHECK (
    (class_level = 'Tahfizh' AND duration_minutes IN (90,120))
    OR
    (class_level <> 'Tahfizh' AND duration_minutes IS NULL)
  )
);

-- 3. Catatan setiap pertemuan yang telah dilaksanakan
CREATE TABLE IF NOT EXISTS public.finance_teacher_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.finance_institutions(id) ON DELETE CASCADE,
  assignment_id uuid NOT NULL REFERENCES public.finance_teacher_assignments(id) ON DELETE RESTRICT,
  session_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','cancelled')),
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Pembayaran mukafaah per guru dan periode
CREATE TABLE IF NOT EXISTS public.finance_teacher_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.finance_institutions(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES public.finance_teachers(id) ON DELETE RESTRICT,
  period_month date NOT NULL,
  total_amount numeric(14,2) NOT NULL CHECK (total_amount >= 0),
  payment_date date,
  payment_method text CHECK (payment_method IS NULL OR lower(payment_method) IN ('cash','tunai','transfer')),
  status text NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid','paid')),
  note text,
  transaction_id uuid REFERENCES public.finance_transactions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT finance_teacher_payment_period_first CHECK (EXTRACT(DAY FROM period_month) = 1)
);

-- 5. Rincian snapshot pembayaran per kelas (tarif dan jumlah pertemuan saat dibayar)
CREATE TABLE IF NOT EXISTS public.finance_teacher_payment_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.finance_teacher_payments(id) ON DELETE CASCADE,
  assignment_id uuid REFERENCES public.finance_teacher_assignments(id) ON DELETE SET NULL,
  class_level text NOT NULL,
  duration_minutes integer,
  sessions_count integer NOT NULL CHECK (sessions_count >= 0),
  rate_amount numeric(14,2) NOT NULL CHECK (rate_amount >= 0),
  subtotal numeric(14,2) NOT NULL CHECK (subtotal >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indeks untuk pencarian berdasarkan lembaga, guru, dan periode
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

-- Pastikan RLS aktif
ALTER TABLE public.finance_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_teacher_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_teacher_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_teacher_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_teacher_payment_items ENABLE ROW LEVEL SECURITY;

-- Anggota lembaga boleh membaca; admin lembaga yang boleh mengubah data.
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'finance_teachers',
    'finance_teacher_assignments',
    'finance_teacher_sessions',
    'finance_teacher_payments'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_member_select', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (public.is_finance_member(institution_id))', t || '_member_select', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_admin_all', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.is_finance_admin(institution_id)) WITH CHECK (public.is_finance_admin(institution_id))', t || '_admin_all', t);
  END LOOP;
END $$;

-- Item pembayaran mengakses melalui payment -> institution.
DROP POLICY IF EXISTS finance_teacher_payment_items_member_select ON public.finance_teacher_payment_items;
CREATE POLICY finance_teacher_payment_items_member_select
ON public.finance_teacher_payment_items
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.finance_teacher_payments p
    WHERE p.id = payment_id
      AND public.is_finance_member(p.institution_id)
  )
);

DROP POLICY IF EXISTS finance_teacher_payment_items_admin_all ON public.finance_teacher_payment_items;
CREATE POLICY finance_teacher_payment_items_admin_all
ON public.finance_teacher_payment_items
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.finance_teacher_payments p
    WHERE p.id = payment_id
      AND public.is_finance_admin(p.institution_id)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.finance_teacher_payments p
    WHERE p.id = payment_id
      AND public.is_finance_admin(p.institution_id)
  )
);

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.finance_teachers,
  public.finance_teacher_assignments,
  public.finance_teacher_sessions,
  public.finance_teacher_payments,
  public.finance_teacher_payment_items
TO authenticated;

-- 6. Tarif awal sesuai ketentuan yang telah disepakati.
-- Tarif dimasukkan saat admin membuat penugasan guru:
-- Iqro 50000; Pra Quran 50000; Qiroatul Quran 50000;
-- Pra Tahfizh 50000; Tahfizh 90 menit 70000; Tahfizh 120 menit 93000.
-- Nilai tarif disimpan pada assignment agar histori tidak berubah saat tarif baru ditetapkan.
