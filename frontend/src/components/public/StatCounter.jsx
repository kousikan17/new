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
      duration: 1.1,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.floor(v)),
    });
    return () => controls.stop();
  }, [inView, numericValue]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="nexus-card group relative flex flex-col items-center gap-3 p-6 sm:p-8 text-center overflow-hidden"
    >
      {Icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E8DCC8] bg-[#F4D9A0]/65 text-[#5B4632] transition-colors duration-200 group-hover:bg-[#F4D9A0]">
          <Icon className="h-5 w-5" />
        </span>
      )}
      <span className="font-display text-4xl font-bold tracking-tight text-[#5B4632] sm:text-5xl tabular-nums">
        {display}
        {suffix}
      </span>
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#756B60]">
        {label}
      </span>
    </motion.div>
  );
}
