"use client";

import Link from "next/link";

type SkiggoBrandProps = { href?: string; tagline?: string; compact?: boolean; className?: string };

export default function SkiggoBrand({ href = "/", tagline = "MOVE. SEND. GET IT DONE.", compact = false, className = "" }: SkiggoBrandProps) {
  return (
    <Link href={href} className={`skiggo-logo ${className}`} aria-label="Skiggo home">
      <svg className="skiggo-logo-symbol" viewBox="0 0 200 220" role="img" aria-label="Skiggo interlocking S symbol">
        <path d="M105 15C58 15 30 43 30 78c0 25 17 42 42 57l37 22c18 11 17 31-1 41-18 10-40 2-52-15" fill="none" stroke="#174B35" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M95 205c47 0 75-28 75-63 0-25-17-42-42-57L91 63C73 52 74 32 92 22c18-10 40-2 52 15" fill="none" stroke="#48A875" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      {!compact && <span className="skiggo-logo-copy"><strong>SKIGGO</strong>{tagline && <small>{tagline}</small>}</span>}
    </Link>
  );
}
