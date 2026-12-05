import { useEffect, useState } from "react";
import { Image as ImageIcon, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import GalleryCard from "../../components/public/GalleryCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import Modal from "../../components/public/Modal";
import SEO from "../../components/public/SEO";
import { AmbientGlow, CosmicGrid } from "../../components/public/CosmicBackdrop";
import { publicApi, resolveImageUrl } from "../../services/api";

const CATEGORIES = ["All", "Events", "Workshops", "Competitions", "Team", "Activities"];

export default function Gallery() {
  const prefersReducedMotion = useReducedMotion();
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [active, setActive] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi
      .getGallery(category === "All" ? undefined : category)
      .then((res) => setItems(res.data.data || []))
      .catch(() => setError("We couldn't load the gallery right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [category]);

  return (
    <>
      <SEO title="Gallery" description="Browse photos from CTUG Association events, workshops, and competitions." />

      <section className="relative overflow-hidden border-b border-[#5C49C6]/25 bg-nexus-gradient pt-16 pb-14 text-center sm:pt-24 sm:pb-16">
        <CosmicGrid />
        <AmbientGlow color="purple" className="-top-20 left-1/4 h-72 w-72 opacity-30" />
        <AmbientGlow color="cyan" className="bottom-0 right-1/4 h-64 w-64 opacity-20" />

        <div className="container-page relative z-10 flex flex-col items-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
            <Sparkles className="h-3.5 w-3.5" /> Visual Archive
          </span>
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-6xl"
          >
            Community <span className="text-[#22D3EE]">Gallery</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-4 max-w-2xl text-base text-[#A1A1B5] sm:text-lg"
          >
            Moments captured from our hackathons, technical workshops, competitions, and community events.
          </motion.p>

          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {CATEGORIES.map((c) => {
              const isActive = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                    isActive
                      ? "border-[#22D3EE] bg-[#453AA4] text-[#F8FAFC] shadow-[0_0_18px_rgba(34,211,238,0.28)]"
                      : "border-[#5C49C6]/35 bg-[#0B0930]/60 text-[#A1A1B5] hover:border-[#22D3EE]/50 hover:text-[#F8FAFC]"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-page py-16 lg:py-20">
        {loading ? (
          <Loader label="Loading gallery..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title="No photos yet"
            message="There are no photos in this category yet."
          />
        ) : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
            {items.map((item, i) => (
              <GalleryCard key={item.id} item={item} index={i} onClick={setActive} />
            ))}
          </div>
        )}
      </section>

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        ariaLabel={active?.title || "Gallery photo preview"}
        className="max-w-4xl"
      >
        {active && (
          <div className="p-6 sm:p-8 text-center">
            <img
              src={resolveImageUrl(active.image_url)}
              alt={active.title || "Gallery photo"}
              className="mx-auto max-h-[72vh] w-auto rounded-2xl border border-[#5C49C6]/40 object-contain"
            />
            <div className="mt-5">
              {active.category && (
                <span className="mb-2 inline-block rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/75 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                  {active.category}
                </span>
              )}
              <h3 className="font-display text-xl font-bold text-[#F8FAFC] sm:text-2xl">
                {active.title}
              </h3>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
