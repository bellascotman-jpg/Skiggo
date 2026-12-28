import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { isBetterAuthConfigured } from "@/lib/auth";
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
      const requestHeaders = await headers();
      const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
      // Only call back into this Skiggo Vercel deployment. Never construct a
      // server-side fetch from an arbitrary Host header.
      if (!host || !/^skiggo(?:-[a-z0-9-]+)?-bellascotman-7762\.vercel\.app$|^skiggo\.vercel\.app$/i.test(host)) {
        return null;
      }
      const protocol = requestHeaders.get("x-forwarded-proto") === "http" ? "http" : "https";
      const response = await fetch(new URL("/api/auth/token", `${protocol}://${host}`), {
        headers: { cookie: requestHeaders.get("cookie") ?? "" },
        cache: "no-store",
      });
      if (!response.ok) return null;
      const result = await response.json() as { token?: string };
      return result.token ?? null;
    },
  });
}
