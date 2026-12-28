import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import WorkspaceDashboard from "@/components/workspace-dashboard";
import { auth, isBetterAuthConfigured } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Your workspace",
  description: "Manage your Skiggo customer and professional account.",
};

export default async function DashboardPage() {
  if (!isBetterAuthConfigured()) redirect("/auth/sign-in");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/auth/sign-in?next=%2Fdashboard");

  const supabase = await createSupabaseServerClient();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name,account_type")
    .eq("id", session.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return (
      <main className="container" style={{ padding: "70px 0" }}>
        <h1>We couldn’t load your account profile.</h1>
        <p className="muted">Your login may be valid, but Skiggo could not find the matching member profile. Please sign out and try again. If this continues, contact support.</p>
      </main>
    );
  }

  const { data: providerProfile } = await supabase
    .from("provider_profiles")
    .select("business_name,verification_status")
    .eq("id", session.user.id)
    .maybeSingle();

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
