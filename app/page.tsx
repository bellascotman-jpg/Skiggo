import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BriefcaseBusiness, CarFront, CheckCircle2,
  Clock3, MapPin, Package, ShieldCheck, Truck, Wrench, Navigation,
  WalletCards, Users, Sparkles
} from "lucide-react";
import LocationMap from "@/components/location-map";

const services = [
  { number: "01", name: "Keke rides", detail: "Keke journeys are part of Skiggo’s planned mobility rollout in Onitsha.", icon: Truck, tag: "Mobility rollout", href: "/auth/sign-up?type=customer", tone: "mint", action: "Create customer account" },
  { number: "02", name: "Car rides", detail: "Comfortable point-to-point journeys are part of the planned mobility rollout.", icon: CarFront, tag: "Mobility rollout", href: "/auth/sign-up?type=customer", tone: "dark", action: "Create customer account" },
  { number: "03", name: "Dispatch & delivery", detail: "Parcel delivery and local dispatch are part of Skiggo’s logistics rollout.", icon: Package, tag: "Logistics rollout", href: "/auth/sign-up?type=customer", tone: "mint", action: "Create customer account" },
  { number: "04", name: "Skilled professionals", detail: "Explore service categories and post a job for qualified professionals.", icon: Wrench, tag: "Available marketplace", href: "/services", tone: "dark", action: "Browse services" },
];

const benefits = [
  { icon: Navigation, title: "Made for local journeys", body: "Landmarks and familiar neighbourhoods help make pickup and service locations easier to describe." },
  { icon: ShieldCheck, title: "Trust built into the process", body: "Clear provider information, accountable workflows and support are core product requirements." },
  { icon: WalletCards, title: "Straightforward requests", body: "Know what you are requesting and review the details before moving ahead." },
];

const steps = [
  { number: "01", title: "Choose what you need", body: "Select a ride, delivery or skilled service to get started." },
  { number: "02", title: "Share the details", body: "Add your location, landmark and any instructions that help explain the request." },
  { number: "03", title: "Review and connect", body: "Review your request. Provider matching and fulfilment will depend on the live service rollout." },
];

export default function HomePage() {
  return (
    <main className="skiggo-home">
      <div className="launch-strip"><span><i/> STARTING IN ONITSHA, ANAMBRA</span><span>Local services, connected in one place <ArrowUpRight size={13}/></span></div>
      <header className="site-header">
        <div className="site-header-inner">
          <Link href="/" className="site-brand" aria-label="Skiggo home"><span className="site-brand-mark">S</span><span>skiggo<small>MOVE. SEND. GET IT DONE.</small></span></Link>
          <nav className="site-nav" aria-label="Main navigation">
            <Link href="#services">Services</Link><Link href="#how-it-works">How it works</Link><Link href="#locations">Locations</Link><Link href="#providers">For providers</Link>
          </nav>
          <div className="site-actions"><Link href="/auth/sign-in" className="header-signin">Sign in</Link><Link href="/auth/sign-up?type=customer" className="header-cta">Create account <ArrowUpRight size={15}/></Link></div>
          <details className="mobile-menu"><summary>Menu</summary><div className="mobile-menu-panel"><Link href="#services">Services</Link><Link href="#how-it-works">How it works</Link><Link href="#locations">Locations</Link><Link href="/services">Skilled professionals</Link><Link href="/requests/new">Post a request</Link><Link href="/auth/sign-in">Sign in</Link></div></details>
        </div>
      </header>

      <section className="home-hero">
        <div className="home-container hero-layout">
          <div className="hero-copy">
            <div className="eyebrow-pill"><span/> YOUR CITY. YOUR EVERYDAY. ONE PLACE.</div>
            <h1>Life moves.<br/><em>Skiggo moves</em><br/>with you.</h1>
            <p className="hero-lede">From getting across town to sending a package or finding a skilled professional, Skiggo brings everyday local services into one simple experience.</p>
            <div className="hero-actions"><Link href="/services" className="primary-cta">Browse local services <ArrowRight size={17}/></Link><Link href="#services" className="secondary-cta">Discover our services <ArrowUpRight size={16}/></Link></div>
            <div className="hero-assurances"><span><MapPin size={16}/> Onitsha-first</span><span><ShieldCheck size={16}/> Trust-led approach</span><span><Clock3 size={16}/> Simple by design</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-photo" role="img" aria-label="City car ready for a journey"><div className="hero-photo-shade"/><div className="hero-photo-label"><span className="photo-label-dot"/> SKIGGO · ON THE MOVE</div><div className="hero-photo-caption"><small>EVERYDAY MOBILITY</small><strong>Your next journey<br/>starts here.</strong></div></div>
            <div className="hero-booking-card">
              <div className="booking-card-heading"><span className="booking-card-icon"><MapPin size={17}/></span><span><strong>Where do you need to go?</strong><small>Start with the service you need</small></span></div>
              <div className="quick-service-links">
                <Link href="/auth/sign-up?type=customer"><span><Truck size={17}/></span><b>Ride updates</b><ArrowUpRight size={14}/></Link>
                <Link href="/auth/sign-up?type=customer"><span><Package size={17}/></span><b>Delivery updates</b><ArrowUpRight size={14}/></Link>
                <Link href="/services"><span><Wrench size={17}/></span><b>Find a pro</b><ArrowUpRight size={14}/></Link>
              </div>
              <Link href="/requests/new" className="booking-card-cta">Post a service request <ArrowRight size={15}/></Link>
            </div>
            <div className="hero-photo-stamp"><span>01</span><small>LOCAL<br/>BY DESIGN</small></div>
          </div>
        </div>
      </section>

      <section className="benefit-band"><div className="home-container benefit-grid">{benefits.map(({icon:Icon,title,body})=><article className="benefit-item" key={title}><span className="benefit-icon"><Icon size={21}/></span><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></section>

      <section className="service-section" id="services">
        <div className="home-container">
          <div className="section-heading-row"><div><div className="eyebrow-text">ONE PLATFORM. EVERYDAY SOLUTIONS.</div><h2>Whatever the day calls for,<br/>there&apos;s a way with Skiggo.</h2></div><Link href="/services" className="text-link">Browse services <ArrowUpRight size={16}/></Link></div>
          <div className="service-grid">{services.map(({number,name,detail,icon:Icon,tag,href,tone,action})=><Link href={href} className={`service-card service-card-${tone}`} key={name}><div className="service-card-top"><span className="service-number">{number}</span><span className="service-icon"><Icon size={22}/></span></div><div className="service-card-copy"><span className="service-tag">{tag}</span><h3>{name}</h3><p>{detail}</p></div><span className="service-card-link">{action} <ArrowUpRight size={16}/></span></Link>)}</div>
        </div>
      </section>

      <section className="location-section" id="locations">
        <div className="home-container location-layout">
          <div className="location-copy"><div className="eyebrow-text">ROOTED IN THE NEIGHBOURHOOD</div><h2>We know the streets.<br/><em>We&apos;re building around them.</em></h2><p>Skiggo is starting in Onitsha, with a neighbourhood-first approach to pickup points, destinations and local service discovery.</p><div className="landmark-list">{["Main Market","Ochanja","Upper Iweka","Bridge Head","Fegge","Odoakpu","Awada","Nkpor"].map((name)=><span key={name}><MapPin size={13}/>{name}</span>)}</div><p className="location-note">Landmarks are reference points only. They do not indicate driver availability or live vehicle locations.</p><Link href="/services" className="dark-cta">Explore local services <ArrowRight size={16}/></Link></div>
          <div className="location-map-large"><div className="location-map-heading"><span><MapPin size={16}/> ONITSHA, ANAMBRA STATE</span><small>REFERENCE MAP</small></div><LocationMap/></div>
        </div>
      </section>

      <section className="how-section" id="how-it-works"><div className="home-container"><div className="center-heading"><div className="eyebrow-text">A CLEARER WAY TO GET THINGS DONE</div><h2>Three steps.<br/>Less running around.</h2><p>Designed to make local requests easier to understand for customers, providers and the people who connect them.</p></div><div className="steps-grid">{steps.map((step)=><article className="step-card" key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.body}</p></div><ArrowUpRight size={18}/></article>)}</div></div></section>

      <section className="provider-section" id="providers"><div className="home-container provider-panel"><div className="provider-panel-copy"><div className="eyebrow-text">FOR DRIVERS, PROFESSIONALS & LOCAL BUSINESSES</div><h2>Good work deserves<br/><em>more ways to grow.</em></h2><p>Skiggo is building a shared local network for keke drivers, car drivers, dispatch riders, skilled professionals and businesses. Bring your service into the conversation.</p><div className="provider-actions"><Link href="/auth/sign-up?type=provider" className="provider-primary">Join as a provider <ArrowRight size={16}/></Link><Link href="/auth/sign-up?type=provider" className="provider-secondary">Provider registration <ArrowUpRight size={15}/></Link></div></div><div className="provider-panel-art"><div className="provider-art-orbit orbit-one"/><div className="provider-art-orbit orbit-two"/><div className="provider-art-center"><BriefcaseBusiness size={34}/></div><div className="provider-art-chip chip-one"><Users size={15}/> Local network</div><div className="provider-art-chip chip-two"><CheckCircle2 size={15}/> Built on trust</div><div className="provider-art-chip chip-three"><Sparkles size={15}/> More opportunity</div></div></div></section>

      <section className="trust-section"><div className="home-container trust-inner"><div className="trust-icon"><ShieldCheck size={24}/></div><div><div className="eyebrow-text">TRUST IS A PRODUCT FEATURE</div><h2>Clear information. Accountable service.</h2><p>Provider identity checks, transparent booking details, customer support and dispute handling are part of the launch requirements. These safeguards must be implemented and verified before being presented as active services.</p></div><Link href="/services" className="text-link">Browse services <ArrowUpRight size={16}/></Link></div></section>

      <section className="final-cta"><div className="home-container final-cta-inner"><div><div className="eyebrow-text">MOVE. SEND. GET IT DONE.</div><h2>Your everyday starts<br/>with one simple step.</h2><p>Create an account to explore the current marketplace and manage your service requests.</p></div><Link href="/auth/sign-up?type=customer" className="final-cta-button">Create your account <ArrowRight size={17}/></Link></div></section>

      <footer className="site-footer"><div className="home-container footer-main"><Link href="/" className="site-brand footer-brand"><span className="site-brand-mark">S</span><span>skiggo<small>MOVE. SEND. GET IT DONE.</small></span></Link><div className="footer-links"><Link href="/services">Services</Link><Link href="/requests/new">Post a request</Link><Link href="/auth/sign-up?type=provider">Become a provider</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link></div><span className="footer-location">ONITSHA · NIGERIA</span></div><div className="home-container footer-bottom"><span>© {new Date().getFullYear()} Skiggo. All rights reserved.</span><span>Product in development · No live ride or delivery dispatch yet.</span></div></footer>
    </main>
  );
}
