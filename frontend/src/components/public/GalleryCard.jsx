import { motion } from "framer-motion";
import { ZoomIn } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function GalleryCard({ item, index = 0, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={() => onClick(item)}
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: (index % 8) * 0.05 }}
      className="group relative mb-4 block w-full overflow-hidden rounded-xl bg-ink-700 text-left ring-1 ring-white/8 transition-all duration-300 hover:ring-electric-500/40 break-inside-avoid"
    >
      <img
        src={resolveImageUrl(item.image)}
        alt={item.title}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <span className="flex items-center gap-1.5 text-xs font-medium text-white">
          <ZoomIn className="h-3.5 w-3.5 text-electric-300" /> {item.title}
        </span>
      </div>
    </motion.button>
  );
}
