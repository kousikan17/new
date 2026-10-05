import { useEffect, useState } from "react";
import { Layers } from "lucide-react";
import { motion } from "framer-motion";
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
      .getActivities(category === "All" ? undefined : category)
      .then((res) => setActivities(res.data.data || []))
      .catch(() => setError("We couldn't load activities right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [category]);

  return (
    <>
      <SEO title="Activities" description="Explore the range of activities run by CTUG Association — workshops, hackathons, seminars, and more." />

      <section className="relative overflow-hidden bg-spider-navy py-24 lg:py-40 text-center border-b border-spider-blue/20">
        <div className="container-page relative z-10 flex flex-col items-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-[12vw] sm:text-[10vw] lg:text-[8vw] font-bold text-spider-white uppercase leading-none tracking-tighter"
          >
            ACTIVITIES
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-8 max-w-xl text-lg text-spider-muted font-body"
          >
            The range of programs we run throughout the academic year.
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
          <Loader label="Loading activities..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : activities.length === 0 ? (
          <EmptyState icon={Layers} title="No activities found" message="There are no activities in this category yet." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
            {activities.map((a, i) => (
              <ActivityCard key={a.id} activity={a} index={i} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
