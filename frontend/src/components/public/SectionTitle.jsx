import { motion } from "framer-motion";

export default function SectionTitle({ eyebrow, title, subtitle, align = "center" }) {
  const alignment = align === "left" ? "items-start text-left" : "items-center text-center";
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
      className={`flex flex-col gap-3 ${alignment}`}
    >
      {eyebrow && (
        <span className="badge bg-gold-400/15 text-gold-600 tracking-wide uppercase text-[11px]">{eyebrow}</span>
      )}
      <h2 className="text-3xl sm:text-4xl font-bold text-navy-900">{title}</h2>
      {subtitle && <p className="max-w-2xl text-navy-500 text-base sm:text-lg">{subtitle}</p>}
    </motion.div>
  );
}
