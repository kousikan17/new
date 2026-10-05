import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { motion } from "framer-motion";
import TeamCard from "../../components/public/TeamCard";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
import { publicApi } from "../../services/api";

export default function Team() {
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

  const leadership = officeBearers.filter(s => s.leadership_status || ['President', 'Vice President', 'Secretary', 'Joint Secretary'].includes(s.position_title));
  const members = officeBearers.filter(s => !leadership.includes(s));

  return (
    <>
      <SEO title="Team" description="Meet the officeBearers and faculty behind CTUG Association." />

      <section className="relative overflow-hidden bg-spider-navy py-24 lg:py-40 text-center border-b border-spider-blue/20">
        <div className="container-page relative z-10 flex flex-col items-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-[14vw] sm:text-[12vw] lg:text-[10vw] font-bold text-spider-white uppercase leading-[0.85] tracking-tighter"
          >
            OUR <br />
            <span className="text-spider-red">TEAM</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-10 max-w-xl text-lg text-spider-muted font-body uppercase tracking-widest font-semibold"
          >
            The people who run CTUG Association
          </motion.p>
        </div>
      </section>

      <section className="container-page py-20 lg:py-32">
        {loading ? (
          <Loader label="Loading team..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (faculty.length === 0 && officeBearers.length === 0) ? (
          <EmptyState icon={Users} title="No team members yet" message="Check back soon for team member profiles." />
        ) : (
          <div className="flex flex-col gap-32">
            {faculty.length > 0 && (
              <div>
                <div className="mb-12 border-b border-spider-blue/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <h2 className="font-display text-5xl sm:text-6xl uppercase tracking-tighter text-spider-white">Faculty <span className="text-spider-blue-bright">Advisors</span></h2>
                  <p className="text-spider-muted uppercase tracking-widest text-sm font-bold">Guidance & Support</p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {faculty.map((m, i) => (
                    <TeamCard key={m.id} member={m} index={i} />
                  ))}
                </div>
              </div>
            )}
            
            {leadership.length > 0 && (
              <div>
                <div className="mb-12 border-b border-spider-blue/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <h2 className="font-display text-5xl sm:text-6xl uppercase tracking-tighter text-spider-white">Student <span className="text-spider-blue-bright">Leadership</span></h2>
                  <p className="text-spider-muted uppercase tracking-widest text-sm font-bold">Executive Board</p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {leadership.map((m, i) => (
                    <TeamCard key={m.id} member={m} index={i} />
                  ))}
                </div>
              </div>
            )}
            
            {members.length > 0 && (
              <div>
                <div className="mb-12 border-b border-spider-blue/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <h2 className="font-display text-5xl sm:text-6xl uppercase tracking-tighter text-spider-white">Association <span className="text-spider-blue-bright">Members</span></h2>
                  <p className="text-spider-muted uppercase tracking-widest text-sm font-bold">The Core Team</p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {members.map((m, i) => (
                    <TeamCard key={m.id} member={m} index={i} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}

