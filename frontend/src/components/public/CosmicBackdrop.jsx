import React from "react";

export function CosmicGrid({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)] ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(rgba(232, 220, 200, 0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(232, 220, 200, 0.35) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }}
    />
  );
}

export function OrbitalRings({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-15 ${className}`}
      viewBox="0 0 900 900"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
    >
      <circle cx="450" cy="450" r="140" stroke="#F4D9A0" strokeWidth="1" strokeDasharray="6 6" />
      <circle cx="450" cy="450" r="240" stroke="#E8DCC8" strokeWidth="1" opacity="0.7" />
      <circle cx="450" cy="450" r="340" stroke="#F4D9A0" strokeWidth="1" strokeDasharray="12 8" opacity="0.5" />
      <circle cx="450" cy="450" r="440" stroke="#E8DCC8" strokeWidth="1" opacity="0.3" />
    </svg>
  );
}

export function HudCorner({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute opacity-30 text-[#C8792C] ${className}`}
      width="96"
      height="96"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M120 1H32L1 32V120" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="32" cy="1" r="2.5" fill="#C8792C" />
      <circle cx="1" cy="32" r="2.5" fill="#5B4632" />
    </svg>
  );
}

export function AmbientGlow() {
  return null;
}

export function TechDivider({ className = "" }) {
  return (
    <div aria-hidden="true" className={`relative my-8 h-px w-full bg-[#E8DCC8] ${className}`}>
      <div className="absolute left-1/2 -top-1 h-2 w-2 -translate-x-1/2 rounded-full bg-[#C8792C]" />
    </div>
  );
}
