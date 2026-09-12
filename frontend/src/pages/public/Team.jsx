import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import TeamCard from "../../components/public/TeamCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SectionTitle from "../../components/public/SectionTitle";
import SEO from "../../components/public/SEO";
import { publicApi } from "../../services/api";

export default function Team() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi
      .getTeam()
      .then((res) => setTeam(res.data.team))
      .catch(() => setError("We couldn't load the team right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const facultyAndLeads = team.filter((m) => ["Faculty Coordinator", "President", "Vice President", "Secretary", "Joint Secretary"].includes(m.position));
  const others = team.filter((m) => !facultyAndLeads.includes(m));

  return (
    <>
      <SEO title="Team" description="Meet the students and faculty behind CTUG Association." />

      <section className="relative overflow-hidden bg-ink-950 py-16 text-center border-b border-white/8">
        <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:36px_36px] opacity-30" />
        <div className="container-page relative">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-50">Our Team</h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-400">The students and faculty who run CTUG Association.</p>
        </div>
      </section>

      <section className="container-page py-16">
        {loading ? (
          <Loader label="Loading team..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : team.length === 0 ? (
          <EmptyState icon={Users} title="No team members yet" message="Check back soon for team member profiles." />
        ) : (
          <>
            {facultyAndLeads.length > 0 && (
              <div className="mb-16">
                <SectionTitle eyebrow="Leadership" title="Core Team" align="left" />
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {facultyAndLeads.map((m, i) => (
                    <TeamCard key={m.id} member={m} index={i} />
                  ))}
                </div>
              </div>
            )}
            {others.length > 0 && (
              <div>
                <SectionTitle eyebrow="The rest of the crew" title="Team Members" align="left" />
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {others.map((m, i) => (
                    <TeamCard key={m.id} member={m} index={i} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
