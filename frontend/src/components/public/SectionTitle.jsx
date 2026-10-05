import { motion } from "framer-motion";

export default function SectionTitle({ eyebrow, title, subtitle, align = "center" }) {
  const alignment = align === "left" ? "items-start text-left" : "items-center text-center";
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
      className={`flex flex-col gap-6 ${alignment}`}
    >
      {eyebrow && (
        <span className="badge bg-spider-blue/10 border-spider-blue/30 text-spider-muted tracking-widest uppercase text-[10px] font-bold">{eyebrow}</span>
      )}
      <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tighter text-spider-white drop-shadow-[0_0_10px_rgba(0,168,255,0.3)]">{title}</h2>
      {subtitle && <p className="max-w-2xl text-spider-muted font-body text-lg leading-relaxed">{subtitle}</p>}
    </motion.div>
  );
}
