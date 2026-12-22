import { useEffect, useMemo, useState } from "react";
import { Layers, Search, Sparkles, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import ActivityCard from "../../components/public/ActivityCard";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
import { CardGridSkeleton } from "../../components/public/Skeletons";
import { AmbientGlow, CosmicGrid } from "../../components/public/CosmicBackdrop";
import { publicApi } from "../../services/api";

const CATEGORIES = [
  "All",
  "Workshops",
  "Seminars",
  "Hackathons",
  "Coding Events",
  "Technical Competitions",
  "Industrial Visits",
  "Skill Development",
];

export default function Activities() {
  const prefersReducedMotion = useReducedMotion();
  const [activities, setActivities] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi
      .getActivities()
      .then((res) => setActivities(res.data.data || []))
      .catch(() => setError("We couldn't load activities right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((a) => {
      if (category !== "All" && (a.category || "").toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      if (q) {
        const hay = `${a.title || ""} ${a.description || ""} ${a.category || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activities, category, search]);

  return (
    <>
      <SEO
        title="Activities"
        description="Explore the range of technical activities run by CTUG Association — workshops, hackathons, seminars, and more."
      />

      <section className="relative overflow-hidden border-b border-[#4A3827] bg-mocha-hero pt-16 pb-14 text-center text-[#FFFAF2] sm:pt-24 sm:pb-16">
        <CosmicGrid className="opacity-20" />
        <AmbientGlow color="purple" className="-top-20 left-1/4 h-72 w-72 opacity-30" />
        <AmbientGlow color="cyan" className="bottom-0 right-1/4 h-64 w-64 opacity-20" />

        <div className="container-page relative z-10 flex flex-col items-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#F4D9A0]/40 bg-[#4A3827] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F4D9A0]">
            <Sparkles className="h-3.5 w-3.5" /> Workshops & Labs
          </span>
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-bold tracking-tight text-[#FFFFFF] sm:text-6xl"
          >
            Technical <span className="text-[#F4D9A0]">Activities</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-4 max-w-2xl text-base text-[#FFFAF2]/85 sm:text-lg"
          >
            Hands-on workshops, technical seminars, hackathons, and skill development initiatives across the academic year.
          </motion.p>

          <div className="mt-8 w-full max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B4632]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search activities..."
                aria-label="Search activities"
                className="input pl-11 pr-10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#756B60] hover:text-[#29231D]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                    active
                      ? "border-[#C8792C] bg-[#C8792C] text-[#29231D] shadow-sm"
                      : "border-[#F4D9A0]/35 bg-[#4A3827] text-[#FFFAF2] hover:border-[#F4D9A0] hover:bg-[#F4D9A0] hover:text-[#5B4632]"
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
          <CardGridSkeleton count={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No activities found"
            message="There are no activities matching this filter yet."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a, i) => (
              <ActivityCard key={a.id} activity={a} index={i} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
