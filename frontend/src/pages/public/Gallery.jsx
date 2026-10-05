import { useEffect, useState } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import GalleryCard from "../../components/public/GalleryCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
import { publicApi, resolveImageUrl } from "../../services/api";

const CATEGORIES = ["All", "Events", "Workshops", "Competitions", "Team", "Activities"];

export default function Gallery() {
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

      <section className="relative overflow-hidden bg-spider-navy py-24 lg:py-40 text-center border-b border-spider-blue/20">
        <div className="container-page relative z-10 flex flex-col items-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-[14vw] sm:text-[12vw] lg:text-[10vw] font-bold text-spider-white uppercase leading-[0.85] tracking-tighter"
          >
            THE <br />
            <span className="text-spider-blue-bright">ARCHIVE</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-10 max-w-xl text-lg text-spider-muted font-body uppercase tracking-widest font-semibold"
          >
            Visual moments from our events
          </motion.p>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="mb-16 flex flex-wrap justify-center gap-3">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                category === c ? "bg-spider-blue text-spider-white border border-spider-blue-bright shadow-[0_0_15px_rgba(0,168,255,0.4)]" : "bg-spider-blue/5 text-spider-muted border border-transparent hover:bg-spider-blue/10 hover:border-spider-blue/30 hover:text-spider-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <Loader label="Loading gallery..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState icon={ImageIcon} title="No photos yet" message="There are no photos in this category yet." />
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6">
            {items.map((item, i) => (
              <GalleryCard key={item.id} item={item} index={i} onClick={setActive} />
            ))}
          </div>
        )}
      </section>

      <AnimatePresence>
        {active && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-spider-navy/95 p-4 backdrop-blur-md"
            onClick={() => setActive(null)}
          >
            <button className="absolute top-6 right-6 p-4 rounded-full bg-spider-blue/10 border border-spider-blue/30 text-spider-white hover:bg-spider-blue hover:shadow-[0_0_20px_rgba(0,168,255,0.4)] transition-all z-10" onClick={() => setActive(null)}>
              <X className="w-6 h-6" />
            </button>
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()} 
              className="relative max-h-[90vh] max-w-6xl w-full flex flex-col items-center justify-center overflow-hidden"
            >
              <img src={resolveImageUrl(active.image_url)} alt={active.title} className="max-h-[75vh] w-auto object-contain rounded-xl border border-spider-blue/30 shadow-[0_0_40px_rgba(0,87,184,0.3)]" />
              <div className="mt-8 text-center max-w-xl mx-auto">
                <span className="badge bg-spider-blue/10 border-spider-blue/30 text-spider-muted mb-4 uppercase tracking-widest text-[10px] w-fit mx-auto font-bold">{active.category}</span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-spider-white">{active.title}</h3>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
