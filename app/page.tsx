import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BriefcaseBusiness, CarFront, CheckCircle2, Clock3,
  MapPin, Package, ShieldCheck, Sparkles, Truck, Wrench, Zap
} from "lucide-react";
import LocationMap from "@/components/location-map";

const services = [
  { number: "01", name: "Keke rides", detail: "Move through town with convenient neighbourhood transport.", icon: Truck, tag: "Everyday mobility", href: "/prototype" },
  { number: "02", name: "Car rides", detail: "A comfortable ride for longer journeys and group trips.", icon: CarFront, tag: "Point-to-point", href: "/prototype" },
  { number: "03", name: "Dispatch & delivery", detail: "Send parcels, handle errands and move business orders.", icon: Package, tag: "Local logistics", href: "/prototype" },
  { number: "04", name: "Skilled professionals", detail: "Find people for repairs, cleaning, installations and more.", icon: Wrench, tag: "Services marketplace", href: "/services" },
];

const steps = [
  { number: "01", title: "Tell us what you need", body: "Choose a service, share your location and add a landmark or job details." },
  { number: "02", title: "Review the details", body: "See the request clearly before you proceed. Quotes and prices should be transparent." },
  { number: "03", title: "Connect and get it done", body: "A suitable provider can accept or quote when the relevant workflow is live." },
];

export default function HomePage() {
  return (
    <main className="skiggo-home">
      <div className="launch-strip"><span><i/> ONITSHA, ANAMBRA</span><span>One local network for everyday needs <ArrowUpRight size={13}/></span></div>
      <header className="site-header">
        <div className="site-header-inner">
          <Link href="/" className="site-brand" aria-label="Skiggo home"><span className="site-brand-mark">S</span><span>skiggo<small>GET IT DONE.</small></span></Link>
          <nav className="site-nav" aria-label="Main navigation">
            <Link href="#services">Services</Link><Link href="#how-it-works">How it works</Link><Link href="#locations">Locations</Link><Link href="#providers">For providers</Link>
          </nav>
          <div className="site-actions"><Link href="/auth/sign-in" className="header-signin">Sign in</Link><Link href="/prototype" className="header-cta">Explore prototype <ArrowRight size={15}/></Link></div><details className="mobile-menu"><summary>Menu</summary><div className="mobile-menu-panel"><Link href="#services">Services</Link><Link href="#how-it-works">How it works</Link><Link href="#locations">Locations</Link><Link href="/services">Skilled professionals</Link><Link href="/prototype">Product prototype</Link><Link href="/auth/sign-in">Sign in</Link></div></details>
        </div>
      </header>

      <section className="home-hero">
        <div className="hero-glow hero-glow-one"/><div className="hero-glow hero-glow-two"/>
        <div className="home-container hero-layout">
          <div className="hero-copy">
            <div className="eyebrow-pill"><span/> BUILT AROUND YOUR NEIGHBOURHOOD</div>
            <h1>Move. Send.<br/><em>Get it done.</em></h1>
            <p className="hero-lede">Your everyday city services, connected in one place. Book a keke, send a parcel or find a skilled professional across Onitsha.</p>
            <div className="hero-actions"><Link href="/prototype" className="primary-cta">Explore the Skiggo experience <ArrowRight size={17}/></Link><Link href="/services" className="secondary-cta">Find a professional <ArrowUpRight size={16}/></Link></div>
            <div className="hero-assurances"><span><ShieldCheck size={16}/> Trust-led by design</span><span><MapPin size={16}/> Landmark-first locations</span><span><Clock3 size={16}/> Built for local access</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-map-frame"><LocationMap compact/></div>
            <div className="floating-service-card floating-card-top"><span className="floating-icon yellow"><Truck size={18}/></span><span><strong>Get across town</strong><small>Keke & car rides</small></span><ArrowUpRight size={16}/></div>
            <div className="floating-service-card floating-card-bottom"><span className="floating-icon green"><Package size={18}/></span><span><strong>Move something</strong><small>Local dispatch & delivery</small></span><ArrowUpRight size={16}/></div>
            <div className="map-caption">ONITSHA · ANAMBRA STATE <span>MAP PREVIEW</span></div>
          </div>
        </div>
      </section>

      <section className="service-section" id="services">
        <div className="home-container">
          <div className="section-heading-row"><div><div className="eyebrow-text">ONE PLATFORM, FOUR WAYS TO GET HELP</div><h2>What do you need<br/>to get done?</h2></div><Link href="/prototype" className="text-link">Explore the product <ArrowUpRight size={16}/></Link></div>
          <div className="service-grid">{services.map(({number,name,detail,icon:Icon,tag,href})=><Link href={href} className="service-card" key={name}><div className="service-card-top"><span className="service-number">{number}</span><span className="service-icon"><Icon size={22}/></span></div><div className="service-card-copy"><span className="service-tag">{tag}</span><h3>{name}</h3><p>{detail}</p></div><span className="service-card-link">Explore service <ArrowUpRight size={16}/></span></Link>)}</div>
        </div>
      </section>

      <section className="location-section" id="locations">
        <div className="home-container location-layout">
          <div className="location-copy"><div className="eyebrow-text">STARTING CLOSE TO HOME</div><h2>Local knowledge.<br/><em>Better connections.</em></h2><p>Skiggo is starting in Onitsha, with a neighbourhood-first approach to finding pickup points, destinations and service providers.</p><div className="landmark-list">{["Main Market","Ochanja","Upper Iweka","Bridge Head","Fegge","Odoakpu","Awada","Nkpor"].map((name)=><span key={name}><MapPin size={13}/>{name}</span>)}</div><p className="location-note">Map markers are approximate previews, not live driver locations or confirmed service coverage.</p><Link href="/prototype" className="dark-cta">Explore Onitsha prototype <ArrowRight size={16}/></Link></div>
          <div className="location-map-large"><LocationMap/></div>
        </div>
      </section>

      <section className="how-section" id="how-it-works"><div className="home-container"><div className="center-heading"><div className="eyebrow-text">SIMPLE BY DESIGN</div><h2>From “I need help”<br/>to “it's handled.”</h2><p>A clear experience for customers, providers and the people who connect them.</p></div><div className="steps-grid">{steps.map((step)=><article className="step-card" key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.body}</p></div><ArrowUpRight size={18}/></article>)}</div></div></section>

      <section className="ecosystem-section" id="providers"><div className="home-container ecosystem-grid"><article className="ecosystem-card ecosystem-dark"><div className="eyebrow-text">FOR DRIVERS & PROFESSIONALS</div><h2>Your work.<br/><em>More opportunity.</em></h2><p>Bring your service to a wider local network. The long-term Skiggo platform is designed for keke drivers, car drivers, dispatch riders and skilled professionals.</p><Link href="/auth/sign-up?type=provider" className="ecosystem-link">Register as a provider <ArrowRight size={16}/></Link><div className="ecosystem-watermark"><BriefcaseBusiness size={110}/></div></article><article className="ecosystem-card ecosystem-light"><div className="eyebrow-text">FOR SHOPS & BUSINESSES</div><h2>Keep your<br/>operations moving.</h2><p>Organise repeat deliveries, coordinate team requests and build a dependable local service routine.</p><Link href="/prototype" className="ecosystem-link">Explore business workspace <ArrowRight size={16}/></Link><div className="ecosystem-watermark"><Zap size={110}/></div></article></div></section>

      <section className="trust-section"><div className="home-container trust-inner"><div className="trust-icon"><ShieldCheck size={24}/></div><div><div className="eyebrow-text">TRUST IS A PRODUCT FEATURE</div><h2>Clear information. Accountable service.</h2><p>Provider identity checks, transparent booking details, customer support and dispute handling are part of the launch requirements. They must be implemented and verified before being presented as active services.</p></div><Link href="/prototype" className="text-link">See the product preview <ArrowUpRight size={16}/></Link></div></section>

      <section className="final-cta"><div className="home-container final-cta-inner"><div><div className="eyebrow-text">THE SKIGGO EXPERIENCE</div><h2>One neighbourhood<br/>at a time.</h2><p>Explore the interactive prototype and see how the different parts of Skiggo fit together.</p></div><Link href="/prototype" className="final-cta-button">Open interactive prototype <ArrowRight size={17}/></Link></div></section>

      <footer className="site-footer"><div className="home-container footer-main"><Link href="/" className="site-brand footer-brand"><span className="site-brand-mark">S</span><span>skiggo<small>GET IT DONE.</small></span></Link><div className="footer-links"><Link href="/services">Services</Link><Link href="/prototype">Product preview</Link><Link href="/auth/sign-up?type=provider">Become a provider</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link></div><span className="footer-location">ONITSHA · NIGERIA</span></div><div className="home-container footer-bottom"><span>© {new Date().getFullYear()} Skiggo. All rights reserved.</span><span>Product in development · No live ride or delivery dispatch yet.</span></div></footer>
    </main>
  );
}
