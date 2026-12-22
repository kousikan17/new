import { useState } from "react";
import { motion } from "framer-motion";
import { ZoomIn, ImageIcon } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function GalleryCard({ item, index = 0, onClick }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={() => onClick(item)}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: (index % 6) * 0.04 }}
      className={`nexus-card group relative mb-5 block w-full overflow-hidden text-left break-inside-avoid focus-visible:ring-2 focus-visible:ring-[#C8792C] ${
        !loaded ? "min-h-[180px]" : ""
      }`}
    >
      {!loaded && !failed && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#F4D9A0]/35 animate-pulse">
          <ImageIcon className="h-8 w-8 text-[#5B4632]/40" />
        </div>
      )}

      {failed ? (
        <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#F4D9A0]/35 text-[#756B60]">
          <ImageIcon className="h-8 w-8 opacity-60" />
        </div>
      ) : (
        <img
          src={resolveImageUrl(item.image_url)}
          alt={item.title || "CTUG gallery photo"}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`block w-full h-auto object-cover transition-all duration-500 ease-out group-hover:scale-105 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#29231D]/90 via-[#29231D]/25 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        {item.category && (
          <span className="mb-1.5 w-fit rounded-full border border-[#DFC080] bg-[#F4D9A0] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#5B4632]">
            {item.category}
          </span>
        )}
        <span className="flex items-center gap-2 font-display text-base font-bold text-[#FFFFFF]">
          <ZoomIn className="h-4 w-4 shrink-0 text-[#F4D9A0]" />
          <span className="line-clamp-1">{item.title || "View photo"}</span>
        </span>
      </div>
    </motion.button>
  );
}
