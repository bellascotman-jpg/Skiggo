import { createClient } from "@supabase/supabase-js";
import { authClient } from "@/lib/auth-client";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

export function createSupabaseBrowserClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Skiggo's data service is not configured.");
  }

  // Better Auth owns the session. Supabase receives its JWT only for database
  // authorization, so do not use @supabase/ssr's browser client here: that
  // client subscribes to Supabase Auth state, which is incompatible with the
  // custom accessToken option.
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    accessToken: async () => {
      const { data, error } = await authClient.token();
      if (error) return null;
      return data?.token ?? null;
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
