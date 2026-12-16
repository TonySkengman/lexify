import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

function configuredClient() {
  if (!url || !key?.startsWith('sb_publishable_')) return null;
  try {
    return createClient(url, key, { auth: { storageKey: 'lexify-auth', detectSessionInUrl: false } });
  } catch {
    return null;
  }
}

export const supabase = configuredClient();
