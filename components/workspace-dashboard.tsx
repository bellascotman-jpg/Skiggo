"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight, ArrowUpRight, BriefcaseBusiness, Check, ChevronRight,
  ClipboardList, Compass, LoaderCircle, Plus, ShieldCheck, Sparkles,
  UserRound, Users, Wrench, MapPin, Package, CarFront, Utensils, ShoppingBasket,
  Home, ClipboardCheck, Clock3, Search ,
} from "lucide-react";
import SignOutButton from "@/components/sign-out-button";
import SkiggoBrand from "@/components/skiggo-brand";
import { changeWorkspaceMode } from "@/app/dashboard/actions";

type AccountType = "customer" | "provider";
type Props = {
  userId: string;
  email: string;
  fullName: string;
  initialAccountType: AccountType;
  providerProfile: { business_name: string; verification_status: "pending" | "verified" | "rejected" | "suspended" } | null;
};

const customerServices = [
  { title: "Food", detail: "Restaurants, fast food and local kitchens.", icon: Utensils, state: "coming", label: "In development" },
  { title: "Groceries", detail: "Everyday essentials from nearby shops.", icon: ShoppingBasket, state: "coming", label: "In development" },
  { title: "Rides", detail: "Keke and car journeys around Onitsha.", icon: CarFront, state: "coming", label: "Planned rollout" },
  { title: "Send a parcel", detail: "Local pickup and delivery for packages.", icon: Package, state: "coming", label: "Planned rollout" },
  { title: "Home services", detail: "Repairs, cleaning and household help.", icon: Home, state: "live", label: "Browse professionals", href: "/services" },
  { title: "Errands", detail: "Help with local everyday tasks.", icon: ClipboardCheck, state: "coming", label: "In development" },
  { title: "Task Market", detail: "Post tasks or apply for local and remote work.", icon: ClipboardList, state: "live", label: "Open Task Market", href: "/tasks" },
  { title: "Personal services", detail: "Beauty, tailoring and other skilled work.", icon: UserRound, state: "live", label: "Browse professionals", href: "/services" },
  { title: "Explore all services", detail: "See real published professional listings.", icon: Compass, state: "live", label: "Explore marketplace", href: "/services" },
] as const;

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
        : "Buyer workspace is active. Explore the marketplace and manage your requests.");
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
          <SkiggoBrand className="workspace-brand" tagline="YOUR LOCAL LIFE, CONNECTED" />
          <div className="workspace-header-actions"><span className="workspace-email">{email}</span><Link href="/" className="workspace-home-link">Explore Skiggo <ArrowUpRight size={15}/></Link><SignOutButton /></div>
        </div>
      </header>

      <nav className="workspace-app-nav" aria-label="Workspace navigation"><Link href="/dashboard" className="is-current"><Compass size={16}/> Home</Link><Link href="/services"><Wrench size={16}/> Services</Link><Link href="/requests"><ClipboardList size={16}/> Activity</Link><Link href="/inbox"><Users size={16}/> Inbox</Link><Link href="/dashboard"><UserRound size={16}/> Account</Link></nav>\n      <nav className="workspace-app-nav" aria-label="Workspace navigation"><Link href="/dashboard" className="is-current"><Compass size={16}/> Home</Link><Link href="/services"><Wrench size={16}/> Services</Link><Link href="/requests"><ClipboardList size={16}/> Activity</Link><Link href="/inbox"><Users size={16}/> Inbox</Link><Link href="/dashboard"><UserRound size={16}/> Account</Link></nav>
      <div className="workspace-main">
        <section className="workspace-welcome">
          <div>
            <div className="workspace-eyebrow"><Sparkles size={13}/> YOUR PERSONAL WORKSPACE</div>
            <h1>Good to see you, {firstName}.</h1>
            <p>One account for the services and opportunities that keep your day moving.</p>
          </div>
          <div className="workspace-switch-wrap">
            <span className="workspace-switch-label">Workspace</span>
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
            <section className="marketplace-intro">
              <div className="marketplace-intro-copy">
                <span className="marketplace-kicker"><MapPin size={13}/> ONITSHA, ANAMBRA</span>
                <h2>What do you need<br/>today?</h2>
                <p>Discover local services, make a request and keep track of everything from one place.</p>
                <div className="marketplace-intro-actions">
                  <Link href="/services" className="marketplace-primary">Explore services <ArrowRight size={16}/></Link>
                  <Link href="/requests/new" className="marketplace-secondary">Post a request <ArrowUpRight size={15}/></Link>
                </div>
              </div>
              <div className="marketplace-intro-side">
                <div className="marketplace-search-visual"><Search size={18}/><span>What are you looking for?</span><span className="search-visual-button"><ArrowRight size={16}/></span></div>
                <div className="marketplace-trust-note"><ShieldCheck size={20}/><span><strong>Built around trust</strong><small>Clear requests and real provider records. No invented listings.</small></span></div>
                <div className="marketplace-location-note"><MapPin size={17}/><span><strong>Starting in Onitsha</strong><small>Local-first discovery and service workflows.</small></span></div>
              </div>
            </section>

            <section className="marketplace-section">
              <div className="marketplace-section-heading">
                <div><span>THE SKIGGO MARKETPLACE</span><h2>Everyday services</h2><p>Choose a category to see what is available now and what is being built next.</p></div>
                <Link href="/services" className="marketplace-view-all">View live services <ArrowUpRight size={15}/></Link>
              </div>
              <div className="marketplace-category-grid">
                {customerServices.map(({title,detail,icon:Icon,state,label,...rest}) => {
                  const href = "href" in rest ? rest.href : undefined;
                  const content = <><span className="marketplace-category-icon"><Icon size={21}/></span><span className="marketplace-category-copy"><strong>{title}</strong><small>{detail}</small></span><span className={state === "live" ? "marketplace-category-status is-live" : "marketplace-category-status"}>{state === "live" ? <><span className="status-dot"/> Available</> : label}</span>{state === "live" && <ChevronRight size={17} className="marketplace-category-arrow"/>}</>;
                  return href
                    ? <Link href={href} className="marketplace-category-card" key={title}>{content}</Link>
                    : <article className="marketplace-category-card is-disabled" key={title} aria-label={title + ": " + label}>{content}</article>;
                })}
              </div>
              <p className="marketplace-integrity-note"><Clock3 size={14}/> Categories marked in development are not accepting orders yet. They will only be activated after their real merchant, fulfilment and payment workflows are ready.</p>
            </section>

            <section className="marketplace-next-grid">
              <article className="marketplace-next-card marketplace-next-primary"><span className="marketplace-next-icon"><Plus size={19}/></span><div><span>NEED SOMETHING SPECIFIC?</span><h3>Post a service request</h3><p>Explain the task, add your location and receive responses from eligible professionals.</p><Link href="/requests/new">Create a request <ArrowRight size={15}/></Link></div></article>
              <article className="marketplace-next-card"><span className="marketplace-next-icon"><ClipboardList size={19}/></span><div><span>YOUR ACTIVITY</span><h3>Manage your requests</h3><p>Keep an eye on the service requests you have already submitted.</p><Link href="/requests">View my requests <ArrowRight size={15}/></Link></div></article>
            </section>
          </>
        ) : (
          <>
            <section className="workspace-hero workspace-hero-seller">
              <div className="workspace-hero-copy">
                <span className="workspace-kicker">SELLER / PROFESSIONAL WORKSPACE</span>
                <h2>{providerProfile?.business_name || "Turn your skills into opportunities."}</h2>
                <p>{providerReady ? "Your professional profile is saved. Complete verification to unlock service publishing and customer quotes." : "Build your professional presence, list the services you offer and connect with customers around Onitsha."}</p>
                <Link href="/provider/onboarding" className="workspace-primary-action">{providerReady ? "Manage profile" : "Set up seller profile"} <ArrowRight size={16}/></Link>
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

        <footer className="workspace-footer"><div><strong>Skiggo · Your local life, connected.</strong><p>Service availability is shown honestly and only enabled when the workflow is ready.</p></div><Link href="/">Back to Skiggo <ArrowUpRight size={15}/></Link></footer>
      </div>
      <nav className="workspace-mobile-nav" aria-label="Mobile workspace navigation"><Link href="/dashboard"><Compass size={19}/><span>Home</span></Link><Link href="/services"><Wrench size={19}/><span>Service</span></Link><Link href="/requests"><ClipboardList size={19}/><span>Activity</span></Link><Link href="/inbox"><Users size={19}/><span>Inbox</span></Link><Link href="/dashboard"><UserRound size={19}/><span>Account</span></Link></nav>
    </main>
  );
}

function WorkspaceCard({ icon, eyebrow, title, description, href, action }: { icon: React.ReactNode; eyebrow: string; title: string; description: string; href: string; action: string }) {
  return <article className="workspace-card"><span className="workspace-card-icon">{icon}</span><span className="workspace-card-eyebrow">{eyebrow}</span><h3>{title}</h3><p>{description}</p><Link href={href}>{action}<ChevronRight size={16}/></Link></article>;
}
