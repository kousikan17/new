import React from "react";

export function WebCorner({ className = "" }) {
  return (
    <svg
      className={`absolute opacity-20 pointer-events-none ${className}`}
      width="200"
      height="200"
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M200 0C200 55.2285 155.228 100 100 100C44.7715 100 0 55.2285 0 0"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M200 0C200 82.8427 132.843 150 50 150C33.4315 150 16.8629 148.657 0 145.97"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M200 0C200 110.457 110.457 200 0 200"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <line x1="200" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="1.5" />
      <line x1="200" y1="0" x2="0" y2="150" stroke="currentColor" strokeWidth="1.5" />
      <line x1="200" y1="0" x2="0" y2="200" stroke="currentColor" strokeWidth="1.5" />
      <line x1="200" y1="0" x2="50" y2="200" stroke="currentColor" strokeWidth="1.5" />
      <line x1="200" y1="0" x2="100" y2="200" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function WebBackground({ className = "" }) {
  return (
    <svg
      className={`absolute inset-0 w-full h-full opacity-[0.05] pointer-events-none ${className}`}
      viewBox="0 0 800 800"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
    >
      <circle cx="400" cy="400" r="100" stroke="currentColor" strokeWidth="2" />
      <circle cx="400" cy="400" r="200" stroke="currentColor" strokeWidth="2" />
      <circle cx="400" cy="400" r="300" stroke="currentColor" strokeWidth="2" />
      <circle cx="400" cy="400" r="400" stroke="currentColor" strokeWidth="2" />
      
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="400"
          y1="400"
          x2={400 + 400 * Math.cos((i * Math.PI) / 6)}
          y2={400 + 400 * Math.sin((i * Math.PI) / 6)}
          stroke="currentColor"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}

export function WebDivider({ className = "" }) {
  return (
    <div className={`relative w-full h-px bg-spider-blue/30 my-8 ${className}`}>
      <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-2 h-2 rounded-full bg-spider-red shadow-[0_0_8px_rgba(225,6,0,0.8)]" />
      <div className="absolute left-1/4 -translate-x-1/2 -top-[3px] w-[6px] h-[6px] rotate-45 border border-spider-blue shadow-[0_0_6px_rgba(0,168,255,0.5)]" />
      <div className="absolute left-3/4 -translate-x-1/2 -top-[3px] w-[6px] h-[6px] rotate-45 border border-spider-blue shadow-[0_0_6px_rgba(0,168,255,0.5)]" />
    </div>
  );
}

export function SpiderGlow({ color = "red", className = "" }) {
  const bgClass = color === "red" ? "bg-spider-red" : "bg-spider-blue-bright";
  return (
    <div className={`absolute rounded-full blur-[80px] opacity-20 pointer-events-none ${bgClass} ${className}`} />
  );
}
