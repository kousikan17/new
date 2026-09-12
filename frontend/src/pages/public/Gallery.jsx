import { useEffect, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import GalleryCard from "../../components/public/GalleryCard";
import Modal from "../../components/public/Modal";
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
      .getGallery(category)
      .then((res) => setItems(res.data.gallery))
      .catch(() => setError("We couldn't load the gallery right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [category]);

  return (
    <>
      <SEO title="Gallery" description="Browse photos from CTUG Association events, workshops, and competitions." />

      <section className="relative overflow-hidden bg-ink-950 py-16 text-center border-b border-white/8">
        <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:36px_36px] opacity-30" />
        <div className="container-page relative">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-50">Gallery</h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-400">Moments captured from our events, workshops and competitions.</p>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                category === c ? "bg-electric-500 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"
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
          <div className="columns-2 sm:columns-3 lg:columns-4 gap-4">
            {items.map((item, i) => (
              <GalleryCard key={item.id} item={item} index={i} onClick={setActive} />
            ))}
          </div>
        )}
      </section>

      <Modal open={!!active} onClose={() => setActive(null)}>
        {active && (
          <div>
            <img src={resolveImageUrl(active.image)} alt={active.title} className="w-full max-h-[70vh] object-contain bg-ink-950" />
            <div className="p-5">
              <span className="badge bg-white/5 text-slate-400 mb-2">{active.category}</span>
              <h3 className="font-display text-lg font-semibold text-slate-50">{active.title}</h3>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
