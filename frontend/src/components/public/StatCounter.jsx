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
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="card flex flex-col items-center gap-2 p-6 text-center hover:border-electric-500/30"
    >
      {Icon && (
        <span className="mb-1 flex h-11 w-11 items-center justify-center rounded-xl bg-electric-500/15 text-electric-300">
          <Icon className="h-5 w-5" />
        </span>
      )}
      <span className="font-display text-4xl sm:text-5xl font-bold text-slate-50">
        {display}
        {suffix}
      </span>
      <span className="text-sm font-medium text-slate-400">{label}</span>
    </motion.div>
  );
}
