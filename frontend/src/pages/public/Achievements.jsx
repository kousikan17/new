import { useEffect, useState } from "react";
import { Award, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import AchievementCard from "../../components/public/AchievementCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
import { AmbientGlow, CosmicGrid } from "../../components/public/CosmicBackdrop";
import { publicApi } from "../../services/api";

export default function Achievements() {
  const prefersReducedMotion = useReducedMotion();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi
      .getAchievements()
      .then((res) => setAchievements(res.data.data || []))
      .catch(() => setError("We couldn't load achievements right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const sorted = [...achievements].sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
  const featured = sorted.find((a) => a.featured) || sorted[0];
  const rest = sorted.filter((a) => a !== featured);

  const byYear = rest.reduce((acc, a) => {
    const yr = a.year || "Recent";
    acc[yr] = acc[yr] || [];
    acc[yr].push(a);
    return acc;
  }, {});
  const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));

  return (
    <>
      <SEO title="Achievements" description="A showcase of CTUG Association's awards, competition wins, and milestones." />

      <section className="relative overflow-hidden border-b border-[#4A3827] bg-mocha-hero pt-16 pb-16 text-center text-[#FFFAF2] sm:pt-24 sm:pb-20">
        <CosmicGrid className="opacity-20" />
        <AmbientGlow color="purple" className="-top-20 left-1/4 h-72 w-72 opacity-30" />
        <AmbientGlow color="cyan" className="bottom-0 right-1/4 h-64 w-64 opacity-20" />

        <div className="container-page relative z-10 flex flex-col items-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#F4D9A0]/40 bg-[#4A3827] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F4D9A0]">
            <Sparkles className="h-3.5 w-3.5" /> Milestones & Honors
          </span>
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-bold tracking-tight text-[#FFFFFF] sm:text-6xl"
          >
            Student <span className="text-[#F4D9A0]">Achievements</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-4 max-w-2xl text-base text-[#FFFAF2]/85 sm:text-lg"
          >
            Competition victories, research recognitions, and engineering milestones achieved by CTUG members.
          </motion.p>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        {loading ? (
          <Loader label="Loading achievements..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : achievements.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No achievements yet"
            message="Check back soon for published awards and student accomplishments."
          />
        ) : (
          <div className="mx-auto max-w-5xl space-y-16">
            {featured && (
              <div>
                <h2 className="font-display mb-6 text-2xl font-bold text-[#5B4632] sm:text-3xl">
                  Featured Recognition
                </h2>
                <AchievementCard achievement={featured} featured />
              </div>
            )}

            {years.map((year) => (
              <div key={year} className="border-t border-[#E8DCC8] pt-12">
                <div className="mb-8 flex items-center gap-4">
                  <span className="font-display text-4xl font-bold text-[#5B4632] sm:text-5xl">{year}</span>
                  <div className="h-px flex-1 bg-gradient-to-r from-[#C8792C]/50 to-transparent" />
                </div>
                <div className="space-y-6">
                  {byYear[year].map((a, i) => (
                    <AchievementCard key={a.id} achievement={a} index={i} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
