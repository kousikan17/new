import { motion } from "framer-motion";

export default function SectionTitle({ eyebrow, title, subtitle, align = "center" }) {
  const alignment = align === "left" ? "items-start text-left" : "items-center text-center";
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4 }}
      className={`flex flex-col gap-3.5 ${alignment}`}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E8DCC8] bg-[#F4D9A0]/65 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#5B4632]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C8792C]" aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-3xl font-bold tracking-tight text-[#5B4632] sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p className="max-w-2xl font-body text-base leading-relaxed text-[#756B60] sm:text-lg">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
