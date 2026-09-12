import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import EventCard from "../../components/public/EventCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
import { publicApi } from "../../services/api";
import { CalendarX2, Search } from "lucide-react";

const CATEGORIES = ["All", "Technical", "Workshop", "Competition", "Seminar", "Hackathon"];
const STATUSES = ["All", "Upcoming", "Past"];

export default function Events() {
  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi
      .getEvents(category)
      .then((res) => setEvents(res.data.events))
      .catch(() => setError("We couldn't load events right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [category]);

  const filtered = useMemo(() => {
    const today = new Date(new Date().toDateString());
    return events.filter((e) => {
      const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || e.venue.toLowerCase().includes(search.toLowerCase());
      const isUpcoming = new Date(e.date) >= today;
      const matchesStatus = status === "All" || (status === "Upcoming" ? isUpcoming : !isUpcoming);
      return matchesSearch && matchesStatus;
    });
  }, [events, search, status]);

  return (
    <>
      <SEO title="Events" description="Browse upcoming and past events hosted by CTUG Association — workshops, hackathons, seminars and competitions." />

      <section className="relative overflow-hidden bg-ink-950 py-16 text-center border-b border-white/8">
        <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:36px_36px] opacity-30" />
        <div className="container-page relative">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-50">Events</h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-400">
            Explore workshops, hackathons, seminars and competitions hosted throughout the year.
          </p>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="mb-8 flex flex-col gap-4">
          <div className="relative mx-auto w-full max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
              placeholder="Search events by name or venue..."
              aria-label="Search events"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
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

          <div className="flex flex-wrap justify-center gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  status === s
                    ? "border-mint-400/40 bg-mint-400/15 text-mint-300"
                    : "border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Loader label="Loading events..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={CalendarX2} title="No events found" message="There are no events matching your filters. Try adjusting your search." />
        ) : (
          <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((e, i) => (
              <EventCard key={e.id} event={e} index={i} />
            ))}
          </motion.div>
        )}
      </section>
    </>
  );
}
