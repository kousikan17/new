import { useEffect, useState } from "react";
import { Award } from "lucide-react";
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
      .then((res) => setAchievements(res.data.achievements))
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

      <section className="relative overflow-hidden bg-ink-950 py-16 text-center border-b border-white/8">
        <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:36px_36px] opacity-30" />
        <div className="container-page relative">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-50">Achievements</h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-400">Milestones and recognitions earned by our members over the years.</p>
        </div>
      </section>

      <section className="container-page py-16">
        {loading ? (
          <Loader label="Loading achievements..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : achievements.length === 0 ? (
          <EmptyState icon={Award} title="No achievements yet" message="Check back soon for updates." />
        ) : (
          <div className="mx-auto max-w-4xl space-y-14">
            {featured && (
              <div>
                <h2 className="mb-5 text-xs font-semibold uppercase tracking-wide text-gold-300">Most Recent Highlight</h2>
                <AchievementCard achievement={featured} featured />
              </div>
            )}
            {years.map((year) => (
              <div key={year} className="relative">
                <div className="mb-6 flex items-center gap-4">
                  <span className="font-display text-2xl font-bold text-slate-50">{year}</span>
                  <span className="h-px flex-1 bg-white/8" />
                </div>
                <div className="space-y-5">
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
