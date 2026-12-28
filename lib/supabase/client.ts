import { createBrowserClient } from "@supabase/ssr";
import { authClient } from "@/lib/auth-client";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

export function createSupabaseBrowserClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Skiggo's data service is not configured.");
  }

  return createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    accessToken: async () => {
      const { data, error } = await authClient.token();
      if (error) return null;
      return data?.token ?? null;
    },
  });
}
