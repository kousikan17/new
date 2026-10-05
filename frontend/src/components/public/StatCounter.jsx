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
      duration: 1.6,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.floor(v)),
    });
    return () => controls.stop();
  }, [inView, numericValue]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="bg-spider-navy rounded-2xl flex flex-col items-center gap-4 p-8 sm:p-10 text-center border border-spider-blue/30 shadow-[0_0_20px_rgba(0,87,184,0.1)] hover:shadow-[0_0_30px_rgba(0,168,255,0.3)] hover:border-spider-blue-bright transition-all"
    >
      {Icon && (
        <span className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-spider-blue/10 text-spider-blue-bright border border-spider-blue/30 shadow-[0_0_15px_rgba(0,168,255,0.3)]">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <span className="font-display text-5xl sm:text-6xl font-bold uppercase tracking-tighter text-spider-white">
        {display}
        {suffix}
      </span>
      <span className="text-sm font-semibold uppercase tracking-widest text-spider-muted">{label}</span>
    </motion.div>
  );
}
