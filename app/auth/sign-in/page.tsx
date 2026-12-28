import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { auth, isBetterAuthConfigured } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to your Skiggo account." };

export default async function SignInPage() {
  if (!isBetterAuthConfigured()) {
    return <AuthForm mode="sign-in" initialError="Skiggo's new account service is not connected yet. Your existing account data is being preserved while the database connection is configured." />;
  }
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/dashboard");
  return <AuthForm mode="sign-in" />;
}
