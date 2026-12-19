import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const respond = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const authEmail = (username: string) => `${username}@teachers.mqku.internal`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return respond({ error: "Method tidak diizinkan." }, 405);

  try {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return respond({ error: "Sesi admin tidak ditemukan." }, 401);

    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const userClient = createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: authData, error: authError } = await userClient.auth.getUser(token);
    if (authError || !authData.user) return respond({ error: "Sesi admin tidak valid." }, 401);

    const body = await req.json();
    const institutionId = String(body.institution_id || "");
    const teacherId = String(body.teacher_id || "");
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const action = String(body.action || "create");
    if (!institutionId || !teacherId) return respond({ error: "Lembaga dan pengajar wajib dipilih." }, 400);
    if (!/^[a-z0-9._-]{3,24}$/.test(username)) return respond({ error: "Username harus 3–24 karakter: huruf kecil, angka, titik, garis bawah, atau strip." }, 400);
    if (password.length < 10) return respond({ error: "Password minimal 10 karakter." }, 400);

    const { data: membership, error: membershipError } = await admin
      .from("academic_members").select("role")
      .eq("institution_id", institutionId).eq("user_id", authData.user.id).maybeSingle();
    if (membershipError || !membership || !["admin", "super_admin", "institution_admin"].includes(membership.role)) {
      return respond({ error: "Hanya admin Akademik lembaga yang boleh mengelola akun guru." }, 403);
    }

    const { data: teacher, error: teacherError } = await admin
      .from("academic_teachers").select("id, full_name, active, status")
      .eq("id", teacherId).eq("institution_id", institutionId).maybeSingle();
    if (teacherError || !teacher) return respond({ error: "Data pengajar tidak ditemukan." }, 404);
    if (!teacher.active || teacher.status !== "active") return respond({ error: "Akun hanya dapat dibuat untuk pengajar berstatus aktif." }, 400);

    const { data: link, error: linkError } = await admin
      .from("academic_teacher_accounts").select("user_id, username")
      .eq("institution_id", institutionId).eq("teacher_id", teacherId).maybeSingle();
    if (linkError) return respond({ error: "Gagal memeriksa akun pengajar." }, 500);

    if (action === "create") {
      if (link) return respond({ error: "Pengajar ini sudah memiliki akun. Gunakan reset password." }, 409);
      const { data: taken } = await admin.from("academic_teacher_accounts").select("id").eq("username", username).maybeSingle();
      if (taken) return respond({ error: "Username sudah digunakan." }, 409);

      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email: authEmail(username), password, email_confirm: true,
        user_metadata: {
          display_name: teacher.full_name, account_type: "academic_teacher",
          institution_id: institutionId, teacher_id: teacherId, username, must_change_password: true,
        },
      });
      if (createError || !created.user) return respond({ error: createError?.message || "Gagal membuat akun." }, 400);

      const { error: mapError } = await admin.from("academic_teacher_accounts").insert({
        institution_id: institutionId, teacher_id: teacherId, user_id: created.user.id, username,
      });
      if (mapError) {
        await admin.auth.admin.deleteUser(created.user.id);
        return respond({ error: mapError.message }, 400);
      }
      const { error: updateError } = await admin.from("academic_teachers")
        .update({ user_id: created.user.id, updated_at: new Date().toISOString() })
        .eq("id", teacherId).eq("institution_id", institutionId);
      if (updateError) {
        await admin.from("academic_teacher_accounts").delete().eq("user_id", created.user.id);
        await admin.auth.admin.deleteUser(created.user.id);
        return respond({ error: "Tautan profil gagal disimpan; akun dibatalkan." }, 500);
      }
      return respond({ success: true, action: "created", username, teacher_name: teacher.full_name, must_change_password: true });
    }

    if (action === "reset") {
      if (!link) return respond({ error: "Akun pengajar belum dibuat." }, 404);
      const { error: resetError } = await admin.auth.admin.updateUserById(link.user_id, {
        password,
        user_metadata: {
          display_name: teacher.full_name, account_type: "academic_teacher",
          institution_id: institutionId, teacher_id: teacherId, username: link.username, must_change_password: true,
        },
      });
      if (resetError) return respond({ error: resetError.message }, 400);
      return respond({ success: true, action: "reset", username: link.username, teacher_name: teacher.full_name, must_change_password: true });
    }
    return respond({ error: "Aksi tidak dikenal." }, 400);
  } catch {
    return respond({ error: "Terjadi kesalahan server." }, 500);
  }
});