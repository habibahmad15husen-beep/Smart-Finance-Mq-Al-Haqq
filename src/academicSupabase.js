import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Keep Akademik authentication separate from the Finance app session.
export const academicSupabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storageKey: 'mqku-academic-auth',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
