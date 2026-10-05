import { motion } from "framer-motion";
import { ZoomIn } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function GalleryCard({ item, index = 0, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={() => onClick(item)}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: (index % 8) * 0.1 }}
      className="group relative mb-4 block w-full overflow-hidden rounded-[24px] bg-spider-navy text-left transition-all duration-300 break-inside-avoid border border-spider-blue/20 hover:border-spider-blue-bright/50"
    >
      <img
        src={resolveImageUrl(item.image_url)}
        alt={item.title}
        loading="lazy"
        className="w-full h-auto object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-80 mix-blend-luminosity group-hover:mix-blend-normal group-hover:opacity-100"
      />
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-spider-black via-spider-black/40 to-transparent p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <span className="flex items-center gap-2 font-display text-lg uppercase tracking-tight font-bold text-spider-white">
          <ZoomIn className="h-5 w-5 text-spider-red" /> {item.title}
        </span>
      </div>
    </motion.button>
  );
}
