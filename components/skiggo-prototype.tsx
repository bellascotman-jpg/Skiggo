"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity, ArrowDownRight, ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarDays,
  Check, ChevronRight, CircleHelp, Clock3, CreditCard, MapPin, Package, Plus,
  RefreshCw, ShieldCheck, Truck, Users, Wallet, X
} from "lucide-react";
import LocationMap from "@/components/location-map";

type Kind = "Ride" | "Delivery" | "Professional";
type Role = "Customer" | "Provider" | "Agent" | "Business" | "Admin";
type Status = "Pending" | "Accepted" | "Completed" | "Cancelled";
type Booking = {
  id: string; kind: Kind; service: string; from: string; to: string; customer: string;
  phone: string; notes: string; status: Status; amount: number; commission: number;
  agentAttributed: boolean; createdAt: string; provider: string;
};
type Provider = { name: string; type: string; status: "Applied" | "Approved" | "Rejected" | "Suspended" };
type Store = { bookings: Booking[]; providers: Provider[]; online: boolean };

const places = ["Main Market", "Ochanja", "Upper Iweka", "Bridge Head", "Fegge", "Odoakpu", "Woliwo", "GRA", "Omagba", "Awada", "Obosi", "Nkpor", "Ogidi", "Okpoko"];
const serviceOptions: Record<Kind, string[]> = {
  Ride: ["Keke", "Car"],
  Delivery: ["Parcel delivery", "Business delivery", "Errands"],
  Professional: ["Plumbing", "Electrical work", "Cleaning", "Repairs", "Other skilled service"],
};
const emptyStore: Store = {
  bookings: [],
  providers: [
    { name: "Demo Keke Driver", type: "Keke driver", status: "Applied" },
    { name: "Demo Dispatch Rider", type: "Dispatch rider", status: "Applied" },
    { name: "Demo Professional", type: "Skilled professional", status: "Applied" },
  ],
  online: false,
};
const money = (value: number) => "₦" + Math.round(value).toLocaleString("en-NG");
const agentReward = (booking: Booking) => booking.kind === "Ride" ? 20 : booking.kind === "Delivery" ? 50 : 200;

export default function SkiggoPrototype() {
  const [store, setStore] = useState<Store>(emptyStore);
  const [ready, setReady] = useState(false);
  const [kind, setKind] = useState<Kind>("Ride");
  const [role, setRole] = useState<Role>("Customer");
  const [service, setService] = useState("Keke");
  const [from, setFrom] = useState("Main Market");
  const [to, setTo] = useState("Ochanja");
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [agentAttributed, setAgentAttributed] = useState(false);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState<"All" | Status>("All");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("skiggo-prototype-v1");
      if (saved) setStore({ ...emptyStore, ...JSON.parse(saved) as Partial<Store> });
    } catch { /* Keep the clean demo state if browser storage is unavailable. */ }
    setReady(true);
  }, []);

  function save(next: Store) {
    setStore(next);
    try { localStorage.setItem("skiggo-prototype-v1", JSON.stringify(next)); } catch { /* Storage is optional for this demo. */ }
  }

  function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!customer.trim() || !phone.trim() || !from || (kind !== "Professional" && !to)) {
      setMessage("Complete your name, phone number and required locations first.");
      return;
    }
    if (kind !== "Professional" && from === to && service !== "Errands") {
      setMessage("Choose a different destination.");
      return;
    }
    const amount = kind === "Ride" ? (service === "Keke" ? 1500 : 4000) : kind === "Delivery" ? 3000 : 15000;
    const rate = kind === "Ride" ? (service === "Keke" ? .06 : .08) : .10;
    const booking: Booking = {
      id: "SKG-" + Date.now().toString().slice(-7),
      kind, service, from, to: kind === "Professional" ? "" : to,
      customer: customer.trim(), phone: phone.trim(), notes: notes.trim(),
      status: "Pending", amount, commission: amount * rate,
      agentAttributed, createdAt: new Date().toISOString(), provider: "",
    };
    save({ ...store, bookings: [booking, ...store.bookings] });
    setMessage("Demo booking " + booking.id + " has been saved in this browser. No provider was contacted and no payment was made.");
    setCustomer(""); setPhone(""); setNotes(""); setAgentAttributed(false);
  }

  function updateBooking(id: string, status: Status) {
    save({ ...store, bookings: store.bookings.map((booking) => booking.id === id ? { ...booking, status } : booking) });
  }

  function updateProvider(index: number, status: Provider["status"]) {
    save({ ...store, providers: store.providers.map((provider, i) => i === index ? { ...provider, status } : provider) });
  }

  function reset() {
    save(emptyStore);
    setMessage("Demo data has been reset on this device.");
  }

  const completed = store.bookings.filter((booking) => booking.status === "Completed");
  const totalCommission = completed.reduce((sum, booking) => sum + booking.commission, 0);
  const agentRewards = completed.filter((booking) => booking.agentAttributed).reduce((sum, booking) => sum + agentReward(booking), 0);
  const visibleBookings = useMemo(() => store.bookings.filter((booking) => filter === "All" || booking.status === filter), [store.bookings, filter]);

  return (
    <main className="prototype-page">
      <div className="prototype-banner"><span><Activity size={14} /> Interactive product preview</span><span>Demo data only · No live transactions</span></div>
      <div className="prototype-wrap">
        <header className="prototype-header">
          <Link href="/" className="prototype-brand"><span className="brand-mark">S</span><span>skiggo<small>GET IT DONE.</small></span></Link>
          <div className="prototype-header-right"><span className="prototype-location"><MapPin size={15}/> Onitsha, Nigeria</span><Link href="/" className="prototype-back">Back to homepage <ArrowRight size={14}/></Link></div>
        </header>

        <section className="prototype-intro">
          <div><div className="eyebrow">SKIGGO PRODUCT SANDBOX</div><h1>One platform.<br/><em>Every neighbourhood need.</em></h1><p>Explore the customer journey, provider tools, local agent workflow and operations workspace. This preview stores sample activity only in your browser.</p></div>
          <div className="prototype-intro-note"><ShieldCheck size={21}/><span><strong>Built for local access.</strong><small>App, web, WhatsApp, phone and assisted booking are part of the product direction.</small></span></div>
        </section>

        <section className="prototype-grid">
          <div className="prototype-main">
            <div className="panel-heading"><div><span className="eyebrow">BOOK A SERVICE</span><h2>What do you need today?</h2></div><span className="demo-chip">DEMO MODE</span></div>
            <div className="kind-switch">
              {(["Ride", "Delivery", "Professional"] as Kind[]).map((item) => <button key={item} className={kind === item ? "kind-active" : ""} onClick={() => { setKind(item); setService(serviceOptions[item][0]); setMessage(""); }} type="button">{item === "Ride" ? <Truck size={16}/> : item === "Delivery" ? <Package size={16}/> : <BriefcaseBusiness size={16}/>} {item === "Professional" ? "Find a pro" : item}</button>)}
            </div>
            <form className="prototype-form" onSubmit={submitBooking}>
              <label>Service type<select value={service} onChange={(event) => setService(event.target.value)}>{serviceOptions[kind].map((item) => <option key={item}>{item}</option>)}</select></label>
              <div className="form-two"><label>{kind === "Professional" ? "Service location" : "Pickup location"}<select value={from} onChange={(event) => setFrom(event.target.value)}>{places.map((place) => <option key={place}>{place}</option>)}</select></label>{kind !== "Professional" && <label>Destination<select value={to} onChange={(event) => setTo(event.target.value)}>{places.map((place) => <option key={place}>{place}</option>)}</select></label>}</div>
              <div className="form-two"><label>Your name<input value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="Enter your name" required/></label><label>Phone number<input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="0801 234 5678" inputMode="tel" required/></label></div>
              <label>Landmark or extra instructions<textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="E.g. beside the blue pharmacy, opposite the filling station" rows={2}/></label>
              <label className="agent-check"><input type="checkbox" checked={agentAttributed} onChange={(event) => setAgentAttributed(event.target.checked)}/> Booking assisted by a Skiggo local agent</label>
              <div className="form-bottom"><span><small>Illustrative starting estimate</small><strong>{money(kind === "Ride" ? (service === "Keke" ? 1500 : 4000) : kind === "Delivery" ? 3000 : 15000)}</strong></span><button className="btn-primary" type="submit">Review demo request <ArrowRight size={16}/></button></div>
              {message && <p className="prototype-message" role="status">{message}</p>}
            </form>
          </div>
          <div className="prototype-side">
            <LocationMap compact/>
            <div className="prototype-side-note"><MapPin size={16}/><span>Landmark-first locations help customers describe places even when a street address is unclear.</span></div>
          </div>
        </section>

        <section className="workspace-section">
          <div className="panel-heading"><div><span className="eyebrow">ROLE-BASED WORKSPACES</span><h2>Explore the platform</h2><p className="muted">Switch roles to see how different people use Skiggo.</p></div><button type="button" className="reset-button" onClick={reset}><RefreshCw size={14}/> Reset demo</button></div>
          <div className="role-tabs">{(["Customer", "Provider", "Agent", "Business", "Admin"] as Role[]).map((item) => <button type="button" key={item} className={role === item ? "role-active" : ""} onClick={() => { setRole(item); setMessage(""); }}>{item}</button>)}</div>
          {!ready ? <div className="workspace-empty">Preparing your demo workspace…</div> : (
            <div className="workspace-content">
              {role === "Customer" && <div className="workspace-grid">
                <article className="workspace-card wide-card"><div className="workspace-card-title"><div><span className="eyebrow">CUSTOMER OVERVIEW</span><h3>Your bookings</h3></div><span className="count-pill">{store.bookings.length} total</span></div>{store.bookings.length ? store.bookings.map((booking) => <BookingRow key={booking.id} booking={booking} onStatus={updateBooking}/>) : <EmptyState title="Your next booking starts here" body="Use the booking panel above to create a demo ride, delivery or professional-service request."/>}</article>
                <article className="workspace-card"><span className="eyebrow">SAVED PLACES</span><h3>Quick access</h3><div className="saved-place"><MapPin size={16}/> Home <small>Not saved yet</small></div><div className="saved-place"><MapPin size={16}/> Work <small>Not saved yet</small></div><p className="muted small-copy">Saved addresses will be available when customer accounts are connected.</p></article>
              </div>}

              {role === "Provider" && <div className="workspace-grid">
                <article className="workspace-card"><span className="eyebrow">PROVIDER STATUS</span><h3>Availability</h3><div className="availability-row"><span className={store.online ? "status-dot online" : "status-dot"}/><strong>{store.online ? "Available in demo" : "Currently offline"}</strong><button className="small-action" onClick={() => save({ ...store, online: !store.online })} type="button">{store.online ? "Go offline" : "Go online"}</button></div><p className="muted small-copy">This switch changes local demo state only. It does not publish real availability.</p></article>
                <article className="workspace-card"><span className="eyebrow">DEMO EARNINGS</span><h3>{money(completed.reduce((sum, booking) => sum + booking.amount, 0))}</h3><p className="muted small-copy">Gross value of completed demo bookings · not money received.</p><div className="metric-line"><span>Illustrative platform commission</span><strong>{money(totalCommission)}</strong></div></article>
                <article className="workspace-card wide-card"><span className="eyebrow">BOOKING REQUESTS</span><h3>Requests to fulfil</h3>{store.online ? store.bookings.filter((booking) => booking.status === "Pending").map((booking) => <BookingRow key={booking.id} booking={booking} onStatus={updateBooking} providerActions/>).concat(store.bookings.filter((booking) => booking.status === "Pending").length ? [] : []) : <EmptyState title="Go online to view demo requests" body="Switch availability on to reveal pending demo bookings. No real driver dispatch is connected."/>}</article>
              </div>}

              {role === "Agent" && <div className="workspace-grid">
                <article className="workspace-card"><span className="eyebrow">AGENT PROFILE</span><h3>Local booking partner</h3><div className="agent-code">SKG-ONI-DEMO</div><p className="muted small-copy">Illustrative referral code. No real agent account is registered.</p></article>
                <article className="workspace-card"><span className="eyebrow">ESTIMATED REWARDS</span><h3>{money(completed.filter((booking) => booking.agentAttributed).reduce((sum, booking) => sum + agentReward(booking), 0))}</h3><p className="muted small-copy">Demo rewards on agent-attributed completed bookings only.</p></article>
                <article className="workspace-card wide-card"><span className="eyebrow">ATTRIBUTED BOOKINGS</span><h3>Referral activity</h3>{store.bookings.filter((booking) => booking.agentAttributed).length ? store.bookings.filter((booking) => booking.agentAttributed).map((booking) => <div className="metric-line" key={booking.id}><span>{booking.id} · {booking.service} · {booking.status}</span><strong>{booking.status === "Completed" ? money(agentReward(booking)) : "Pending"}</strong></div>) : <EmptyState title="No attributed bookings yet" body="Tick the local-agent assistance option in the booking form to create an attributed demo booking."/>}</article>
              </div>}

              {role === "Business" && <div className="workspace-grid">
                <article className="workspace-card"><span className="eyebrow">BUSINESS ACCOUNT</span><h3>Business operations</h3><p className="muted small-copy">A future workspace for shops and teams that send repeat deliveries.</p><div className="saved-place"><Package size={16}/> Delivery history <strong>{store.bookings.filter((booking) => booking.kind === "Delivery").length}</strong></div></article>
                <article className="workspace-card"><span className="eyebrow">TEAM TOOLS</span><h3>Business features</h3><ul className="feature-list"><li>Saved pickup addresses</li><li>Repeat delivery requests</li><li>Staff booking permissions</li><li>Monthly statements</li></ul></article>
                <article className="workspace-card wide-card"><span className="eyebrow">RECENT DELIVERIES</span><h3>Delivery activity</h3>{store.bookings.filter((booking) => booking.kind === "Delivery").map((booking) => <BookingRow key={booking.id} booking={booking} onStatus={updateBooking}/>)}{store.bookings.every((booking) => booking.kind !== "Delivery") && <EmptyState title="No demo deliveries yet" body="Create a parcel or business-delivery request above to see it here."/>}</article>
              </div>}

              {role === "Admin" && <div className="admin-workspace">
                <div className="admin-metrics">
                  <Metric icon={<Package size={17}/>} label="Demo bookings" value={String(store.bookings.length)}/>
                  <Metric icon={<Check size={17}/>} label="Completed" value={String(completed.length)}/>
                  <Metric icon={<Users size={17}/>} label="Provider applications" value={String(store.providers.length)}/>
                  <Metric icon={<Wallet size={17}/>} label="Demo commission" value={money(totalCommission)}/>
                </div>
                <article className="workspace-card"><div className="workspace-card-title"><div><span className="eyebrow">OPERATIONS</span><h3>Booking management</h3></div><select className="filter-select" value={filter} onChange={(event) => setFilter(event.target.value as "All" | Status)}><option>All</option><option>Pending</option><option>Accepted</option><option>Completed</option><option>Cancelled</option></select></div>{visibleBookings.length ? visibleBookings.map((booking) => <BookingRow key={booking.id} booking={booking} onStatus={updateBooking} admin/> ) : <EmptyState title="No bookings in this view" body="Create a demo booking above to test the admin workflow."/>}</article>
                <article className="workspace-card"><span className="eyebrow">PROVIDER ONBOARDING</span><h3>Applications</h3>{store.providers.map((provider, index) => <div className="provider-row" key={provider.name}><span><strong>{provider.name}</strong><small>{provider.type} · {provider.status}</small></span><span className="provider-actions">{provider.status !== "Approved" && <button onClick={() => updateProvider(index, "Approved")} type="button">Approve demo</button>}{provider.status === "Approved" && <button onClick={() => updateProvider(index, "Suspended")} type="button">Suspend</button>}</span></div>)}</article>
                <p className="prototype-disclaimer"><ShieldCheck size={15}/> All admin actions above change local demo records only. They do not verify real people or alter the Skiggo database.</p>
              </div>}
            </div>
          )}
        </section>

        <section className="prototype-bottom"><div><span className="eyebrow">THE NEXT CHAPTER</span><h2>From a local prototype to a trusted network.</h2><p>Real bookings, verified providers, payments, dispatch, support and city expansion require backend workflows and operational testing before launch.</p></div><Link href="/auth/sign-up?type=provider" className="btn-primary">Provider registration <ArrowRight size={16}/></Link></section>
        <footer className="prototype-footer"><span>skiggo · Get It Done.</span><span>Onitsha launch prototype · {new Date().getFullYear()}</span></footer>
      </div>
    </main>
  );
}

function BookingRow({ booking, onStatus, providerActions = false, admin = false }: { booking: Booking; onStatus: (id: string, status: Status) => void; providerActions?: boolean; admin?: boolean }) {
  return <div className="booking-row"><div className="booking-row-main"><strong>{booking.service} <small>{booking.id}</small></strong><span>{booking.from}{booking.to ? " → " + booking.to : ""}</span><small>{booking.customer} · {booking.phone}</small></div><div className="booking-row-side"><span className={"booking-status status-" + booking.status.toLowerCase()}>{booking.status}</span>{providerActions && booking.status === "Pending" && <button onClick={() => onStatus(booking.id, "Accepted")} type="button">Accept demo</button>}{providerActions && booking.status === "Accepted" && <button onClick={() => onStatus(booking.id, "Completed")} type="button">Complete demo</button>}{admin && <select aria-label={"Change status for " + booking.id} value={booking.status} onChange={(event) => onStatus(booking.id, event.target.value as Status)}><option>Pending</option><option>Accepted</option><option>Completed</option><option>Cancelled</option></select>}</div></div>;
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return <div className="workspace-empty"><span><CircleHelp size={20}/></span><strong>{title}</strong><p>{body}</p></div>;
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <article className="metric-card"><span>{icon}</span><small>{label}</small><strong>{value}</strong></article>;
}
