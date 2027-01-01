-- Keep per-meeting material details aligned with the current checkbox selection.
-- Apply only after review; this file is not executed automatically.
CREATE OR REPLACE FUNCTION public.save_academic_daily_meeting_atomic(
  p_institution_id uuid,
  p_meeting_id uuid,
  p_attendance jsonb,
  p_readings jsonb,
  p_material_details jsonb,
  p_material_progress jsonb,
  p_complete boolean,
  p_teaching_mode text,
  p_online_meeting_url text
)
RETURNS void
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
  v_meeting public.academic_meetings%rowtype;
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Sesi login tidak valid. Silakan masuk kembali.';
  END IF;
  IF p_institution_id IS NULL OR p_meeting_id IS NULL THEN
    RAISE EXCEPTION 'Identitas lembaga atau pertemuan tidak valid.';
  END IF;
  IF p_teaching_mode IS NULL OR p_teaching_mode NOT IN ('online','offline') THEN
    RAISE EXCEPTION 'Mode pembelajaran tidak valid.';
  END IF;
  IF jsonb_typeof(coalesce(p_attendance,'[]'::jsonb)) <> 'array'
     OR jsonb_typeof(coalesce(p_readings,'[]'::jsonb)) <> 'array'
     OR jsonb_typeof(coalesce(p_material_details,'[]'::jsonb)) <> 'array'
     OR jsonb_typeof(coalesce(p_material_progress,'[]'::jsonb)) <> 'array' THEN
    RAISE EXCEPTION 'Format data pembelajaran tidak valid.';
  END IF;

  SELECT mt.* INTO v_meeting
  FROM public.academic_meetings mt
  WHERE mt.id = p_meeting_id AND mt.institution_id = p_institution_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pertemuan tidak ditemukan atau akses tidak diizinkan.';
  END IF;
  IF NOT (public.is_academic_admin(p_institution_id) OR public.is_academic_teacher_for_meeting(p_meeting_id)) THEN
    RAISE EXCEPTION 'Anda tidak memiliki akses untuk menyimpan pertemuan ini.';
  END IF;
  IF v_meeting.session_outcome = 'cancelled_no_replacement' THEN
    RAISE EXCEPTION 'Pertemuan dikunci karena izin guru telah disetujui admin.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.academic_teacher_absence_requests ar
    WHERE ar.institution_id = p_institution_id AND ar.requested_by = v_uid
      AND ar.status = 'approved' AND ar.resolution = 'no_replacement'
      AND v_meeting.class_id = ANY(ar.class_ids)
      AND v_meeting.meeting_date BETWEEN ar.start_date AND ar.end_date
  ) THEN
    RAISE EXCEPTION 'Pertemuan dikunci karena izin guru pada tanggal ini telah disetujui admin.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.academic_teacher_absence_requests ar
    WHERE ar.institution_id = p_institution_id AND ar.requested_by = v_uid
      AND ar.status = 'approved' AND ar.resolution = 'reschedule'
      AND ar.start_date = v_meeting.meeting_date
      AND v_meeting.class_id = ANY(ar.class_ids)
  ) THEN
    RAISE EXCEPTION 'Pertemuan ini sudah dialihkan oleh admin ke tanggal pengganti.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(coalesce(p_attendance,'[]'::jsonb)) AS x(student_id uuid,status text)
    WHERE x.student_id IS NULL OR x.status IS NULL
      OR x.status NOT IN ('present','excused','sick','absent')
      OR NOT EXISTS (
        SELECT 1 FROM public.academic_students s
        WHERE s.id = x.student_id AND s.institution_id = p_institution_id
          AND s.class_id = v_meeting.class_id
      )
  ) THEN
    RAISE EXCEPTION 'Data absensi berisi santri atau status yang tidak valid.';
  END IF;
  IF EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(coalesce(p_readings,'[]'::jsonb)) AS x(student_id uuid,score numeric)
    WHERE x.student_id IS NULL OR (x.score IS NOT NULL AND (x.score < 0 OR x.score > 100))
      OR NOT EXISTS (
        SELECT 1 FROM public.academic_students s
        WHERE s.id = x.student_id AND s.institution_id = p_institution_id
          AND s.class_id = v_meeting.class_id
      )
  ) THEN
    RAISE EXCEPTION 'Data penilaian berisi santri atau nilai yang tidak valid.';
  END IF;
  IF EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(coalesce(p_material_details,'[]'::jsonb)) AS x(curriculum_item_id uuid)
    WHERE x.curriculum_item_id IS NULL
      OR NOT EXISTS (
        SELECT 1 FROM public.academic_curriculum_items ci
        WHERE ci.id = x.curriculum_item_id AND ci.institution_id = p_institution_id
          AND ci.period_id = v_meeting.period_id
      )
  ) THEN
    RAISE EXCEPTION 'Materi pembelajaran tidak sesuai dengan lembaga atau periode pertemuan.';
  END IF;
  IF p_complete AND EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(coalesce(p_material_progress,'[]'::jsonb)) AS x(curriculum_item_id uuid)
    WHERE x.curriculum_item_id IS NULL
      OR NOT EXISTS (
        SELECT 1 FROM public.academic_curriculum_items ci
        WHERE ci.id = x.curriculum_item_id AND ci.institution_id = p_institution_id
          AND ci.period_id = v_meeting.period_id
      )
  ) THEN
    RAISE EXCEPTION 'Progres materi tidak sesuai dengan lembaga atau periode pertemuan.';
  END IF;

  INSERT INTO public.academic_attendance_records(institution_id,meeting_id,student_id,status,recorded_by_user_id)
  SELECT p_institution_id,p_meeting_id,x.student_id,x.status,v_uid
  FROM jsonb_to_recordset(coalesce(p_attendance,'[]'::jsonb)) AS x(student_id uuid,status text)
  ON CONFLICT(meeting_id,student_id) DO UPDATE
  SET institution_id = excluded.institution_id, status = excluded.status,
      recorded_by_user_id = excluded.recorded_by_user_id, updated_at = now();

  INSERT INTO public.academic_reading_evaluations(
    institution_id,meeting_id,student_id,subject,previous_position,current_position,
    score,correction_note,teacher_note,recorded_by_user_id
  )
  SELECT p_institution_id,p_meeting_id,x.student_id,x.subject,x.previous_position,
         x.current_position,x.score,x.correction_note,x.teacher_note,v_uid
  FROM jsonb_to_recordset(coalesce(p_readings,'[]'::jsonb)) AS x(
    student_id uuid,subject text,previous_position text,current_position text,
    score numeric,correction_note text,teacher_note text
  )
  ON CONFLICT(meeting_id,student_id,subject) DO UPDATE
  SET institution_id = excluded.institution_id, previous_position = excluded.previous_position,
      current_position = excluded.current_position, score = excluded.score,
      correction_note = excluded.correction_note, teacher_note = excluded.teacher_note,
      recorded_by_user_id = excluded.recorded_by_user_id, updated_at = now();

  -- Treat the submitted detail list as the authoritative selection for this meeting only.
  -- Empty selection removes all detail rows for this meeting; other meetings are untouched.
  DELETE FROM public.academic_meeting_material_details d
  WHERE d.meeting_id = p_meeting_id
    AND NOT EXISTS (
      SELECT 1
      FROM jsonb_to_recordset(coalesce(p_material_details,'[]'::jsonb)) AS x(curriculum_item_id uuid)
      WHERE x.curriculum_item_id = d.curriculum_item_id
    );

  INSERT INTO public.academic_meeting_material_details(
    institution_id,meeting_id,class_id,period_id,curriculum_item_id,
    topic,page_reference,teacher_note,recorded_by_user_id
  )
  SELECT p_institution_id,p_meeting_id,v_meeting.class_id,v_meeting.period_id,
         x.curriculum_item_id,x.topic,x.page_reference,x.teacher_note,v_uid
  FROM jsonb_to_recordset(coalesce(p_material_details,'[]'::jsonb)) AS x(
    curriculum_item_id uuid,topic text,page_reference text,teacher_note text
  )
  ON CONFLICT(meeting_id,curriculum_item_id) DO UPDATE
  SET topic = excluded.topic, page_reference = excluded.page_reference,
      teacher_note = excluded.teacher_note, recorded_by_user_id = excluded.recorded_by_user_id,
      updated_at = now();

  IF p_complete THEN
    INSERT INTO public.academic_class_material_progress(
      institution_id,class_id,period_id,curriculum_item_id,meeting_id,recorded_by_user_id
    )
    SELECT p_institution_id,v_meeting.class_id,v_meeting.period_id,
           x.curriculum_item_id,p_meeting_id,v_uid
    FROM jsonb_to_recordset(coalesce(p_material_progress,'[]'::jsonb)) AS x(curriculum_item_id uuid)
    ON CONFLICT(class_id,period_id,curriculum_item_id) DO UPDATE
    SET meeting_id = excluded.meeting_id, recorded_by_user_id = excluded.recorded_by_user_id;
  END IF;

  UPDATE public.academic_meetings
  SET status = CASE WHEN p_complete THEN 'completed' ELSE 'draft' END,
      session_outcome = CASE WHEN p_complete THEN 'held' ELSE coalesce(v_meeting.session_outcome,'scheduled') END,
      last_taught_by_user_id = v_uid,
      teaching_mode = p_teaching_mode,
      online_meeting_url = CASE WHEN p_teaching_mode = 'online' THEN nullif(btrim(p_online_meeting_url),'') ELSE NULL END,
      updated_at = now()
  WHERE id = p_meeting_id AND institution_id = p_institution_id;
END;
$function$;
