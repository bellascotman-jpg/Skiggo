"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight, ArrowUpRight, BriefcaseBusiness, Check, ChevronRight,
  ClipboardList, Compass, LoaderCircle, Plus, ShieldCheck, Sparkles,
  UserRound, Wrench, MapPin, Package, CarFront,
} from "lucide-react";
import SignOutButton from "@/components/sign-out-button";
import { changeWorkspaceMode } from "@/app/dashboard/actions";

type AccountType = "customer" | "provider";
type Props = {
  userId: string;
  email: string;
  fullName: string;
  initialAccountType: AccountType;
  providerProfile: { business_name: string; verification_status: "pending" | "verified" | "rejected" | "suspended" } | null;
};

export default function WorkspaceDashboard({ email, fullName, initialAccountType, providerProfile }: Props) {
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
      const result = await changeWorkspaceMode(next);
      if (!result.ok) throw new Error(result.error);
      setAccountType(next);
      setNotice(next === "provider"
        ? "Seller workspace is active. Finish your professional profile to start offering services."
        : "Buyer workspace is active. You can now explore services and manage requests.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't switch workspace. Please try again.");
    } finally {
      setSwitching(false);
    }
  }

  const firstName = fullName.trim().split(/\\s+/)[0] || "there";
  const providerReady = Boolean(providerProfile);
  const status = providerProfile?.verification_status ?? "not started";

  return (
    <main className="workspace-page">
      <header className="workspace-header">
        <div className="workspace-header-inner">
          <Link href="/" className="workspace-brand"><span className="workspace-brand-mark">S</span><span>skiggo<small>YOUR LOCAL LIFE, CONNECTED</small></span></Link>
          <div className="workspace-header-actions"><span className="workspace-email">{email}</span><Link href="/" className="workspace-home-link">Explore Skiggo <ArrowUpRight size={15}/></Link><SignOutButton /></div>
        </div>
      </header>

      <div className="workspace-main">
        <section className="workspace-welcome">
          <div>
            <div className="workspace-eyebrow"><Sparkles size={13}/> YOUR PERSONAL WORKSPACE</div>
            <h1>Good to see you, {firstName}.</h1>
            <p>One account. Two ways to get things done.</p>
          </div>
          <div className="workspace-switch-wrap">
            <span className="workspace-switch-label">I want to</span>
            <div className="workspace-switch" role="group" aria-label="Choose workspace">
              <button type="button" onClick={() => void switchAccountType("customer")} disabled={switching} aria-pressed={accountType === "customer"} className={accountType === "customer" ? "is-active" : ""}><UserRound size={16}/> Buy / Book</button>
              <button type="button" onClick={() => void switchAccountType("provider")} disabled={switching} aria-pressed={accountType === "provider"} className={accountType === "provider" ? "is-active" : ""}><BriefcaseBusiness size={16}/> Sell / Offer</button>
            </div>
            {switching && <span className="workspace-switching"><LoaderCircle size={13}/> Switching workspace…</span>}
          </div>
        </section>

        {error && <div className="workspace-alert workspace-alert-error" role="alert">{error}</div>}
        {notice && <div className="workspace-alert workspace-alert-success" role="status"><Check size={16}/>{notice}</div>}

        {accountType === "customer" ? (
          <>
            <section className="workspace-hero workspace-hero-buyer">
              <div className="workspace-hero-copy">
                <span className="workspace-kicker">BUYER WORKSPACE</span>
                <h2>What do you need<br/>taken care of today?</h2>
                <p>Find a local professional, share what you need and keep every request organised in one place.</p>
                <Link href="/requests/new" className="workspace-primary-action">Post a request <ArrowRight size={16}/></Link>
              </div>
              <div className="workspace-hero-art" aria-hidden="true"><span className="workspace-orbit orbit-one"/><span className="workspace-orbit orbit-two"/><div className="workspace-art-tile tile-pin"><MapPin size={23}/><small>LOCAL HELP</small></div><div className="workspace-art-tile tile-package"><Package size={25}/><small>DELIVERY</small></div><div className="workspace-art-tile tile-car"><CarFront size={25}/><small>GET MOVING</small></div></div>
            </section>
            <div className="workspace-section-heading"><div><span>YOUR ACTIVITY</span><h2>Make your next move</h2></div><span className="workspace-section-note">Your account, all in one place</span></div>
            <section className="workspace-action-grid">
              <WorkspaceCard icon={<Plus size={20}/>} eyebrow="GET STARTED" title="Post a request" description="Describe the job, add your location and let professionals understand what you need." href="/requests/new" action="Create request" />
              <WorkspaceCard icon={<ClipboardList size={20}/>} eyebrow="STAY IN CONTROL" title="My requests" description="Check the status of your requests and review professional responses." href="/requests" action="View requests" />
              <WorkspaceCard icon={<Compass size={20}/>} eyebrow="DISCOVER" title="Explore services" description="Browse available skilled-service categories in the Skiggo marketplace." href="/services" action="Browse services" />
            </section>
          </>
        ) : (
          <>
            <section className="workspace-hero workspace-hero-seller">
              <div className="workspace-hero-copy">
                <span className="workspace-kicker">SELLER / PROFESSIONAL WORKSPACE</span>
                <h2>{providerProfile?.business_name || "Turn your skills into opportunities."}</h2>
                <p>{providerReady ? "Your professional profile is saved. Complete verification to unlock service publishing and customer quotes." : "Build your professional presence, list the services you offer and connect with customers around Onitsha."}</p>
                <Link href="/provider/onboarding" className="workspace-primary-action"> {providerReady ? "Manage profile" : "Set up seller profile"} <ArrowRight size={16}/></Link>
              </div>
              <div className="workspace-seller-status"><div className="seller-status-icon"><ShieldCheck size={28}/></div><span>PROFILE STATUS</span><strong>{status.replace(/_/g, " ")}</strong><small>Verification is required before publishing or quoting.</small></div>
            </section>
            <div className="workspace-section-heading"><div><span>YOUR BUSINESS</span><h2>Manage your presence</h2></div><span className="workspace-section-note">Build trust. Win the right work.</span></div>
            <section className="workspace-action-grid">
              <WorkspaceCard icon={<UserRound size={20}/>} eyebrow="YOUR IDENTITY" title="Professional profile" description="Add your business name, experience, contact details and service area." href="/provider/onboarding" action={providerReady ? "Edit profile" : "Complete profile"} />
              <WorkspaceCard icon={<Wrench size={20}/>} eyebrow="YOUR OFFERING" title="My services" description="Create service listings and manage the work you want customers to find." href="/provider/services" action="Manage services" />
              <WorkspaceCard icon={<ClipboardList size={20}/>} eyebrow="NEW OPPORTUNITIES" title="Customer requests" description="Review customer needs and respond when your profile is eligible." href="/provider/requests" action="View opportunities" />
            </section>
          </>
        )}

        <footer className="workspace-footer"><div><strong>Need a different view?</strong><p>Switch between buyer and seller at any time using the control above.</p></div><Link href="/">Back to Skiggo <ArrowUpRight size={15}/></Link></footer>
      </div>
    </main>
  );
}

function WorkspaceCard({ icon, eyebrow, title, description, href, action }: { icon: React.ReactNode; eyebrow: string; title: string; description: string; href: string; action: string }) {
  return <article className="workspace-card"><span className="workspace-card-icon">{icon}</span><span className="workspace-card-eyebrow">{eyebrow}</span><h3>{title}</h3><p>{description}</p><Link href={href}>{action}<ChevronRight size={16}/></Link></article>;
}
