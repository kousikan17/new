import { useEffect, useState } from "react";
import { Award } from "lucide-react";
import { motion } from "framer-motion";
import AchievementCard from "../../components/public/AchievementCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
import { publicApi } from "../../services/api";

export default function Achievements() {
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

  const sorted = [...achievements].sort((a, b) => b.year - a.year);
  const featured = sorted.find((a) => a.featured) || sorted[0];
  const rest = sorted.filter((a) => a !== featured);

  const byYear = rest.reduce((acc, a) => {
    acc[a.year] = acc[a.year] || [];
    acc[a.year].push(a);
    return acc;
  }, {});
  const years = Object.keys(byYear).sort((a, b) => b - a);

  return (
    <>
      <SEO title="Achievements" description="A timeline of CTUG Association's achievements and recognitions." />

      <section className="relative overflow-hidden bg-spider-navy py-24 lg:py-40 text-center border-b border-spider-blue/20">
        <div className="container-page relative z-10 flex flex-col items-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-[11vw] sm:text-[9vw] lg:text-[7vw] font-bold text-spider-white uppercase leading-none tracking-tighter"
          >
            ACHIEVEMENTS
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-8 max-w-xl text-lg text-spider-muted font-body uppercase tracking-widest font-semibold"
          >
            Milestones and recognitions
          </motion.p>
        </div>
      </section>

      <section className="container-page py-20 lg:py-32">
        {loading ? (
          <Loader label="Loading achievements..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : achievements.length === 0 ? (
          <EmptyState icon={Award} title="No achievements yet" message="Check back soon for updates." />
        ) : (
          <div className="mx-auto max-w-5xl space-y-24">
            {featured && (
              <div>
                <h2 className="mb-6 font-display text-4xl sm:text-5xl uppercase tracking-tighter text-spider-red">Featured</h2>
                <AchievementCard achievement={featured} featured />
              </div>
            )}
            
            {years.map((year) => (
              <div key={year} className="relative pt-12 border-t border-spider-blue/20">
                <div className="mb-10">
                  <span className="font-display text-7xl font-bold text-spider-white uppercase tracking-tighter opacity-50">{year}</span>
                </div>
                <div className="space-y-8">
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
