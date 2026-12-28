import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to your Skiggo account." };

type SignInPageProps = { searchParams: Promise<{ error?: string }> };

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  const params = await searchParams;
  const initialError = params.error === "confirmation"
    ? "We couldn’t complete the email confirmation. Request a fresh confirmation email and open the new link."
    : "";
  return <AuthForm mode="sign-in" initialError={initialError} />;
}
