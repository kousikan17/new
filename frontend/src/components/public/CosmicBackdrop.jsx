import React from "react";

export function CosmicGrid({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:48px_48px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)] ${className}`}
    />
  );
}

export function OrbitalRings({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-20 ${className}`}
      viewBox="0 0 900 900"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="nexus-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.6" />
          <stop offset="50%" stopColor="#5C49C6" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#F43F75" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <circle cx="450" cy="450" r="140" stroke="url(#nexus-ring-grad)" strokeWidth="1" strokeDasharray="6 6" />
      <circle cx="450" cy="450" r="240" stroke="url(#nexus-ring-grad)" strokeWidth="1" opacity="0.7" />
      <circle cx="450" cy="450" r="340" stroke="url(#nexus-ring-grad)" strokeWidth="1" strokeDasharray="12 8" opacity="0.55" />
      <circle cx="450" cy="450" r="440" stroke="url(#nexus-ring-grad)" strokeWidth="1" opacity="0.35" />
      <line x1="450" y1="0" x2="450" y2="900" stroke="#5C49C6" strokeWidth="0.75" strokeOpacity="0.25" />
      <line x1="0" y1="450" x2="900" y2="450" stroke="#22D3EE" strokeWidth="0.75" strokeOpacity="0.2" />
    </svg>
  );
}

export function HudCorner({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute opacity-35 ${className}`}
      width="120"
      height="120"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M120 1H32L1 32V120" stroke="currentColor" strokeWidth="1.25" />
      <path d="M120 16H40L16 40V120" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 4" opacity="0.6" />
      <circle cx="32" cy="1" r="2.5" fill="#22D3EE" />
      <circle cx="1" cy="32" r="2.5" fill="#5C49C6" />
    </svg>
  );
}

export function AmbientGlow({ color = "purple", className = "" }) {
  const map = {
    purple: "bg-[#5C49C6]",
    blue: "bg-[#2C2A89]",
    cyan: "bg-[#22D3EE]",
    pink: "bg-[#F43F75]",
  };
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full blur-[110px] opacity-25 ${map[color] || map.purple} ${className}`}
    />
  );
}

export function TechDivider({ className = "" }) {
  return (
    <div aria-hidden="true" className={`relative my-8 h-px w-full bg-gradient-to-r from-transparent via-[#5C49C6]/50 to-transparent ${className}`}>
      <div className="absolute left-1/2 -top-1 h-2 w-2 -translate-x-1/2 rounded-full bg-[#22D3EE] shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
      <div className="absolute left-1/4 -top-[3px] h-1.5 w-1.5 -translate-x-1/2 rotate-45 border border-[#5C49C6] bg-[#0B0930]" />
      <div className="absolute left-3/4 -top-[3px] h-1.5 w-1.5 -translate-x-1/2 rotate-45 border border-[#5C49C6] bg-[#0B0930]" />
    </div>
  );
}
