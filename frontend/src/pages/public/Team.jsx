import { useEffect, useState } from "react";
import { Users, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import TeamCard from "../../components/public/TeamCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
import { AmbientGlow, CosmicGrid } from "../../components/public/CosmicBackdrop";
import { publicApi } from "../../services/api";

export default function Team() {
  const prefersReducedMotion = useReducedMotion();
  const [faculty, setFaculty] = useState([]);
  const [officeBearers, setOfficeBearers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([publicApi.getFaculty(), publicApi.getOfficeBearers()])
      .then(([facRes, stuRes]) => {
        setFaculty(facRes.data.data || []);
        setOfficeBearers(stuRes.data.data || []);
      })
      .catch(() => setError("We couldn't load the team right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const leadership = officeBearers.filter(
    (s) =>
      s.leadership_status ||
      ["President", "Vice President", "Secretary", "Joint Secretary"].includes(s.position_title)
  );
  const members = officeBearers.filter((s) => !leadership.includes(s));

  const renderGroup = (title, accentWord, subtitle, list) =>
    list.length > 0 && (
      <div>
        <div className="mb-10 flex flex-col justify-between gap-3 border-b border-[#E8DCC8] pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#5B4632] sm:text-4xl">
              {title} <span className="text-[#C8792C]">{accentWord}</span>
            </h2>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#756B60]">{subtitle}</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((m, i) => (
            <TeamCard key={m.id} member={m} index={i} />
          ))}
        </div>
      </div>
    );

  return (
    <>
      <SEO title="Team" description="Meet the office bearers and faculty coordinators behind CTUG Association." />

      <section className="relative overflow-hidden border-b border-[#4A3827] bg-mocha-hero pt-16 pb-16 text-center text-[#FFFAF2] sm:pt-24 sm:pb-20">
        <CosmicGrid className="opacity-20" />
        <AmbientGlow color="purple" className="-top-20 left-1/4 h-72 w-72 opacity-30" />
        <AmbientGlow color="cyan" className="bottom-0 right-1/4 h-64 w-64 opacity-20" />

        <div className="container-page relative z-10 flex flex-col items-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#F4D9A0]/40 bg-[#4A3827] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F4D9A0]">
            <Sparkles className="h-3.5 w-3.5" /> People Behind CTUG
          </span>
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-bold tracking-tight text-[#FFFFFF] sm:text-6xl"
          >
            Our <span className="text-[#F4D9A0]">Team</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-4 max-w-2xl text-base text-[#FFFAF2]/85 sm:text-lg"
          >
            Faculty advisors, student leadership, and core builders driving CTUG Association forward.
          </motion.p>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        {loading ? (
          <Loader label="Loading team directory..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : faculty.length === 0 && officeBearers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No team profiles published yet"
            message="Check back soon for faculty advisor and office bearer profiles."
          />
        ) : (
          <div className="flex flex-col gap-20">
            {renderGroup("Faculty", "Advisors", "Guidance & Mentorship", faculty)}
            {renderGroup("Student", "Leadership", "Executive Board", leadership)}
            {renderGroup("Association", "Members", "Core Team", members)}
          </div>
        )}
      </section>
    </>
  );
}
