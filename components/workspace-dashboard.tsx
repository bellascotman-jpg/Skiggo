"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BriefcaseBusiness, ClipboardList, Compass, LoaderCircle, PlusCircle, UserRound, Wrench } from "lucide-react";
import SignOutButton from "@/components/sign-out-button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AccountType = "customer" | "provider";
type Props = {
  userId: string;
  email: string;
  fullName: string;
  initialAccountType: AccountType;
  providerProfile: { business_name: string; verification_status: "pending" | "verified" | "rejected" | "suspended" } | null;
};

export default function WorkspaceDashboard({ userId, email, fullName, initialAccountType, providerProfile }: Props) {
  const router = useRouter();
  const [accountType, setAccountType] = useState<AccountType>(initialAccountType);
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function switchAccountType(next: AccountType) {
    if (next === accountType || switching) return;
    setSwitching(true);
    setError("");
    setNotice("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ account_type: next })
        .eq("id", userId);
      if (updateError) throw updateError;
      setAccountType(next);
      setNotice(next === "provider"
        ? "Professional mode is active. Complete your professional profile to start offering services."
        : "Customer mode is active. You can now post and manage service requests.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't change your account mode. Please try again.");
    } finally {
      setSwitching(false);
    }
  }

  const firstName = fullName.trim().split(/\s+/)[0] || "there";
  const providerReady = Boolean(providerProfile);
  const status = providerProfile?.verification_status ?? "profile not started";

  return (
    <main style={{ minHeight: "100vh", background: "#f7faf7" }}>
      <header style={{ background: "#fff", borderBottom: "1px solid var(--line)" }}>
        <div className="container" style={{ minHeight: 72, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 9, fontWeight: 900, fontSize: 23, letterSpacing: "-1px" }}>
            <span style={{ display: "grid", placeItems: "center", width: 35, height: 35, borderRadius: 10, background: "var(--brand)", color: "#fff" }}>S</span>skiggo
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className="muted" style={{ fontSize: 12, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis" }}>{email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <section className="container" style={{ maxWidth: 1120, padding: "38px 0 72px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 20, flexWrap: "wrap", marginBottom: 25 }}>
          <div>
            <div className="eyebrow">Your Skiggo workspace</div>
            <h1 style={{ fontSize: "clamp(2rem,5vw,3.25rem)", letterSpacing: "-.06em", lineHeight: 1.08, margin: "9px 0" }}>Welcome, {firstName}.</h1>
            <p className="muted" style={{ margin: 0, lineHeight: 1.7 }}>Manage your activity and choose how you want to use Skiggo.</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", padding: 5, background: "#eaf1eb", borderRadius: 13 }}>
            <button type="button" onClick={() => void switchAccountType("customer")} disabled={switching} aria-pressed={accountType === "customer"} style={{ display: "inline-flex", alignItems: "center", gap: 7, border: 0, borderRadius: 9, padding: "11px 14px", background: accountType === "customer" ? "#fff" : "transparent", color: accountType === "customer" ? "var(--ink)" : "var(--muted)", boxShadow: accountType === "customer" ? "0 2px 8px #173b2410" : "none", fontWeight: 800, cursor: switching ? "wait" : "pointer" }}>
              <UserRound size={16}/> Customer
            </button>
            <button type="button" onClick={() => void switchAccountType("provider")} disabled={switching} aria-pressed={accountType === "provider"} style={{ display: "inline-flex", alignItems: "center", gap: 7, border: 0, borderRadius: 9, padding: "11px 14px", background: accountType === "provider" ? "#fff" : "transparent", color: accountType === "provider" ? "var(--ink)" : "var(--muted)", boxShadow: accountType === "provider" ? "0 2px 8px #173b2410" : "none", fontWeight: 800, cursor: switching ? "wait" : "pointer" }}>
              <BriefcaseBusiness size={16}/> Seller / Professional
            </button>
            {switching && <LoaderCircle size={16} className="muted"/>}
          </div>
        </div>

        {error && <p role="alert" style={{ padding: 13, borderRadius: 11, background: "#fff0ef", color: "#a12620", fontSize: 13 }}>{error}</p>}
        {notice && <p role="status" style={{ padding: 13, borderRadius: 11, background: "#edf9f0", color: "#17603f", fontSize: 13 }}>{notice}</p>}

        {accountType === "customer" ? (
          <>
            <div style={{ padding: "clamp(22px,4vw,34px)", borderRadius: 20, background: "linear-gradient(120deg,#173e27,#245b36)", color: "#fff", marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 850, letterSpacing: ".13em", color: "#bde6c6" }}>CUSTOMER ACCOUNT</div>
              <h2 style={{ fontSize: "clamp(1.45rem,3vw,2rem)", letterSpacing: "-.04em", margin: "10px 0 8px" }}>What can we help you get done?</h2>
              <p style={{ margin: 0, color: "#e1efe4", lineHeight: 1.7, maxWidth: 650, fontSize: 14 }}>Browse service categories, post a request and manage the responses you receive from professionals.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,245px),1fr))", gap: 14 }}>
              <DashboardCard icon={<PlusCircle size={22}/>} title="Post a service request" description="Tell professionals what you need, where you need it and your expected budget." href="/requests/new" action="Create request"/>
              <DashboardCard icon={<ClipboardList size={22}/>} title="My requests" description="Review your requests and keep track of their status and professional responses." href="/requests" action="View my requests"/>
              <DashboardCard icon={<Compass size={22}/>} title="Explore services" description="Browse the service catalogue and find the right category for your job." href="/services" action="Browse services"/>
            </div>
          </>
        ) : (
          <>
            <div style={{ padding: "clamp(22px,4vw,34px)", borderRadius: 20, background: "linear-gradient(120deg,#173e27,#245b36)", color: "#fff", marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 850, letterSpacing: ".13em", color: "#bde6c6" }}>PROFESSIONAL ACCOUNT</div>
              <h2 style={{ fontSize: "clamp(1.45rem,3vw,2rem)", letterSpacing: "-.04em", margin: "10px 0 8px" }}>{providerProfile?.business_name || "Set up your professional profile"}</h2>
              <p style={{ margin: 0, color: "#e1efe4", lineHeight: 1.7, maxWidth: 650, fontSize: 14 }}>
                {providerReady ? "Your professional profile is saved. Complete verification before publishing services or sending quotes." : "Add your business details, experience and service area to start building your professional presence on Skiggo."}
              </p>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 17, padding: "7px 11px", borderRadius: 30, background: "#ffffff1c", color: "#fff", fontSize: 12, fontWeight: 800, textTransform: "capitalize" }}>Profile status: {status.replace(/_/g, " ")}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,245px),1fr))", gap: 14 }}>
              <DashboardCard icon={<UserRound size={22}/>} title="Professional profile" description={providerReady ? "Review and update your business details and service area." : "Create the profile customers will use to understand your services."} href="/provider/onboarding" action={providerReady ? "Manage profile" : "Complete profile"}/>
              <DashboardCard icon={<Wrench size={22}/>} title="My services" description="Create service listings, save drafts and manage published services." href="/provider/services" action="Manage services"/>
              <DashboardCard icon={<ClipboardList size={22}/>} title="Customer requests" description="Review open jobs and respond when your professional profile is eligible." href="/provider/requests" action="View requests"/>
            </div>
          </>
        )}

        <div style={{ marginTop: 24, padding: 18, border: "1px solid var(--line)", borderRadius: 15, background: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 15, flexWrap: "wrap" }}>
          <div><strong style={{ fontSize: 14 }}>One Skiggo account. Customer and seller modes in one account.</strong><p className="muted" style={{ fontSize: 12, lineHeight: 1.6, margin: "5px 0 0" }}>Switch between customer and professional mode at any time. Professional verification is still required before you can publish services or quote on jobs.</p></div>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--brand)", fontSize: 13, fontWeight: 800 }}>Visit Skiggo <ArrowRight size={15}/></Link>
        </div>
      </section>
    </main>
  );
}

function DashboardCard({ icon, title, description, href, action }: { icon: React.ReactNode; title: string; description: string; href: string; action: string }) {
  return (
    <article style={{ border: "1px solid var(--line)", borderRadius: 17, padding: 22, background: "#fff", display: "flex", flexDirection: "column", minHeight: 220 }}>
      <span style={{ width: 45, height: 45, display: "grid", placeItems: "center", borderRadius: 13, background: "#eaf7ee", color: "var(--brand)", marginBottom: 17 }}>{icon}</span>
      <h3 style={{ fontSize: 17, margin: "0 0 8px", letterSpacing: "-.02em" }}>{title}</h3>
      <p className="muted" style={{ fontSize: 13, lineHeight: 1.7, margin: "0 0 18px" }}>{description}</p>
      <Link href={href} className="btn btn-outline" style={{ marginTop: "auto", minHeight: 40, justifyContent: "center" }}>{action} <ArrowRight size={15}/></Link>
    </article>
  );
}
