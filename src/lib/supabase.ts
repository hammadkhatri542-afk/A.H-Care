import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Access client environment variables in Vite
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Checks if Supabase credentials are configured with non-placeholder values
 */
export const isSupabaseConfigured = (): boolean => {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  if (supabaseUrl.includes('your-project-id') || supabaseAnonKey.includes('your-anon-key')) return false;
  try {
    const parsed = new URL(supabaseUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Singleton Supabase client instance.
 * Notice: Only the public Anon Key is used on the client.
 * The Service Role key is NEVER exposed in frontend code!
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

if (!isSupabaseConfigured()) {
  console.info(
    'A.H Garments Notice: Supabase credentials not detected or using placeholder values. Local atelier persistence and in-memory fallback active. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment variables to enable live Supabase cloud sync.'
  );
}
