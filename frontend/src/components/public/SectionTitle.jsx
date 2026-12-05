import { motion } from "framer-motion";

export default function SectionTitle({ eyebrow, title, subtitle, align = "center" }) {
  const alignment = align === "left" ? "items-start text-left" : "items-center text-center";
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.55 }}
      className={`flex flex-col gap-4 ${alignment}`}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-2 rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#22D3EE] shadow-[0_0_18px_rgba(34,211,238,0.12)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE]" aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p className="max-w-2xl font-body text-base leading-relaxed text-[#A1A1B5] sm:text-lg">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
