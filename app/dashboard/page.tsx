import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import WorkspaceDashboard from "@/components/workspace-dashboard";
import { auth, authDatabasePool, isBetterAuthConfigured } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Your workspace",
  description: "Manage your Skiggo customer and professional account.",
};

export default async function DashboardPage() {
  if (!isBetterAuthConfigured()) redirect("/auth/sign-in");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/auth/sign-in?next=%2Fdashboard");

  // The Better Auth session is the identity authority. Read the matching
  // profile through the restricted server DB role using that verified UUID.
  // This avoids relying on a second Supabase JWT/RLS round-trip to render the
  // first authenticated page.
  const profileResult = await authDatabasePool.query<{
    full_name: string | null;
    account_type: string | null;
  }>(
    "select full_name, account_type from public.profiles where id = $1::uuid limit 1",
    [session.user.id],
  );
  const profile = profileResult.rows[0];

  if (!profile) {
    return (
      <main className="container" style={{ padding: "70px 0" }}>
        <h1>We couldn’t load your account profile.</h1>
        <p className="muted">Your login may be valid, but Skiggo could not find the matching member profile. Please sign out and try again. If this continues, contact support.</p>
      </main>
    );
  }

  const providerResult = await authDatabasePool.query<{
    business_name: string;
    verification_status: "pending" | "verified" | "rejected" | "suspended";
  }>(
    "select business_name, verification_status from public.provider_profiles where id = $1::uuid limit 1",
    [session.user.id],
  );
  const providerProfile = providerResult.rows[0] ?? null;

  return (
    <WorkspaceDashboard
      userId={session.user.id}
      email={session.user.email}
      fullName={profile.full_name ?? session.user.name ?? ""}
      initialAccountType={profile.account_type === "provider" ? "provider" : "customer"}
      providerProfile={providerProfile}
    />
  );
}
