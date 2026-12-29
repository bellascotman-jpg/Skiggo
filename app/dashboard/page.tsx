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

  // The session is verified by Better Auth before the database transaction.
  // Set a transaction-local identity claim so the restricted DB role can read
  // only this member's own profile rows under RLS.
  const client = await authDatabasePool.connect();
  let profile: { full_name: string | null; account_type: string | null } | undefined;
  let providerProfile: {
    business_name: string;
    verification_status: "pending" | "verified" | "rejected" | "suspended";
  } | null = null;

  try {
    await client.query("begin");
    await client.query(
      "select set_config('app.skiggo_user_id', $1, true)",
      [session.user.id],
    );

    const profileResult = await client.query<{
      full_name: string | null;
      account_type: string | null;
    }>(
      "select full_name, account_type from public.profiles where id = $1::uuid limit 1",
      [session.user.id],
    );
    profile = profileResult.rows[0];

    if (profile) {
      const providerResult = await client.query<{
        business_name: string;
        verification_status: "pending" | "verified" | "rejected" | "suspended";
      }>(
        "select business_name, verification_status from public.provider_profiles where id = $1::uuid limit 1",
        [session.user.id],
      );
      providerProfile = providerResult.rows[0] ?? null;
    }

    await client.query("commit");
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }

  if (!profile) {
    return (
      <main className="container" style={{ padding: "70px 0" }}>
        <h1>We couldn’t load your account profile.</h1>
        <p className="muted">Your login may be valid, but Skiggo could not find the matching member profile. Please sign out and try again. If this continues, contact support.</p>
      </main>
    );
  }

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
