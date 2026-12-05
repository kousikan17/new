import { useEffect, useState } from "react";

function computeRemaining(targetDate) {
  const target = new Date(targetDate).getTime();
  if (Number.isNaN(target)) return null;
  const diff = target - Date.now();
  if (diff <= 0) return null;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export default function CountdownTimer({ targetDate, compact = false, className = "" }) {
  const [remaining, setRemaining] = useState(() => computeRemaining(targetDate));

  useEffect(() => {
    setRemaining(computeRemaining(targetDate));
    const timer = setInterval(() => {
      setRemaining(computeRemaining(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (!remaining) return null;

  const units = [
    { label: compact ? "D" : "Days", value: remaining.days },
    { label: compact ? "H" : "Hours", value: remaining.hours },
    { label: compact ? "M" : "Mins", value: remaining.minutes },
    { label: compact ? "S" : "Secs", value: remaining.seconds },
  ];

  return (
    <div className={`flex items-center gap-2 ${className}`} aria-label="Event countdown">
      {units.map((u) => (
        <div
          key={u.label}
          className={`flex flex-col items-center justify-center rounded-xl border border-[#5C49C6]/40 bg-[#1A1A64]/75 ${
            compact ? "min-w-[44px] px-2 py-1.5" : "min-w-[58px] px-3 py-2"
          }`}
        >
          <span className={`font-display font-bold tabular-nums text-[#F8FAFC] ${compact ? "text-base leading-none" : "text-xl leading-none"}`}>
            {String(u.value).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#22D3EE]">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
