import { useEffect, useRef, useState } from "react";
import { motion, useInView, animate } from "framer-motion";

export default function StatCounter({ value, label, icon: Icon, index = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);
  const numericValue = parseInt(String(value).replace(/\D/g, ""), 10) || 0;
  const suffix = String(value).replace(/[0-9]/g, "");

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, numericValue, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.floor(v)),
    });
    return () => controls.stop();
  }, [inView, numericValue]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="nexus-card group relative flex flex-col items-center gap-3 p-6 sm:p-8 text-center overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#22D3EE]/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      {Icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#5C49C6]/45 bg-[#453AA4]/25 text-[#22D3EE] shadow-[0_0_20px_rgba(34,211,238,0.18)] transition-transform duration-300 group-hover:scale-105">
          <Icon className="h-5 w-5" />
        </span>
      )}
      <span className="font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl tabular-nums">
        {display}
        {suffix}
      </span>
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A1A1B5]">
        {label}
      </span>
    </motion.div>
  );
}
