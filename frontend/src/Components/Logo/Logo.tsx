import React from "react";

// Semnul StockSense (lumânări bursiere în creștere + o scânteie AI), desenat în culoarea textului (currentColor).
// Același desen e folosit și în public/favicon.svg.
export const LogoMark = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    {/* lumânarea 1 (mică) */}
    <path d="M5 13v7" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    <rect x="3.2" y="14.5" width="3.6" height="4" rx="1" fill="currentColor" />
    {/* lumânarea 2 (medie) */}
    <path d="M11 8.5v11.5" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    <rect x="9.2" y="10.5" width="3.6" height="6.5" rx="1" fill="currentColor" />
    {/* lumânarea 3 (mare) */}
    <path d="M17 10v10" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    <rect x="15.2" y="11.5" width="3.6" height="7" rx="1" fill="currentColor" />
    {/* scânteia AI („sense”) */}
    <path
      d="M18.5 2.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"
      fill="currentColor"
    />
  </svg>
);

// Logo complet: semnul într-un pătrat rotunjit, în culoarea principală a temei (--primary), + numele
const Logo = ({ className = "" }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow">
      <LogoMark className="h-6 w-6" />
    </span>
    <span className="text-xl font-extrabold tracking-tight text-foreground">
      Stock<span className="font-semibold text-muted-foreground dark:text-primary">Sense</span>
    </span>
  </span>
);

export default Logo;
