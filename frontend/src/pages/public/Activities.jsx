import { useEffect, useState } from "react";
import { Layers } from "lucide-react";
import ActivityCard from "../../components/public/ActivityCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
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
  const [activities, setActivities] = useState([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi
      .getActivities(category)
      .then((res) => setActivities(res.data.activities))
      .catch(() => setError("We couldn't load activities right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [category]);

  return (
    <>
      <SEO title="Activities" description="Explore the range of activities run by CTUG Association — workshops, hackathons, seminars, and more." />

      <section className="relative overflow-hidden bg-ink-950 py-16 text-center border-b border-white/8">
        <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:36px_36px] opacity-30" />
        <div className="container-page relative">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-50">Activities</h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-400">The range of programs we run throughout the academic year.</p>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="mb-10 flex flex-wrap justify-center gap-2 scrollbar-thin">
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
          <Loader label="Loading activities..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : activities.length === 0 ? (
          <EmptyState icon={Layers} title="No activities found" message="There are no activities in this category yet." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((a, i) => (
              <ActivityCard key={a.id} activity={a} index={i} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
