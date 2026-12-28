import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { auth, isBetterAuthConfigured } from "@/lib/auth";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies.
        }
      },
    },
    accessToken: async () => {
      if (!isBetterAuthConfigured()) return null;
      const token = await auth.api.getToken({ headers: await headers() });
      return token?.token ?? null;
    },
  });
}
