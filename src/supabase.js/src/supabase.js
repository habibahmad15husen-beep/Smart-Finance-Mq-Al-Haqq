import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Finance must keep its own Supabase session storage. The same Supabase
// project is also used by other MQKU apps, so the default storage key can
// cause one app's login to replace another app's active user session when
// they share an origin.
export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY,
  {
    auth: {
      storageKey: 'mqku-finance-auth-token',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);
